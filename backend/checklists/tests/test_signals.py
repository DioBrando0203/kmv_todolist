from datetime import UTC, datetime, timedelta

from django.test import SimpleTestCase, TestCase

from audit.services import find_bursts
from checklists import review, review_aids, services
from qc_templates.testing import published_template

from .helpers import ChecklistTestMixin

START = datetime(2026, 12, 2, 15, 0, tzinfo=UTC)


class FindBurstsTests(SimpleTestCase):
    def test_slow_marks_are_not_a_burst(self):
        points = [(START + timedelta(minutes=minute), minute) for minute in range(10)]
        self.assertEqual(find_bursts(points, count=10, seconds=120), [])

    def test_overlapping_windows_become_one_burst(self):
        points = [(START + timedelta(seconds=5 * n), n) for n in range(15)]
        bursts = find_bursts(points, count=10, seconds=120)
        self.assertEqual(len(bursts), 1)
        self.assertEqual(bursts[0]["item_ids"], list(range(15)))


class SignalsTests(ChecklistTestMixin, TestCase):
    def submitted(self, template):
        checklist = self.start(template=template)
        for item in checklist.items.all():
            services.mark_item(self.designer, checklist.id, item.id, "done")
        review.submit(self.designer, checklist.id)
        return checklist

    def test_ten_marks_in_a_minute_raise_an_alert(self):  # CA-01
        checklist = self.submitted(published_template(self.reviewer, items=10, name="Ten checks"))
        alerts = review_aids.signals(self.reviewer, checklist.id)["alerts"]
        self.assertEqual(alerts[0]["kind"], "rapid_marking")
        self.assertEqual(len(alerts[0]["item_ids"]), 10)

    def test_few_marks_raise_no_alert(self):
        checklist = self.submitted(self.template)
        self.assertEqual(review_aids.signals(self.reviewer, checklist.id)["alerts"], [])

    def test_verified_item_shows_who_and_when(self):  # CA-04
        checklist = self.submitted(self.template)
        item = review_aids.verify_item(self.reviewer, checklist.id, checklist.items.first().id)
        self.assertEqual(item.verified_by, self.reviewer)
        self.assertIsNotNone(item.verified_at)
        self.assertEqual(review_aids.signals(self.reviewer, checklist.id)["verified_items"], 1)
        self.client.force_login(self.reviewer)
        items = self.client.get(f"/api/checklists/{checklist.id}").json()["items"]
        shown = next(entry for entry in items if entry["id"] == item.id)
        self.assertEqual(shown["verified_by_name"], "revisor1")

    def test_designer_cannot_see_signals(self):
        checklist = self.submitted(self.template)
        self.assertApiError("REVIEWER_ONLY", review_aids.signals, self.designer, checklist.id)

    def test_history_is_in_lima_time(self):  # SPEC-05 point 2
        checklist = self.start()
        self.client.force_login(self.designer)
        events = self.client.get(f"/api/checklists/{checklist.id}/history").json()
        self.assertEqual(events[0]["action"], "created")
        self.assertTrue(events[0]["occurred_at"].endswith("-05:00"))
