from django.middleware.csrf import get_token
from ninja import Router
from ninja.utils import check_csrf

from common.errors import ApiError

from . import services
from .auth import session_auth
from .schemas import CsrfOut, LoginIn, MeOut

router = Router(tags=["auth"], auth=session_auth)


@router.get("/csrf", auth=None, response=CsrfOut)
def csrf(request):
    return {"csrf_token": get_token(request)}


@router.post("/login", auth=None, response=MeOut)
def login(request, payload: LoginIn):
    if check_csrf(request):
        raise ApiError(403, "CSRF_FAILED", "Missing or invalid CSRF token.")
    user = services.log_in(request, payload.username, payload.password)
    return services.me_payload(user)


@router.post("/logout", response={204: None})
def logout(request):
    services.log_out(request)
    return 204, None


@router.get("/me", response=MeOut)
def me(request):
    return services.me_payload(request.user)
