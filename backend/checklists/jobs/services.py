import re

from django.conf import settings

from accounts.models import User
from accounts.services import get_roles
from smartsheet.client import SmartsheetClient, SmartsheetUnavailable
from smartsheet.config import (
    ID_PATTERN,
    SheetMapping,
    SmartsheetConfigurationError,
    load_sheet_mappings,
)
from smartsheet.rows import SourceJob

from .assignments import AssignmentLookup, load_assignments, normalize, resolve_assignees
from .schemas import AssigneeResponse, JobDetailResponse, JobListResponse, JobResponse, JobsQuery


class JobRequestError(Exception):
    def __init__(self, status: int, code: str, message: str):
        super().__init__(message)
        self.status = status
        self.code = code


def get_source(user: User) -> tuple[SmartsheetClient, dict[str, SheetMapping]]:
    roles = get_roles(user)
    if "designer" not in roles and "superuser" not in roles:
        code = "FORBIDDEN" if roles else "NO_ROLE"
        raise JobRequestError(403, code, "This account cannot browse jobs.")
    try:
        mappings = load_sheet_mappings(settings.SMARTSHEET_SHEETS)
        return SmartsheetClient(settings.SMARTSHEET_ACCESS_TOKEN), mappings
    except SmartsheetConfigurationError:
        raise JobRequestError(
            503, "SMARTSHEET_NOT_CONFIGURED", "Smartsheet is not configured."
        ) from None


def matches_source(job: SourceJob, query: JobsQuery) -> bool:
    project = normalize(query.project)
    if project and not any(
        project in normalize(value) for value in (job.project_reference, job.title)
    ):
        return False
    status = normalize(query.status)
    if status and status != normalize(job.status):
        return False
    if query.date_from and (job.date is None or job.date < query.date_from):
        return False
    if query.date_to and (job.date is None or job.date > query.date_to):
        return False
    return True


def visible_job(job: SourceJob, user: User, lookup: AssignmentLookup) -> JobResponse | None:
    assignees = resolve_assignees(job, lookup)
    if not user.is_superuser and not any(assignee.user_id == user.pk for assignee in assignees):
        return None
    return JobResponse(
        id=f"{job.sheet_id}:{job.row_id}",
        sheet_id=job.sheet_id,
        row_id=job.row_id,
        sheet_name=job.sheet_name,
        project_reference=job.project_reference,
        title=job.title,
        date=job.date,
        status=job.status,
        assignees=[
            AssigneeResponse(
                name=assignee.name,
                user_id=assignee.user_id,
                alias_column_id=assignee.alias_column_id,
            )
            for assignee in assignees
            if user.is_superuser or assignee.user_id is not None
        ],
        has_unresolved_assignee=user.is_superuser and any(
            assignee.user_id is None for assignee in assignees
        ),
    )


def read_jobs(
    client: SmartsheetClient, mappings: list[SheetMapping]
) -> tuple[list[SourceJob], bool]:
    rows = []
    failures = 0
    for mapping in mappings:
        try:
            rows.extend(client.list_jobs(mapping))
        except SmartsheetUnavailable:
            failures += 1
    if failures == len(mappings):
        raise JobRequestError(502, "SMARTSHEET_UNAVAILABLE", "Smartsheet could not be read.")
    return rows, failures > 0


def list_jobs(user: User, query: JobsQuery) -> JobListResponse:
    client, mappings = get_source(user)
    if query.date_from and query.date_to and query.date_from > query.date_to:
        raise JobRequestError(422, "INVALID_REQUEST", "The date range is invalid.")
    selected = list(mappings.values())
    if query.sheet_id is not None:
        if query.sheet_id not in mappings:
            raise JobRequestError(404, "SHEET_NOT_FOUND", "Sheet not found.")
        selected = [mappings[query.sheet_id]]

    rows, partial = read_jobs(client, selected)
    matches = [job for job in rows if matches_source(job, query)]
    lookup = load_assignments(matches)
    items = []
    assignee_filter = normalize(query.assignee)
    for row in matches:
        job = visible_job(row, user, lookup)
        if job and (
            not assignee_filter
            or any(assignee_filter in normalize(assignee.name) for assignee in job.assignees)
        ):
            items.append(job)
    items.sort(key=lambda job: (normalize(job.project_reference), job.sheet_id, job.row_id))
    return JobListResponse(
        items=items[query.offset : query.offset + query.limit],
        total=len(items),
        limit=query.limit,
        offset=query.offset,
        partial=partial,
    )


def get_job(user: User, job_id: str) -> JobDetailResponse:
    client, mappings = get_source(user)
    sheet_id, _, row_id = job_id.partition(":")
    if sheet_id not in mappings or not re.fullmatch(ID_PATTERN, row_id):
        raise JobRequestError(404, "JOB_NOT_FOUND", "Job not found.")
    try:
        row = client.get_job(mappings[sheet_id], row_id)
    except SmartsheetUnavailable:
        raise JobRequestError(
            502, "SMARTSHEET_UNAVAILABLE", "Smartsheet could not be read."
        ) from None
    job = visible_job(row, user, load_assignments([row])) if row else None
    if job is None:
        raise JobRequestError(404, "JOB_NOT_FOUND", "Job not found.")
    return JobDetailResponse(**job.model_dump())
