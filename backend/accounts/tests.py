from django.conf import settings
from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from django.test import Client, TestCase


class SessionApiTests(TestCase):
    password = "synthetic-password-for-session-tests"

    @classmethod
    def setUpTestData(cls):
        user_model = get_user_model()
        cls.designer = user_model.objects.create_user(
            username="designer_test",
            first_name="Test",
            last_name="Designer",
            password=cls.password,
        )
        cls.designer.groups.add(Group.objects.get(name="Designer"))
        cls.inactive = user_model.objects.create_user(
            username="inactive_test", password=cls.password, is_active=False
        )
        cls.reviewer = user_model.objects.create_user(
            username="reviewer_test", password=cls.password
        )
        cls.reviewer.groups.add(Group.objects.get(name="Reviewer"))
        cls.unassigned = user_model.objects.create_user(
            username="unassigned_test", password=cls.password
        )
        cls.superuser = user_model.objects.create_superuser(
            username="superuser_test", password=cls.password
        )

    def setUp(self):
        self.client = Client(enforce_csrf_checks=True)

    def csrf_token(self):
        response = self.client.get("/api/auth/csrf")
        self.assertEqual(response.status_code, 204)
        return response.cookies[settings.CSRF_COOKIE_NAME].value

    def login(self, user, token, password=None):
        credentials = {
            "username": user.username,
            "password": self.password if password is None else password,
        }
        return self.client.post(
            "/api/auth/login",
            credentials,
            content_type="application/json",
            headers={"X-CSRFToken": token},
        )

    def test_session_lifecycle(self):
        token_before_login = self.csrf_token()
        login_response = self.login(self.designer, token_before_login)

        self.assertEqual(login_response.status_code, 200)
        self.assertEqual(
            login_response.json(),
            {
                "id": self.designer.pk,
                "username": self.designer.username,
                "full_name": "Test Designer",
                "roles": ["designer"],
            },
        )
        self.assertTrue(login_response.cookies[settings.SESSION_COOKIE_NAME]["httponly"])
        self.assertIn("no-store", login_response["Cache-Control"])
        token_after_login = login_response.cookies[settings.CSRF_COOKIE_NAME].value
        self.assertNotEqual(token_before_login, token_after_login)
        self.assertEqual(self.client.get("/api/auth/me").json(), login_response.json())

        for headers in ({}, {"X-CSRFToken": token_before_login}):
            with self.subTest(headers=headers):
                rejected_logout = self.client.post("/api/auth/logout", headers=headers)
                self.assertEqual(rejected_logout.status_code, 403)
                self.assertEqual(rejected_logout.json()["code"], "FORBIDDEN")

        response = self.client.post(
            "/api/auth/logout", headers={"X-CSRFToken": token_after_login}
        )
        self.assertEqual(response.status_code, 204)
        response = self.client.get("/api/auth/me")
        self.assertEqual(response.status_code, 401)
        self.assertEqual(response.json()["code"], "NOT_AUTHENTICATED")

    def test_login_requires_csrf_even_without_session(self):
        self.csrf_token()
        response = self.client.post(
            "/api/auth/login",
            {"username": self.designer.username, "password": self.password},
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 403)
        self.assertEqual(response.json()["code"], "FORBIDDEN")
        self.assertNotIn(settings.SESSION_COOKIE_NAME, response.cookies)

    def test_invalid_credentials_and_inactive_user_return_the_same_error(self):
        token = self.csrf_token()
        wrong_password = self.login(self.designer, token, password="wrong-password")
        inactive_user = self.login(self.inactive, token)

        for response in (wrong_password, inactive_user):
            self.assertEqual(response.status_code, 401)
            self.assertEqual(response.json()["code"], "INVALID_CREDENTIALS")
            self.assertNotIn(settings.SESSION_COOKIE_NAME, response.cookies)
        self.assertEqual(wrong_password.json(), inactive_user.json())

    def test_privileges_are_reported_from_django_groups_and_superuser_flag(self):
        examples = (
            (self.unassigned, []),
            (self.reviewer, ["reviewer"]),
            (self.superuser, ["superuser"]),
        )
        for user, role_names in examples:
            with self.subTest(username=user.username):
                self.client = Client(enforce_csrf_checks=True)
                response = self.login(user, self.csrf_token())
                self.assertEqual(response.status_code, 200)
                self.assertEqual(response.json()["roles"], role_names)

    def test_invalid_login_payload_does_not_echo_credentials(self):
        response = self.client.post(
            "/api/auth/login",
            {"password": self.password},
            content_type="application/json",
            headers={"X-CSRFToken": self.csrf_token()},
        )
        self.assertEqual(response.status_code, 422)
        self.assertEqual(response.json()["code"], "INVALID_REQUEST")
        self.assertNotContains(response, self.password, status_code=422)

        response = self.client.post(
            "/api/auth/login",
            "{invalid",
            content_type="application/json",
            headers={"X-CSRFToken": self.csrf_token()},
        )
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.json()["code"], "INVALID_REQUEST")
