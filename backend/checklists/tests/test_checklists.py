from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase

from accounts.roles import DESIGNER
from audit.models import Event
from checklists import services
from common.testing import make_user
from jobs.testing import SHEET_ID
from qc_templates import services as template_services
from qc_templates.models import TemplateItem
from qc_templates.testing import published_template

from .helpers import ChecklistTestMixin


class ChecklistServiceTests(ChecklistTestMixin, TestCase):
    def test_start_copies_published_items(self):
        checklist = self.start()
        self.assertEqual(checklist.items.count(), 3)
        self.assertTrue(Event.objects.filter(checklist_id=checklist.id, action="created").exists())

    def test_designer_not_assigned_cannot_start(self):
        self.assertApiError("JOB_NOT_FOUND", self.start, make_user("persona2", DESIGNER))

    def test_one_checklist_per_job(self):  # DA-11
        self.start()
        self.assertApiError("CHECKLIST_EXISTS", self.start)

    def test_not_applicable_needs_reason(self):  # CA-01
        checklist = self.start()
        item = checklist.items.first()
        self.assertApiError(
            "NA_REASON_REQUIRED", services.mark_item, self.designer, checklist.id, item.id, "not_applicable"
        )

    def test_done_without_evidence(self):  # CA-02, PEN-18
        checklist = self.start()
        item = checklist.items.first()
        item.evidence_required = True
        item.save()
        marked = services.mark_item(self.designer, checklist.id, item.id, "done")
        self.assertEqual(marked.status, "done")

    def test_completed_item_keeps_required_evidence(self):
        checklist = self.start()
        item = checklist.items.first()
        item.evidence_required = True
        item.save()
        evidence = services.add_evidence(self.designer, checklist.id, item.id, "note", note="Synthetic note")
        services.mark_item(self.designer, checklist.id, item.id, "done")
        self.assertApiError(
            "EVIDENCE_REQUIRED", services.withdraw_evidence, self.designer, checklist.id, evidence.id, "Obsolete"
        )
        services.mark_item(self.designer, checklist.id, item.id, "pending")
        withdrawn = services.withdraw_evidence(self.designer, checklist.id, evidence.id, "Obsolete")
        self.assertTrue(withdrawn.is_withdrawn)

    def test_submitted_checklist_is_locked(self):  # CA-03
        checklist = self.start()
        checklist.status = "submitted"
        checklist.save()
        item = checklist.items.first()
        self.assertApiError("CHECKLIST_LOCKED", services.mark_item, self.designer, checklist.id, item.id, "done")

    def test_added_item_keeps_author_and_template(self):  # CA-04
        checklist = self.start()
        item = services.add_item(self.designer, checklist.id, "Extra", "Synthetic extra check")
        self.assertEqual((item.origin, item.added_by), ("added", self.designer))
        self.assertEqual(TemplateItem.objects.filter(section__version__template=self.template).count(), 3)

    def test_reorder_is_local_validated_and_locked_on_submission(self):
        checklist = self.start()
        original = list(checklist.items.values_list('id', flat=True))
        ordered = list(reversed(original))
        services.reorder_items(self.designer, checklist.id, ordered)
        self.assertEqual(list(checklist.items.values_list('id', flat=True)), ordered)
        self.assertEqual(TemplateItem.objects.filter(section__version__template=self.template).count(), 3)
        self.assertApiError('INVALID_ITEM_ORDER', services.reorder_items, self.designer, checklist.id, original[:-1])
        checklist.status = 'submitted'
        checklist.save()
        self.assertApiError('CHECKLIST_LOCKED', services.reorder_items, self.designer, checklist.id, original)

    def test_every_change_creates_an_event(self):  # CA-05
        checklist = self.start()
        item = checklist.items.first()
        services.mark_item(self.designer, checklist.id, item.id, "done")
        services.add_item(self.designer, checklist.id, "Extra", "Synthetic extra check")
        services.add_evidence(self.designer, checklist.id, item.id, "note", note="Synthetic note")
        actions = list(Event.objects.filter(checklist_id=checklist.id).values_list("action", flat=True))
        self.assertEqual(actions, ["created", "item_marked", "item_added", "evidence_added"])

    def test_progress_counts_resolved_items(self):  # CA-06
        template = published_template(self.reviewer, items=10, name="Ten checks")
        checklist = self.start(template=template)
        for item in list(checklist.items.all())[:8]:
            services.mark_item(self.designer, checklist.id, item.id, "done")
        self.assertEqual(services.progress(checklist), 80)

    def test_new_template_version_does_not_change_checklist(self):  # SPEC-02 CA-03
        checklist = self.start()
        draft = template_services.get_or_create_draft(self.template)
        template_services.add_item(draft, "General", "Synthetic check 4")
        template_services.publish(draft, self.reviewer)
        self.assertEqual(checklist.items.count(), 3)
        self.assertEqual(checklist.template_version.number, 1)


