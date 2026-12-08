from datetime import date
from typing import Literal

from ninja import Schema

from common.pagination import PageMetadata, PageQuery


class JobFilters(Schema):
    sheet_id: str | None = None
    project: str | None = None
    assignee: int | None = None
    status: str | None = None
    date_from: date | None = None
    date_to: date | None = None
    qc: Literal["open", "sent", "returned"] | None = None


class AssigneeOut(Schema):
    name: str
    email: str
    user_id: int | None


class QcOut(Schema):
    job_id: int
    checklist_id: int | None
    status: str | None
    progress: int


class JobOut(Schema):
    sheet_id: str
    sheet_name: str
    row_id: str
    project: str
    title: str
    status: str
    job_date: date | None
    assignees: list[AssigneeOut]
    qc: QcOut | None


class JobListOut(Schema):
    jobs: list[JobOut]
    unavailable_sheets: list[str]


class JobPageQuery(JobFilters, PageQuery):
    pass


class JobPageOut(JobListOut, PageMetadata):
    pass
