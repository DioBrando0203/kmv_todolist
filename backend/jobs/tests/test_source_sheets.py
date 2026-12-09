from unittest.mock import patch

from django.core.cache import cache
from django.test import TestCase

from accounts.roles import DESIGNER
from common.testing import make_user
from jobs.models import AssigneeLink
from jobs.testing import make_row, make_sheet


class SourceSheetPanelTests(TestCase):
    def setUp(self):
        cache.clear()
        self.sheet = make_sheet()
        self.admin = make_user("admin1", superuser=True)
        self.designer = make_user("persona1", DESIGNER)

    def test_discover_and_confirm_name_in_existing_sheet(self):
        self.client.force_login(self.admin)
        with patch("jobs.smartsheet.client.get_rows", return_value=[make_row(1, names="Persona Uno")]):
            self.assertEqual(self.client.post("/api/source-sheets/scan").status_code, 200)
        panel = self.client.get("/api/source-sheets").json()
        self.assertEqual(panel["sheets"][0]["sheet_id"], self.sheet.sheet_id)
        link_id = panel["links"][0]["id"]
        self.assertFalse(panel["links"][0]["confirmed"])
        confirmed = self.client.post(
            f"/api/source-sheets/links/{link_id}/confirm",
            {"user_id": self.designer.id},
            content_type="application/json",
        )
        self.assertEqual(confirmed.status_code, 200)
        self.assertTrue(confirmed.json()["confirmed"])
        self.assertEqual(AssigneeLink.objects.get(pk=link_id).confirmed_by, self.admin)

    def test_change_confirmed_link_updates_access_and_checks_permissions(self):
        from django.utils import timezone

        other = make_user("persona2", DESIGNER)
        link = AssigneeLink.objects.create(name="persona uno", sheet_id=self.sheet.sheet_id,
                                           user=self.designer, confirmed_by=self.admin, confirmed_at=timezone.now())
        url = f"/api/source-sheets/links/{link.id}/change"
        self.client.force_login(self.designer)
        self.assertEqual(self.client.post(url, {"user_id": other.id}, content_type="application/json").status_code, 403)
        self.client.force_login(self.admin)
        self.assertEqual(self.client.post(url, {"user_id": 999999}, content_type="application/json").status_code, 400)
        with patch("jobs.smartsheet.client.get_rows", return_value=[make_row(1, names="Persona Uno")]):
            self.assertEqual(self.client.post(url, {"user_id": other.id}, content_type="application/json").status_code, 200)
            link.refresh_from_db()
            self.assertEqual(link.user_id, other.id)
            self.client.force_login(self.designer)
            self.assertEqual(self.client.get("/api/jobs").json()["jobs"], [])
            self.client.force_login(other)
            self.assertEqual(len(self.client.get("/api/jobs").json()["jobs"]), 1)

    def test_clearing_confirmed_link_restores_pending_and_can_be_reconfirmed(self):
        from django.utils import timezone

        link = AssigneeLink.objects.create(name="persona uno", sheet_id=self.sheet.sheet_id,
                                           user=self.designer, confirmed_by=self.admin, confirmed_at=timezone.now())
        path = f"/api/source-sheets/links/{link.id}"
        self.client.force_login(self.designer)
        self.assertEqual(self.client.post(path + "/change", {"user_id": None}, content_type="application/json").status_code, 403)
        self.client.force_login(self.admin)
        response = self.client.post(path + "/change", {"user_id": None}, content_type="application/json")
        self.assertEqual(response.status_code, 200)
        self.assertFalse(response.json()["confirmed"])
        link.refresh_from_db()
        self.assertIsNone(link.user_id)
        self.assertIsNone(link.confirmed_at)
        self.assertIsNone(link.confirmed_by_id)
        with patch("jobs.smartsheet.client.get_rows", return_value=[make_row(1, names="Persona Uno")]):
            self.client.force_login(self.designer)
            self.assertEqual(self.client.get("/api/jobs").json()["jobs"], [])
        self.client.force_login(self.admin)
        self.assertTrue(self.client.post(path + "/confirm", {"user_id": self.designer.id}, content_type="application/json").json()["confirmed"])

    def test_change_rejects_unconfirmed_link_and_disabled_sheet(self):
        link = AssigneeLink.objects.create(name="persona uno", sheet_id=self.sheet.sheet_id)
        self.client.force_login(self.admin)
        url = f"/api/source-sheets/links/{link.id}/change"
        self.assertEqual(self.client.post(url, {"user_id": self.designer.id}, content_type="application/json").status_code, 409)
        self.sheet.is_enabled = False
        self.sheet.save(update_fields=["is_enabled"])
        self.assertEqual(self.client.post(url, {"user_id": self.designer.id}, content_type="application/json").status_code, 404)

    def test_designer_has_no_configuration_access(self):
        self.client.force_login(self.designer)
        self.assertEqual(self.client.get("/api/source-sheets").status_code, 403)
        self.assertEqual(self.client.post("/api/source-sheets/scan").status_code, 403)
        self.assertEqual(self.client.post(
            "/api/source-sheets/links/1/confirm",
            {"user_id": self.designer.id},
            content_type="application/json",
        ).status_code, 403)
