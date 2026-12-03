from http.client import HTTPException
from urllib.error import URLError
from urllib.parse import urlencode
from urllib.request import HTTPRedirectHandler, Request, build_opener

from pydantic import ValidationError

from .config import SheetMapping, SmartsheetConfigurationError
from .rows import SheetPage, SourceJob, to_jobs


API_URL = "https://api.smartsheet.com/2.0"
PAGE_SIZE = 500
MAX_PAGES = 100
TIMEOUT_SECONDS = 8


class SmartsheetUnavailable(Exception):
    pass


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


class SmartsheetClient:
    def __init__(self, token: str):
        if not token.strip():
            raise SmartsheetConfigurationError("Smartsheet access token is missing.")
        self._token = token.strip()
        self._opener = build_opener(NoRedirect())

    def list_jobs(self, mapping: SheetMapping) -> list[SourceJob]:
        jobs: list[SourceJob] = []
        seen: set[str] = set()
        for number in range(1, MAX_PAGES + 1):
            page = self._get_sheet(mapping, page=number, pageSize=PAGE_SIZE)
            row_ids = {str(row.id) for row in page.rows}
            if len(row_ids) != len(page.rows) or not seen.isdisjoint(row_ids):
                raise SmartsheetUnavailable("Smartsheet returned overlapping pages.")
            seen.update(row_ids)
            jobs.extend(to_jobs(page, mapping))
            if page.total_rows is not None:
                if len(seen) >= page.total_rows:
                    return jobs
                if not page.rows:
                    break
            elif len(page.rows) < PAGE_SIZE:
                return jobs
        raise SmartsheetUnavailable("Smartsheet did not return all rows.")

    def get_job(self, mapping: SheetMapping, row_id: str) -> SourceJob | None:
        page = self._get_sheet(mapping, rowIds=row_id)
        return next((job for job in to_jobs(page, mapping) if job.row_id == row_id), None)

    def _get_sheet(self, mapping: SheetMapping, **filters: str | int) -> SheetPage:
        query = urlencode(
            {
                "columnIds": ",".join(mapping.column_ids),
                "level": 2,
                "include": "objectValue",
                **filters,
            }
        )
        request = Request(
            f"{API_URL}/sheets/{mapping.sheet_id}?{query}",
            headers={"Authorization": f"Bearer {self._token}", "Accept": "application/json"},
            method="GET",
        )
        try:
            with self._opener.open(request, timeout=TIMEOUT_SECONDS) as response:
                page = SheetPage.model_validate_json(response.read())
        except (URLError, OSError, HTTPException, ValidationError):
            raise SmartsheetUnavailable("Smartsheet could not be read.") from None
        if str(page.id) != mapping.sheet_id:
            raise SmartsheetUnavailable("Smartsheet returned the wrong sheet.")
        if not set(mapping.column_ids).issubset(str(column.id) for column in page.columns):
            raise SmartsheetUnavailable("Smartsheet omitted configured columns.")
        return page