class ChecklistApiTests(ChecklistTestMixin, TestCase):
    def test_reorder_endpoint_keeps_template_unchanged(self):
        checklist = self.start()
        ids = list(checklist.items.values_list("id", flat=True))
        self.client.force_login(self.designer)
        response = self.client.post(
            f"/api/checklists/{checklist.id}/items/reorder",
            {"item_ids": ids[::-1]}, content_type="application/json",
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual([item["id"] for item in response.json()["items"]], ids[::-1])
        self.assertEqual(TemplateItem.objects.filter(section__version__template=self.template).count(), 3)

    def test_added_task_never_proposes_template(self):
        from checklists.models import ItemProposal

        checklist = self.start()
        self.client.force_login(self.designer)
        response = self.client.post(
            f"/api/checklists/{checklist.id}/items",
            {"section_title": "Extra", "text": "Synthetic task", "propose": True},
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 201)
        self.assertFalse(ItemProposal.objects.exists())

    def test_other_designer_gets_404(self):  # SPEC-01 CA-02
        checklist = self.start()
        self.client.force_login(make_user("persona2", DESIGNER))
        self.assertEqual(self.client.get(f"/api/checklists/{checklist.id}").status_code, 404)

    def test_reviewer_assignment_controls_template_on_start(self):
        from qc_templates.models import TemplateAssignment

        assigned = published_template(self.reviewer, items=2, name="Assigned template")
        TemplateAssignment.objects.filter(sheet_id="", project_reference="").update(template=assigned)
        self.client.force_login(self.designer)
        response = self.client.post(
            "/api/checklists", {"sheet_id": SHEET_ID, "row_id": "1", "template_id": self.template.id},
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 201)
        self.assertEqual(len(response.json()["items"]), 2)
        TemplateAssignment.objects.filter(sheet_id="", project_reference="").update(template=self.template)
        self.assertEqual(len(self.client.get(f"/api/checklists/{response.json()['id']}").json()["items"]), 2)

    def test_start_upload_and_download_evidence(self):
        self.client.force_login(self.designer)
        body = {"sheet_id": SHEET_ID, "row_id": "1", "template_id": self.template.id}
        created = self.client.post("/api/checklists", body, content_type="application/json")
        self.assertEqual(created.status_code, 201)
        self.assertEqual(created.json()["owner_name"], "persona1")
        checklist_id, item_id = created.json()["id"], created.json()["items"][0]["id"]
        upload = SimpleUploadedFile("capture.png", b"synthetic", content_type="image/png")
        url = f"/api/checklists/{checklist_id}/items/{item_id}/evidence"
        evidence = self.client.post(url, {"kind": "file", "file": upload})
        self.assertEqual(evidence.status_code, 201)
        download = self.client.get(f"/api/checklists/{checklist_id}/evidence/{evidence.json()['id']}/file")
        self.assertEqual(b"".join(download.streaming_content), b"synthetic")

    def test_image_preview_is_authenticated_and_documents_download_only(self):
        checklist = self.start()
        item = checklist.items.first()
        self.client.force_login(self.designer)
        url = f"/api/checklists/{checklist.id}/items/{item.id}/evidence"
        image = self.client.post(url, {"kind": "file", "file": SimpleUploadedFile("capture.png", b"image")}).json()
        document = self.client.post(url, {"kind": "file", "file": SimpleUploadedFile("document.pdf", b"pdf")}).json()
        svg = self.client.post(url, {"kind": "file", "file": SimpleUploadedFile("drawing.svg", b"svg")}).json()
        self.assertTrue(image["is_image"])
        self.assertEqual(image["file_name"], "capture.png")
        self.assertFalse(document["is_image"])
        self.assertFalse(svg["is_image"])
        base = f"/api/checklists/{checklist.id}/evidence"
        preview = self.client.get(f"{base}/{image['id']}/preview")
        self.assertEqual(preview.status_code, 200)
        self.assertEqual(preview["Content-Type"], "image/png")
        self.assertEqual(preview["X-Content-Type-Options"], "nosniff")
        self.assertEqual(b"".join(preview.streaming_content), b"image")
        self.assertEqual(self.client.get(f"{base}/{document['id']}/preview").status_code, 404)
        self.assertEqual(self.client.get(f"{base}/{svg['id']}/preview").status_code, 404)
        download = self.client.get(f"{base}/{document['id']}/file")
        self.assertIn("attachment", download["Content-Disposition"])
        self.client.force_login(self.reviewer)
        reviewer_preview = self.client.get(f"{base}/{image['id']}/preview")
        self.assertEqual(reviewer_preview.status_code, 200)
        self.client.force_login(make_user("persona2", DESIGNER))
        self.assertEqual(self.client.get(f"{base}/{image['id']}/preview").status_code, 404)
        self.client.logout()
        self.assertEqual(self.client.get(f"{base}/{image['id']}/preview").status_code, 401)

    def test_trial_template_workflow_reaches_review_inbox(self):  # CA-10
        self.client.force_login(self.designer)
        template = next(
            row for row in self.client.get("/api/templates").json()
            if row["name"] == "Prueba QC - Cotas y captura"
        )
        from qc_templates.models import TemplateAssignment
        TemplateAssignment.objects.filter(sheet_id='', project_reference='').update(template_id=template['id'])
        created = self.client.post(
            "/api/checklists", {"sheet_id": SHEET_ID, "row_id": "1", "template_id": template["id"]},
            content_type="application/json",
        )
        self.assertEqual(created.status_code, 201)
        checklist = created.json()
        path = f"/api/checklists/{checklist['id']}"
        check, capture = checklist["items"]
        check_path = f"{path}/items/{check['id']}"
        capture_path = f"{path}/items/{capture['id']}"
        done = {"status": "done"}
        self.assertEqual(self.client.patch(check_path, done, content_type="application/json").status_code, 200)
        upload = SimpleUploadedFile("capture.png", b"synthetic", content_type="image/png")
        self.assertEqual(
            self.client.post(capture_path + "/evidence", {"kind": "file", "file": upload}).status_code, 201
        )
        self.assertEqual(self.client.patch(capture_path, done, content_type="application/json").status_code, 200)
        submitted = self.client.post(path + "/submit")
        self.assertEqual(submitted.status_code, 200)
        self.assertEqual((submitted.json()["status"], submitted.json()["progress"]), ("submitted", 100))

        self.client.force_login(self.reviewer)
        inbox = self.client.get("/api/review/inbox")
        self.assertEqual(inbox.status_code, 200)
        self.assertIn(checklist["id"], [row["id"] for row in inbox.json()])

    def test_job_listing_shows_qc_state(self):  # SPEC-06 CA-05
        checklist = self.start()
        self.client.force_login(self.designer)
        job = self.client.get("/api/jobs").json()["jobs"][0]
        self.assertEqual(job["qc"]["checklist_id"], checklist.id)
        self.assertEqual(job["qc"]["status"], "in_progress")
