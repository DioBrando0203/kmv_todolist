from django.contrib.auth.models import Group
from django.test import Client, RequestFactory, TestCase

from accounts.auth import app_auth
from accounts.roles import DESIGNER
from common.errors import ApiError
from common.testing import PASSWORD, make_user

LOGIN_URL = "/api/auth/login"


def post_login(client, username, password=PASSWORD, **extra):
    body = {"username": username, "password": password}
    return client.post(LOGIN_URL, body, content_type="application/json", **extra)


class AuthApiTests(TestCase):
    def test_login_returns_current_user(self):
        make_user("persona1", DESIGNER)
        response = post_login(self.client, "persona1")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["roles"], ["designer"])
        self.assertEqual(self.client.get("/api/auth/me").json()["username"], "persona1")

    def test_wrong_password_does_not_say_what_failed(self):
        make_user("persona1", DESIGNER)
        response = post_login(self.client, "persona1", "wrong-password")
        self.assertEqual(response.status_code, 401)
        self.assertEqual(response.json()["code"], "INVALID_CREDENTIALS")

    def test_inactive_user_cannot_log_in(self):  # CA-03
        user = make_user("persona1", DESIGNER)
        user.is_active = False
        user.save()
        response = post_login(self.client, "persona1")
        self.assertEqual(response.json()["code"], "INVALID_CREDENTIALS")

    def test_me_without_session_is_401(self):
        response = self.client.get("/api/auth/me")
        self.assertEqual(response.status_code, 401)
        self.assertEqual(response.json()["code"], "NOT_AUTHENTICATED")

    def test_logout_closes_the_session(self):
        self.client.force_login(make_user("persona1", DESIGNER))
        self.assertEqual(self.client.post("/api/auth/logout").status_code, 204)
        self.assertEqual(self.client.get("/api/auth/me").status_code, 401)

    def test_writes_need_csrf_token(self):  # CA-04
        make_user("persona1", DESIGNER)
        client = Client(enforce_csrf_checks=True)
        self.assertEqual(post_login(client, "persona1").status_code, 403)
        client.get("/api/auth/csrf")
        token = client.cookies["csrftoken"].value
        response = post_login(client, "persona1", headers={"X-CSRFToken": token})
        self.assertEqual(response.status_code, 200)


class RoleTests(TestCase):
    def authenticate(self, user):
        request = RequestFactory().get("/api/jobs")
        request.user = user
        return app_auth.authenticate(request, None)

    def test_user_without_role_gets_no_role(self):  # CA-01
        with self.assertRaises(ApiError) as caught:
            self.authenticate(make_user("persona1"))
        self.assertEqual(caught.exception.code, "NO_ROLE")

    def test_superuser_without_group_has_access(self):  # CA-06
        admin = make_user("admin1", superuser=True)
        self.assertEqual(self.authenticate(admin), admin)

    def test_role_groups_exist(self):
        names = sorted(Group.objects.values_list("name", flat=True))
        self.assertEqual(names, ["Designer", "Reviewer"])
