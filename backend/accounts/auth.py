from ninja.security import SessionAuth

from common.errors import ApiError

from .roles import has_app_access


class AppAuth(SessionAuth):
    """Django session cookie. Writes need X-CSRFToken. Users need a role (SPEC-01 CA-01)."""

    def authenticate(self, request, key):
        user = super().authenticate(request, key)
        if user is not None and not has_app_access(user):
            raise ApiError(403, "NO_ROLE", "Your account has no role yet. Ask an administrator.")
        return user


app_auth = AppAuth()
session_auth = SessionAuth()
