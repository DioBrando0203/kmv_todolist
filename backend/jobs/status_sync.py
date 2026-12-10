"""Narrow synchronization of the configured status cell with Smartsheet (ADR-19)."""
from django.core.cache import cache

from common.errors import ApiError
from .cache_locks import sheet_lock
from .models import SourceSheet
from .smartsheet import client
from .smartsheet.cells import cell_text, cells_by_column

DESIGN = "2. Design Process"
NEEDS_QC = "2. Design Needs QC"


def sync_status(job, expected: str, target: str):
    sheet = SourceSheet.objects.filter(sheet_id=job.source_sheet_id, is_enabled=True).first()
    if not sheet or not sheet.status_column_id.isascii() or not sheet.status_column_id.isdecimal():
        raise ApiError(409, "SOURCE_STATUS_UNAVAILABLE", "The status column is not configured.")
    if not job.source_row_id.isascii() or not job.source_row_id.isdecimal():
        raise ApiError(409, "SOURCE_STATUS_UNAVAILABLE", "The source row is invalid.")
    key = f"smartsheet:{sheet.sheet_id}:{sheet.updated_at.timestamp()}"

    def read_status():
        rows = client.get_rows(sheet.sheet_id, [sheet.status_column_id], row_id=job.source_row_id)
        if len(rows) != 1 or str(rows[0].get("id")) != job.source_row_id:
            raise ApiError(409, "SOURCE_STATUS_UNAVAILABLE", "The source row is unavailable.")
        return cell_text(cells_by_column(rows[0]).get(sheet.status_column_id))

    with sheet_lock(sheet.sheet_id):
        _sync_under_lock(key, read_status, sheet, job, expected, target)


def _sync_under_lock(key, read_status, sheet, job, expected, target):
    try:
        current = read_status()
        if current.casefold() == target.casefold():
            return
        if current.casefold() != expected.casefold():
            raise ApiError(409, "SOURCE_STATUS_CONFLICT", "The source status changed.")
        try:
            client.update_status(sheet.sheet_id, job.source_row_id, sheet.status_column_id, target)
        except client.SmartsheetError:
            # A timeout can occur after the server wrote the value: verify before deciding.
            pass
        if read_status().casefold() != target.casefold():
            raise ApiError(503, "SOURCE_STATUS_UNCONFIRMED", "Could not confirm the source status.")
    except client.SmartsheetError as exc:
        raise ApiError(503, "SOURCE_STATUS_UNCONFIRMED", "Could not confirm the source status.") from exc
    finally:
        cache.delete(key)
