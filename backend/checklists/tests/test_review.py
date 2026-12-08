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

    def test_submit_with_pending_items(self):  # CA-01, PEN-18
        checklist = self.start()
        self.assertEqual(review.submit(self.designer, checklist.id).status, "submitted")

    def test_reviewer_replies_while_in_review(self):  # CA-08, PEN-18
        checklist = self.ready_checklist()
        args = (checklist.id, checklist.items.first().id, "note")
        reply_early = (services.add_evidence, self.reviewer, *args)
        self.assertApiError("CHECKLIST_NOT_SUBMITTED", *reply_early, note="Synthetic reply")
        review.submit(self.designer, checklist.id)
        reply = services.add_evidence(self.reviewer, *args, note="Synthetic reply")
        self.assertEqual(reply.uploaded_by, self.reviewer)
        self.assertApiError("CHECKLIST_LOCKED", services.add_evidence, self.designer, *args, note="Synthetic note")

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

    def test_general_comment_visible_after_review(self):
        checklist = self.start()
        review.submit(self.designer, checklist.id)
        review.decide(self.reviewer, checklist.id, "returned", "Synthetic general comment")
        self.client.force_login(self.designer)
        response = self.client.get(f"/api/checklists/{checklist.id}")
        self.assertEqual(response.json()["general_comment"], "Synthetic general comment")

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
