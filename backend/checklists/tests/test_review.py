from django.contrib.auth.models import Group
from django.test import TestCase

from accounts.roles import REVIEWER
from checklists import review, services
from checklists.models import ItemProposal, Review
from qc_templates.models import TemplateItem

from .helpers import ChecklistTestMixin


class ReviewTests(ChecklistTestMixin, TestCase):
    def ready_checklist(self):
        checklist = self.start()
        for item in checklist.items.all():
            services.mark_item(self.designer, checklist.id, item.id, "done")
        return checklist

    def test_submit_with_pending_items_lists_them(self):  # CA-01
        checklist = self.start()
        error = self.assertApiError("CHECKLIST_NOT_SUBMITTABLE", review.submit, self.designer, checklist.id)
        self.assertEqual([item["reason"] for item in error.details["items"]], ["pending"] * 3)

    def test_withdrawn_evidence_blocks_submit(self):  # MD-16
        checklist = self.ready_checklist()
        item = checklist.items.first()
        evidence = services.add_evidence(self.designer, checklist.id, item.id, "note", note="Synthetic note")
        services.withdraw_evidence(self.designer, checklist.id, evidence.id, "Synthetic: wrong capture")
        # Simulate a persisted item from before withdrawal validation.
        item.evidence_required = True
        item.save()
        error = self.assertApiError("CHECKLIST_NOT_SUBMITTABLE", review.submit, self.designer, checklist.id)
        self.assertEqual(error.details["items"][0]["reason"], "evidence_missing")

    def test_reviewer_cannot_review_own_checklist(self):  # CA-02, DA-07
        self.designer.groups.add(Group.objects.get(name=REVIEWER))
        checklist = self.ready_checklist()
        review.submit(self.designer, checklist.id)
        self.client.force_login(self.designer)
        url = f"/api/checklists/{checklist.id}/review"
        response = self.client.post(url, {"decision": "approved"}, content_type="application/json")
        self.assertEqual(response.status_code, 403)
        self.assertEqual(response.json()["code"], "SELF_REVIEW_FORBIDDEN")
        self.assertEqual(list(review.inbox(self.designer)), [])

    def test_return_needs_comments(self):  # CA-03
        checklist = self.ready_checklist()
        review.submit(self.designer, checklist.id)
        self.assertApiError("REVIEW_COMMENTS_REQUIRED", review.decide, self.reviewer, checklist.id, "returned")

    def test_return_and_resubmit_makes_two_rounds(self):  # CA-04
        checklist = self.ready_checklist()
        review.submit(self.designer, checklist.id)
        review.decide(self.reviewer, checklist.id, "returned", "Synthetic note: rename the layers.")
        review.submit(self.designer, checklist.id)
        review.decide(self.reviewer, checklist.id, "approved")
        rounds = list(Review.objects.filter(checklist=checklist).values_list("round", "decision"))
        self.assertEqual(rounds, [(1, "returned"), (2, "approved")])

    def test_approved_checklist_is_locked(self):  # CA-05
        checklist = self.ready_checklist()
        review.submit(self.designer, checklist.id)
        review.decide(self.reviewer, checklist.id, "approved")
        item = checklist.items.first()
        self.assertApiError("CHECKLIST_LOCKED", services.mark_item, self.designer, checklist.id, item.id, "pending")
        self.assertApiError("CHECKLIST_LOCKED", review.submit, self.designer, checklist.id)

    def test_accepted_proposal_goes_to_a_draft(self):  # CA-06
        checklist = self.start()
        services.add_item(self.designer, checklist.id, "Extra", "Synthetic proposed check", propose=True)
        review.decide_proposal(self.reviewer, ItemProposal.objects.get().id, accept=True)
        published = self.template.versions.get(status="published")
        draft = self.template.versions.get(status="draft")
        self.assertEqual(TemplateItem.objects.filter(section__version=published).count(), 3)
        self.assertTrue(TemplateItem.objects.filter(section__version=draft, text="Synthetic proposed check").exists())

    def test_inbox_shows_submitted_checklists(self):
        checklist = self.ready_checklist()
        review.submit(self.designer, checklist.id)
        self.client.force_login(self.reviewer)
        inbox = self.client.get("/api/review/inbox").json()
        self.assertEqual([entry["id"] for entry in inbox], [checklist.id])
        self.assertEqual(inbox[0]["owner"], "persona1")
