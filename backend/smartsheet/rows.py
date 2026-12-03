from dataclasses import dataclass
from datetime import date
from typing import Any, Literal

from pydantic import BaseModel, Field

from .config import AssigneeColumn, SheetMapping


class Cell(BaseModel):
    column_id: int | str = Field(alias="columnId")
    display_value: str | None = Field(default=None, alias="displayValue")
    object_value: Any = Field(default=None, alias="objectValue")
    value: str | bool | int | float | None = None

    @property
    def object_fields(self) -> dict[str, Any]:
        return self.object_value if isinstance(self.object_value, dict) else {}


class SheetRow(BaseModel):
    id: int | str
    cells: list[Cell]


class SheetColumn(BaseModel):
    id: int | str


class SheetPage(BaseModel):
    id: int | str
    name: str
    columns: list[SheetColumn]
    rows: list[SheetRow]
    total_rows: int | None = Field(default=None, alias="totalRowCount", ge=0)


@dataclass(frozen=True)
class Assignee:
    column_id: str
    kind: Literal["contact", "text"]
    name: str | None
    email: str | None = None


@dataclass(frozen=True)
class SourceJob:
    sheet_id: str
    row_id: str
    sheet_name: str
    project_reference: str | None
    title: str | None
    date: date | None
    status: str | None
    assignees: tuple[Assignee, ...]


def as_text(value: object) -> str | None:
    if isinstance(value, str):
        return value.strip() or None
    if isinstance(value, (int, float)) and not isinstance(value, bool):
        return str(value)
    return None


def display_text(cell: Cell | None) -> str | None:
    if cell is None:
        return None
    return as_text(cell.display_value) or as_text(cell.value) or as_text(cell.object_value)


def cell_date(cell: Cell | None) -> date | None:
    if cell is None:
        return None
    value = (
        as_text(cell.value)
        or as_text(cell.object_fields.get("value"))
        or as_text(cell.object_value)
    )
    if value is None:
        return None
    try:
        return date.fromisoformat(value)
    except ValueError:
        return None


def cell_assignees(cell: Cell, column: AssigneeColumn) -> list[Assignee]:
    label = display_text(cell)
    if column.kind == "text":
        return [Assignee(column.id, "text", label)] if label else []

    obj = cell.object_fields
    contacts = obj.get("values") if obj.get("objectType") == "MULTI_CONTACT" else [obj]
    if not isinstance(contacts, list):
        contacts = []
    assignees = [
        Assignee(column.id, "contact", as_text(contact.get("name")), as_text(contact.get("email")))
        for contact in contacts
        if isinstance(contact, dict) and (contact.get("name") or contact.get("email"))
    ]
    if assignees:
        return assignees
    if label:
        return [Assignee(column.id, "contact", None if "@" in label else label)]
    return []


def to_jobs(page: SheetPage, mapping: SheetMapping) -> list[SourceJob]:
    jobs = []
    for row in page.rows:
        cells = {str(cell.column_id): cell for cell in row.cells}
        project = display_text(cells.get(mapping.project_column))
        title = display_text(cells.get(mapping.title_column))
        if not (project or title):
            continue
        assignees = tuple(
            assignee
            for column in mapping.assignee_columns
            if column.id in cells
            for assignee in cell_assignees(cells[column.id], column)
        )
        jobs.append(
            SourceJob(
                sheet_id=mapping.sheet_id,
                row_id=str(row.id),
                sheet_name=page.name,
                project_reference=project,
                title=title,
                date=cell_date(cells.get(mapping.date_column)),
                status=display_text(cells.get(mapping.status_column)),
                assignees=assignees,
            )
        )
    return jobs
