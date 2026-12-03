from unittest.mock import patch

from django.test import TestCase

from accounts.roles import DESIGNER
from common.testing import make_user
from jobs.models import AssigneeLink
from jobs.testing import make_row, make_sheet


class SourceSheetPanelTests(TestCase):
    def setUp(self):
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

    def test_designer_has_no_configuration_access(self):
        self.client.force_login(self.designer)
        self.assertEqual(self.client.get("/api/source-sheets").status_code, 403)
        self.assertEqual(self.client.post("/api/source-sheets/scan").status_code, 403)
        self.assertEqual(self.client.post(
            "/api/source-sheets/links/1/confirm",
            {"user_id": self.designer.id},
            content_type="application/json",
        ).status_code, 403)
