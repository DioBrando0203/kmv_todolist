from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, StringConstraints, TypeAdapter, ValidationError


ID_PATTERN = r"^[1-9][0-9]{0,19}$"
SmartsheetId = Annotated[str, StringConstraints(pattern=ID_PATTERN)]


class AssigneeColumn(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)

    id: SmartsheetId
    kind: Literal["contact", "text"]


class SheetMapping(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)

    sheet_id: SmartsheetId
    project_column: SmartsheetId
    title_column: SmartsheetId
    date_column: SmartsheetId
    status_column: SmartsheetId
    assignee_columns: tuple[AssigneeColumn, ...] = Field(min_length=1)

    @property
    def column_ids(self) -> tuple[str, ...]:
        return tuple(
            dict.fromkeys(
                (
                    self.project_column,
                    self.title_column,
                    self.date_column,
                    self.status_column,
                    *(column.id for column in self.assignee_columns),
                )
            )
        )


class SmartsheetConfigurationError(Exception):
    pass


SHEET_MAPPINGS = TypeAdapter(list[SheetMapping])


def load_sheet_mappings(raw_config: str) -> dict[str, SheetMapping]:
    try:
        sheets = SHEET_MAPPINGS.validate_json(raw_config)
    except ValidationError:
        raise SmartsheetConfigurationError("Invalid Smartsheet sheet mapping.") from None

    mappings = {sheet.sheet_id: sheet for sheet in sheets}
    if not mappings or len(mappings) != len(sheets):
        raise SmartsheetConfigurationError("A Smartsheet sheet must be configured once.")
    return mappings
