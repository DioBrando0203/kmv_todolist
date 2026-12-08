from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass, field
from datetime import date
from threading import Lock
from weakref import WeakValueDictionary

from django.conf import settings
from django.core.cache import cache

from accounts.roles import can_manage_project_view
from common.errors import ApiError
from common.pagination import page_of

from .assignees import AssigneeResolver, normalize_name
from .models import AssigneeLink, SourceSheet
from .qc import qc_summaries
from .smartsheet import client
from .smartsheet.cells import cell_date, cell_people, cell_text, cells_by_column


@dataclass
class JobRow:
    """One Smartsheet row as the app shows it. Read on demand, never stored (ADR-13)."""

    sheet_id: str
    sheet_name: str
    row_id: str
    project: str
    title: str
    status: str
    job_date: date | None
    assignees: list[dict] = field(default_factory=list)
    qc: dict | None = None

    @property
    def is_in_design_process(self) -> bool:
        return self.status.strip().casefold() == "2. design process"

    @property
    def user_ids(self) -> set[int]:
        return {person["user_id"] for person in self.assignees if person["user_id"]}


def can_see_all_jobs(user) -> bool:
    """DA-12: Django staff and superusers see pending jobs across enabled sheets."""
    return can_manage_project_view(user)


_sheet_locks: WeakValueDictionary[str, Lock] = WeakValueDictionary()
_sheet_locks_guard = Lock()


def sheet_rows(sheet: SourceSheet) -> list[dict]:
    """Rows from Smartsheet, cached a short time so each click does not call the API."""
    key = f"smartsheet:{sheet.sheet_id}:{sheet.updated_at.timestamp()}"
    rows = cache.get(key)
    if rows is not None:
        return rows
    with _sheet_locks_guard:
        lock = _sheet_locks.setdefault(key, Lock())
    with lock:
        rows = cache.get(key)
        if rows is None:
            rows = client.get_rows(sheet.sheet_id, sheet.column_ids())
            cache.set(key, rows, settings.SMARTSHEET_CACHE_SECONDS)
    return rows


def to_job_row(sheet: SourceSheet, row: dict, resolver: AssigneeResolver) -> JobRow:
    cells = cells_by_column(row)
    people: dict[str, dict] = {}
    for column_id in map(str, sheet.assignee_column_ids):
        for person in cell_people(cells.get(column_id)):
            user_id = resolver.resolve(person, sheet.sheet_id, column_id)
            key = f"user:{user_id}" if user_id else person["email"] or normalize_name(person["name"])
            people.setdefault(key, {**person, "user_id": user_id})
    return JobRow(
        sheet_id=sheet.sheet_id,
        sheet_name=sheet.name,
        row_id=str(row["id"]),
        project=cell_text(cells.get(sheet.project_column_id)),
        title=cell_text(cells.get(sheet.title_column_id)),
        status=cell_text(cells.get(sheet.status_column_id)),
        job_date=cell_date(cells.get(sheet.date_column_id)),
        assignees=list(people.values()),
    )


def _matches(job: JobRow, filters) -> bool:
    if not job.is_in_design_process:
        return False
    if filters.project:
        term = filters.project.casefold()
        if term not in job.project.casefold() and term not in job.title.casefold():
            return False
    if filters.status and filters.status.strip().casefold() != job.status.strip().casefold():
        return False
    if filters.assignee and filters.assignee not in job.user_ids:
        return False
    if filters.date_from and (job.job_date is None or job.job_date < filters.date_from):
        return False
    if filters.date_to and (job.job_date is None or job.job_date > filters.date_to):
        return False
    return True


def _qc_view(job: JobRow) -> str:
    """Designer views (SPEC-06): open = no checklist or in progress; sent = submitted or approved."""
    status = (job.qc or {}).get("status")
    if status in ("submitted", "approved"):
        return "sent"
    return "returned" if status == "returned" else "open"


