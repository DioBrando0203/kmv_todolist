from ninja import Query, Router

from . import services
from .schemas import JobFilters, JobListOut, JobOut

router = Router(tags=["jobs"])


@router.get("", response=JobListOut)
def list_jobs(request, filters: Query[JobFilters]):
    return services.list_jobs(request.user, filters)


@router.get("/{sheet_id}/{row_id}", response=JobOut)
def job_detail(request, sheet_id: str, row_id: str):
    return services.get_job(request.user, sheet_id, row_id)
