from django.contrib.admin.sites import site
from django.db import transaction
from django.test import RequestFactory, TestCase

from audit.admin import EventAdmin
from audit.models import Event
from audit.services import record_event
from common.testing import make_user


class EventTests(TestCase):
    def setUp(self):
        self.user = make_user("persona1")

    def record(self):
        with transaction.atomic():
            return record_event(self.user, Event.Entity.CHECKLIST, 1, "created", checklist_id=1)

    def test_events_cannot_be_edited_or_deleted(self):  # ADR-10
        event = self.record()
        event.action = "changed"
        with self.assertRaises(RuntimeError):
            event.save()
        with self.assertRaises(RuntimeError):
            event.delete()
        with self.assertRaises(RuntimeError):
            Event.objects.all().delete()

    def test_failed_transaction_leaves_no_event(self):  # CA-03
        with self.assertRaises(ValueError):
            with transaction.atomic():
                record_event(self.user, Event.Entity.CHECKLIST, 1, "created")
                raise ValueError("simulated failure after the change")
        self.assertFalse(Event.objects.exists())

    def test_admin_cannot_add_change_or_delete(self):  # CA-02
        request = RequestFactory().get("/admin/")
        request.user = make_user("admin1", superuser=True)
        event_admin = EventAdmin(Event, site)
        self.assertFalse(event_admin.has_add_permission(request))
        self.assertFalse(event_admin.has_change_permission(request, self.record()))
        self.assertFalse(event_admin.has_delete_permission(request))
