from django.contrib.auth import authenticate, login, logout

from common.errors import ApiError

from .roles import role_names


def log_in(request, username: str, password: str):
    """Inactive users fail like a wrong password: we never say which part failed (CA-03)."""
    user = authenticate(request, username=username, password=password)
    if user is None:
        raise ApiError(401, "INVALID_CREDENTIALS", "Wrong username or password.")
    login(request, user)
    return user


def log_out(request) -> None:
    logout(request)


def me_payload(user) -> dict:
    return {
        "id": user.id,
        "username": user.username,
        "full_name": user.get_full_name() or user.username,
        "roles": role_names(user),
    }
