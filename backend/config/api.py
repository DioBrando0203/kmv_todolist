from django.http import Http404
from ninja import NinjaAPI
from ninja.errors import AuthenticationError, HttpError, ValidationError

from accounts.api import router as auth_router
from accounts.auth import app_auth
from accounts.users_api import router as users_router
from checklists.api import router as checklists_router
from checklists.history_api import router as history_router
from checklists.review_api import inbox_router, proposals_router
from checklists.review_api import router as review_router
from common.errors import ApiError
from qc_templates.api import router as templates_router
from qc_templates.management_api import router as template_management_router
from jobs.api import router as jobs_router
from jobs.source_sheets_api import router as source_sheets_router

api = NinjaAPI(title="KMV To-Do List", version="1", auth=app_auth)

api.add_router("/auth", auth_router)
api.add_router("/users", users_router)
api.add_router("/templates", templates_router)
api.add_router("/templates", template_management_router)
api.add_router("/jobs", jobs_router)
api.add_router("/source-sheets", source_sheets_router)
api.add_router("/checklists", checklists_router)
api.add_router("/checklists", review_router)
api.add_router("/checklists", history_router)
api.add_router("/review", inbox_router)
api.add_router("/proposals", proposals_router)


def error_response(request, status, code, message, details=None):
    body = {"code": code, "message": message, "details": details or {}}
    return api.create_response(request, body, status=status)


@api.exception_handler(ApiError)
def on_api_error(request, exc):
    return error_response(request, exc.status, exc.code, exc.message, exc.details)


@api.exception_handler(AuthenticationError)
def on_not_authenticated(request, exc):
    return error_response(request, 401, "NOT_AUTHENTICATED", "Log in to continue.")


@api.exception_handler(ValidationError)
def on_validation_error(request, exc):
    return error_response(request, 422, "VALIDATION_ERROR", "Invalid data.", {"errors": exc.errors})


@api.exception_handler(Http404)
def on_not_found(request, exc):
    return error_response(request, 404, "NOT_FOUND", "Not found.")


@api.exception_handler(HttpError)
def on_http_error(request, exc):
    code = "CSRF_FAILED" if exc.status_code == 403 else "HTTP_ERROR"
    return error_response(request, exc.status_code, code, exc.message)


@api.get("/health", auth=None)
def health(request):
    return {"status": "ok"}