def _attach_qc(jobs: list[JobRow]) -> None:
    summaries = qc_summaries({job.sheet_id for job in jobs}, {job.row_id for job in jobs})
    for job in jobs:
        job.qc = summaries.get((job.sheet_id, job.row_id))


def list_jobs(user, filters, page_query=None, *, include_qc=True) -> dict:
    sees_all = can_see_all_jobs(user)
    resolver = AssigneeResolver()
    sheets = SourceSheet.objects.filter(is_enabled=True).order_by("name", "sheet_id")
    if filters.sheet_id:
        sheets = sheets.filter(sheet_id=filters.sheet_id)
    jobs, unavailable = [], []
    sheets = list(sheets)
    if sheets:
        with ThreadPoolExecutor(max_workers=min(len(sheets), 4)) as executor:
            futures = [executor.submit(sheet_rows, sheet) for sheet in sheets]
            for sheet, future in zip(sheets, futures):
                try:
                    rows = future.result()
                except client.SmartsheetError:
                    unavailable.append(sheet.name)
                    continue
                for row in rows:
                    status_cell = cells_by_column(row).get(sheet.status_column_id)
                    if cell_text(status_cell).strip().casefold() != "2. design process":
                        continue
                    job = to_job_row(sheet, row, resolver)
                    if (sees_all or user.id in job.user_ids) and _matches(job, filters):
                        jobs.append(job)
    if filters.qc:
        _attach_qc(jobs)
        jobs = [job for job in jobs if _qc_view(job) == filters.qc]
    metadata = {}
    if page_query is not None:
        metadata = page_of(jobs, page_query)
        jobs = metadata.pop("items")
    if include_qc and jobs and not filters.qc:
        _attach_qc(jobs)
    return {"jobs": jobs, "unavailable_sheets": unavailable, **metadata}


def get_job(user, sheet_id: str, row_id: str) -> JobRow:
    """Same 404 for "does not exist" and "not yours": we never reveal other jobs (CA-02)."""
    sheet = SourceSheet.objects.filter(sheet_id=sheet_id, is_enabled=True).first()
    if sheet is None or not row_id.isascii() or not row_id.isdecimal():
        raise ApiError(404, "JOB_NOT_FOUND", "Job not found.")
    key = f"smartsheet:{sheet.sheet_id}:{sheet.updated_at.timestamp()}"
    rows = cache.get(key)
    if rows is None:
        try:
            rows = client.get_rows(sheet.sheet_id, sheet.column_ids(), row_id=row_id)
        except client.SmartsheetError:
            raise ApiError(503, "SOURCE_UNAVAILABLE", "Smartsheet is not available.", {"sheet": sheet.name}) from None
    row = next((row for row in rows if str(row["id"]) == row_id), None)
    if row is not None:
        job = to_job_row(sheet, row, AssigneeResolver())
        if job.is_in_design_process and (can_see_all_jobs(user) or user.id in job.user_ids):
            _attach_qc([job])
            return job
    raise ApiError(404, "JOB_NOT_FOUND", "Job not found.")


def scan_unresolved() -> dict:
    """Creates pending links for names nobody linked yet. Run by a superuser (CA-04)."""
    resolver = AssigneeResolver()
    report = {"created": 0, "unknown_emails": set(), "unavailable": []}
    for sheet in SourceSheet.objects.filter(is_enabled=True):
        try:
            rows = sheet_rows(sheet)
        except client.SmartsheetError:
            report["unavailable"].append(sheet.name)
            continue
        for row in rows:
            for person in to_job_row(sheet, row, resolver).assignees:
                if person["user_id"]:
                    continue
                if person["email"]:
                    report["unknown_emails"].add(person["email"])
                    continue
                _, created = AssigneeLink.objects.get_or_create(
                    name=normalize_name(person["name"]), sheet_id=sheet.sheet_id, column_id=""
                )
                report["created"] += created
    return report
