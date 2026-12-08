from django.test import TestCase

from accounts.roles import DESIGNER, REVIEWER
from common.testing import make_user


class TemplateManagementTests(TestCase):
    def test_reviewer_creates_edits_and_publishes_a_draft(self):
        self.client.force_login(make_user("reviewer1", REVIEWER))
        response = self.client.post(
            "/api/templates", {"name": "Synthetic QC"}, content_type="application/json"
        )
        self.assertEqual(response.status_code, 201)
        template_id = response.json()["id"]
        draft = self.client.post(f"/api/templates/{template_id}/draft").json()
        path = f"/api/templates/drafts/{draft['id']}"
        self.assertEqual(self.client.post(path + "/publish").status_code, 409)
        item = self.client.post(
            path + "/items", {"section_title": "General", "text": "Synthetic task"},
            content_type="application/json",
        )
        self.assertEqual(item.status_code, 201)
        item_path = path + f"/items/{item.json()['id']}"
        updated = self.client.patch(item_path, {"text": "Updated task"}, content_type="application/json")
        self.assertEqual(updated.status_code, 200)
        self.assertEqual(self.client.get(path).json()["sections"][0]["items"][0]["text"], "Updated task")
        self.assertEqual(self.client.post(path + "/publish").status_code, 200)
        self.assertEqual(self.client.patch(item_path, {"text": "Rejected"}, content_type="application/json").status_code, 409)

    def test_reorder_draft_preserves_published_version_and_checks_permissions(self):
        self.client.force_login(make_user('reviewer1', REVIEWER))
        template = self.client.post('/api/templates', {'name': 'Synthetic list'}, content_type='application/json').json()
        draft = self.client.post(f"/api/templates/{template['id']}/draft").json()
        path = f"/api/templates/drafts/{draft['id']}"
        ids = []
        for name in ['First', 'Second']:
            response = self.client.post(path + '/items', {'section_title': 'General', 'text': name}, content_type='application/json')
            ids.append(response.json()['id'])
        response = self.client.post(path + '/items/reorder', {'item_ids': ids[::-1]}, content_type='application/json')
        self.assertEqual(response.status_code, 200)
        self.assertEqual([item['id'] for item in response.json()['sections'][0]['items']], ids[::-1])
        self.assertEqual(self.client.post(path + '/items/reorder', {'item_ids': ids[:1]}, content_type='application/json').status_code, 400)
        self.client.post(path + '/publish')
        self.assertEqual(self.client.post(path + '/items/reorder', {'item_ids': ids}, content_type='application/json').status_code, 409)
        self.client.force_login(make_user('persona1', DESIGNER))
        self.assertEqual(self.client.post(path + '/items/reorder', {'item_ids': ids}, content_type='application/json').status_code, 403)

    def test_edit_archive_and_draft_task_deletion(self):
        self.client.force_login(make_user("reviewer1", REVIEWER))
        created = self.client.post("/api/templates", {"name": "Synthetic list"}, content_type="application/json").json()
        template_id = created["id"]
        edited = self.client.patch(f"/api/templates/{template_id}", {"name": "Updated list", "description": "Synthetic"}, content_type="application/json")
        self.assertEqual(edited.status_code, 200)
        self.assertEqual(edited.json()["name"], "Updated list")
        draft = self.client.post(f"/api/templates/{template_id}/draft").json()
        path = f"/api/templates/drafts/{draft['id']}"
        item = self.client.post(path + "/items", {"section_title": "General", "text": "Task"}, content_type="application/json").json()
        self.assertEqual(self.client.post(path + f"/items/{item['id']}/remove").status_code, 204)
        self.assertEqual(self.client.get(path).json()["sections"][0]["items"], [])
        self.assertEqual(self.client.post(f"/api/templates/{template_id}/archive").status_code, 200)
        self.assertNotIn(template_id, [row["id"] for row in self.client.get("/api/templates").json()])
        self.client.force_login(make_user("persona1", DESIGNER))
        self.assertEqual(self.client.patch(f"/api/templates/{template_id}", {"name": "No"}, content_type="application/json").status_code, 403)

    def test_assigned_template_must_be_unlinked_before_archive(self):
        from qc_templates.models import TemplateAssignment
        from qc_templates.testing import published_template

        reviewer = make_user("reviewer1", REVIEWER)
        template = published_template(reviewer)
        TemplateAssignment.objects.create(template=template)
        self.client.force_login(reviewer)
        response = self.client.post(f"/api/templates/{template.id}/archive")
        self.assertEqual(response.status_code, 409)
        self.assertEqual(response.json()["code"], "TEMPLATE_HAS_ASSIGNMENTS")

    def test_renaming_task_preserves_other_fields_and_published_tasks_cannot_be_deleted(self):
        self.client.force_login(make_user("reviewer1", REVIEWER))
        template = self.client.post("/api/templates", {"name": "Synthetic"}, content_type="application/json").json()
        version = self.client.post(f"/api/templates/{template['id']}/draft").json()
        path = f"/api/templates/drafts/{version['id']}"
        item = self.client.post(path + "/items", {"section_title": "General", "text": "Before", "required": False, "kind": "text"}, content_type="application/json").json()
        item_path = path + f"/items/{item['id']}"
        updated = self.client.patch(item_path, {"text": "After"}, content_type="application/json").json()
        self.assertEqual((updated["required"], updated["kind"]), (False, "text"))
        self.client.post(path + "/publish")
        self.assertEqual(self.client.post(item_path + "/remove").status_code, 409)

    def test_designer_cannot_create_or_access_drafts(self):
        self.client.force_login(make_user("persona1", DESIGNER))
        self.assertEqual(self.client.post(
            "/api/templates", {"name": "Synthetic QC"}, content_type="application/json"
        ).status_code, 403)
        self.assertEqual(self.client.get("/api/templates/drafts/1").status_code, 403)
