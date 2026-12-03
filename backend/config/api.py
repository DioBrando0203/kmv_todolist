from django.http import HttpRequest, HttpResponse
from ninja import NinjaAPI
from ninja.errors import HttpError, ValidationError
from ninja.security import django_auth

from accounts.api import router as auth_router
from accounts.schemas import ErrorResponse
from checklists.jobs.api import router as jobs_router
from checklists.jobs.services import JobRequestError


api = NinjaAPI(title="KMV To-Do List API", auth=django_auth)
api.add_router("/auth", auth_router)
api.add_router("/jobs", jobs_router)

HTTP_ERRORS = {
    400: ("INVALID_REQUEST", "Invalid request."),
    401: ("NOT_AUTHENTICATED", "Sign in to continue."),
    403: ("FORBIDDEN", "Request forbidden."),
}


@api.exception_handler(HttpError)
def handle_http_error(request: HttpRequest, error: HttpError) -> HttpResponse:
    code, message = HTTP_ERRORS.get(
        error.status_code, ("HTTP_ERROR", "The request could not be completed.")
    )
    payload = ErrorResponse(code=code, message=message)
    return api.create_response(request, payload.model_dump(), status=error.status_code)


@api.exception_handler(ValidationError)
def handle_validation_error(
    request: HttpRequest, error: ValidationError
) -> HttpResponse:
    payload = ErrorResponse(code="INVALID_REQUEST", message="Invalid request.")
    return api.create_response(request, payload.model_dump(), status=422)


@api.exception_handler(JobRequestError)
def handle_job_error(request: HttpRequest, error: JobRequestError) -> HttpResponse:
    payload = ErrorResponse(code=error.code, message=str(error))
    return api.create_response(request, payload.model_dump(), status=error.status)
