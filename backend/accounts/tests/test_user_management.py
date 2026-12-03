from django.contrib.auth import get_user_model
from django.test import TestCase

from accounts.roles import DESIGNER, REVIEWER
from common.testing import make_user


class UserManagementTests(TestCase):
    def setUp(self):
        self.admin = make_user("synthetic_admin", superuser=True)
        self.designer = make_user("persona1", DESIGNER)

    def test_designer_cannot_manage_users(self):
        self.client.force_login(self.designer)
        self.assertEqual(self.client.get("/api/users").status_code, 403)
        self.assertEqual(self.client.post(
            "/api/users", {"username": "persona2", "roles": [DESIGNER]}, content_type="application/json"
        ).status_code, 403)

    def test_create_account_and_set_password(self):
        self.client.force_login(self.admin)
        response = self.client.post(
            "/api/users", {"username": "persona2", "roles": [DESIGNER]}, content_type="application/json"
        )
        self.assertEqual(response.status_code, 201)
        self.assertFalse(response.json()["has_password"])
        account_id = response.json()["id"]
        initial_password = "synthetic-QC-84f1"
        response = self.client.patch(
            f"/api/users/{account_id}",
            {"roles": [DESIGNER, REVIEWER], "is_active": True, "password": initial_password},
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.json()["has_password"])
        self.assertNotIn("password", response.json())
        account = get_user_model().objects.get(pk=account_id)
        self.assertTrue(account.check_password(initial_password))
        self.assertEqual(set(account.groups.values_list("name", flat=True)), {DESIGNER, REVIEWER})

    def test_privileged_accounts_cannot_be_edited(self):
        self.client.force_login(self.admin)
        response = self.client.patch(
            f"/api/users/{self.admin.id}",
            {"roles": [], "is_active": False},
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 403)
        self.admin.refresh_from_db()
        self.assertTrue(self.admin.is_active)
