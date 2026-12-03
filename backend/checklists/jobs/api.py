from django.http import HttpRequest
from django.views.decorators.cache import never_cache
from ninja import Query, Router

from accounts.schemas import ErrorResponse

from .schemas import JobDetailResponse, JobListResponse, JobsQuery
from .services import get_job, list_jobs


router = Router(tags=["Jobs"])
router.add_decorator(never_cache, mode="view")


@router.get(
    "", response={200: JobListResponse, (401, 403, 404, 422, 502, 503): ErrorResponse}
)
def job_list(request: HttpRequest, query: Query[JobsQuery]):
    return list_jobs(request.auth, query)


@router.get(
    "/{id}", response={200: JobDetailResponse, (401, 403, 404, 502, 503): ErrorResponse}
)
def job_detail(request: HttpRequest, id: str):
    return get_job(request.auth, id)
