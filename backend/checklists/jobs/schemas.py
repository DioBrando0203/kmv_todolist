from datetime import date as Date

from ninja import Field, Schema

from smartsheet.config import SmartsheetId


class JobsQuery(Schema):
    project: str | None = Field(default=None, max_length=200)
    sheet_id: SmartsheetId | None = None
    assignee: str | None = Field(default=None, max_length=200)
    date_from: Date | None = None
    date_to: Date | None = None
    status: str | None = Field(default=None, max_length=200)
    limit: int = Field(default=50, ge=1, le=200)
    offset: int = Field(default=0, ge=0)


class AssigneeResponse(Schema):
    name: str | None
    user_id: int | None
    alias_column_id: str | None = None


class JobResponse(Schema):
    id: str
    sheet_id: str
    row_id: str
    sheet_name: str
    project_reference: str | None
    title: str | None
    date: Date | None
    status: str | None
    assignees: list[AssigneeResponse]
    has_unresolved_assignee: bool


class JobListResponse(Schema):
    items: list[JobResponse]
    total: int
    limit: int
    offset: int
    partial: bool


class JobDetailResponse(JobResponse):
    checklist: None = None
