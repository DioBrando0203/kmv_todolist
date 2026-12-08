import logging
import time

import httpx
from django.conf import settings

logger = logging.getLogger(__name__)

RETRY_STATUSES = {429, 500, 502, 503, 504}
MAX_ATTEMPTS = 3
PAGE_SIZE = 500


class SmartsheetError(Exception):
    """Smartsheet could not be read: missing token, network or API error."""


def _get(path: str, params: dict | None = None, *, transport=None) -> dict:
    """The only HTTP call to Smartsheet. Read-only by design: always GET (SPEC-06 CA-06)."""
    token = settings.SMARTSHEET_ACCESS_TOKEN
    if not token:
        logger.error("SMARTSHEET_ACCESS_TOKEN is missing in backend/.env")
        raise SmartsheetError("SMARTSHEET_ACCESS_TOKEN is missing in backend/.env")
    url = f"{settings.SMARTSHEET_API_URL}{path}"
    headers = {"Authorization": f"Bearer {token}"}
    problem = ""
    for attempt in range(MAX_ATTEMPTS):
        if attempt:
            time.sleep(2**attempt)
        try:
            response = (transport or httpx).get(url, params=params, headers=headers, timeout=30)
        except httpx.HTTPError as error:
            problem = f"network error ({type(error).__name__})"
            continue
        if response.status_code == 200:
            return response.json()
        problem = f"HTTP {response.status_code}"
        if response.status_code not in RETRY_STATUSES:
            break
    logger.warning("Smartsheet GET %s failed after %d attempt(s): %s", path, attempt + 1, problem)
    raise SmartsheetError(f"GET {path} failed: {problem}")


def list_sheets() -> list[dict]:
    return _get("/sheets", {"includeAll": "true"})["data"]


def get_columns(sheet_id: str) -> list[dict]:
    return _get(f"/sheets/{sheet_id}/columns", {"includeAll": "true"})["data"]


def get_rows(sheet_id: str, column_ids: list[str], *, row_id: str | None = None) -> list[dict]:
    """Every row of a sheet, only the given columns, with contact details."""
    with httpx.Client() as transport:
        return _read_pages(sheet_id, column_ids, transport, row_id)


def _read_pages(sheet_id: str, column_ids: list[str], transport: httpx.Client, row_id: str | None) -> list[dict]:
    rows: list[dict] = []
    page = 1
    while True:
        params = {
            "columnIds": ",".join(column_ids),
            "level": 2,
            "include": "objectValue",
            "pageSize": PAGE_SIZE,
            "page": page,
        }
        if row_id is not None:
            params["rowIds"] = row_id
        data = _get(f"/sheets/{sheet_id}", params, transport=transport)
        batch = data.get("rows", [])
        rows.extend(batch)
        if row_id is not None or not batch or len(rows) >= data.get("totalRowCount", 0):
            return rows
        page += 1
