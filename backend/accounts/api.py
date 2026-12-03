from django.contrib.auth import logout
from django.http import HttpRequest
from django.middleware.csrf import get_token
from django.views.decorators.cache import never_cache
from ninja import Router, Status
from ninja.errors import HttpError
from ninja.utils import check_csrf

from .models import User
from .schemas import ErrorResponse, LoginRequest, UserResponse
from .services import get_roles, start_session


router = Router(tags=["Authentication"])
router.add_decorator(never_cache, mode="view")


def require_csrf(request: HttpRequest) -> bool:
    # Login is public but still needs the same CSRF check as cookie-authenticated writes.
    if check_csrf(request) is not None:
        raise HttpError(403, "CSRF check failed.")
    return True


def user_response(user: User) -> UserResponse:
    return UserResponse(
        id=user.pk,
        username=user.username,
        full_name=user.get_full_name(),
        roles=get_roles(user),
    )


@router.get("/csrf", auth=None, response={204: None})
def set_csrf_cookie(request: HttpRequest):
    get_token(request)
    return Status(204, None)


@router.post(
    "/login",
    auth=require_csrf,
    response={200: UserResponse, (400, 401, 403, 422): ErrorResponse},
)
def login_view(request: HttpRequest, payload: LoginRequest):
    user = start_session(request, payload.username, payload.password.get_secret_value())
    if user is None:
        return Status(
            401,
            ErrorResponse(code="INVALID_CREDENTIALS", message="Invalid credentials."),
        )
    return user_response(user)


@router.post("/logout", response={204: None, (401, 403): ErrorResponse})
def logout_view(request: HttpRequest):
    logout(request)
    return Status(204, None)


@router.get("/me", response={200: UserResponse, 401: ErrorResponse})
def current_user(request: HttpRequest):
    return user_response(request.auth)
