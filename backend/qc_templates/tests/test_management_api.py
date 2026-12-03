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

    def test_designer_cannot_create_or_access_drafts(self):
        self.client.force_login(make_user("persona1", DESIGNER))
        self.assertEqual(self.client.post(
            "/api/templates", {"name": "Synthetic QC"}, content_type="application/json"
        ).status_code, 403)
        self.assertEqual(self.client.get("/api/templates/drafts/1").status_code, 403)
