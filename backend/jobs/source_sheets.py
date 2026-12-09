from collections import Counter

from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.db import transaction

from accounts.roles import DESIGNER, REVIEWER
from common.errors import ApiError
from common.pagination import page_of

from .assignees import confirm_link
from .models import AssigneeLink, SourceSheet
from .schemas import JobFilters
from .services import list_jobs, scan_unresolved
from .smartsheet import client


def require_superuser(user):
    if not user.is_superuser:
        raise ApiError(403, "SUPERUSER_ONLY", "Only administrators can manage source sheets.")


def eligible_users():
    return get_user_model().objects.filter(
        is_active=True, groups__name__in=(DESIGNER, REVIEWER)
    ).distinct()


def panel(user, include_links=True):
    require_superuser(user)
    sheets = list(SourceSheet.objects.all())
    users = eligible_users().order_by("username")
    result = {
        "sheets": sheets,
        "users": [
            {"id": account.id, "username": account.username, "full_name": account.get_full_name()}
            for account in users
        ],
    }
    if include_links:
        result["links"] = list(AssigneeLink.objects.filter(sheet_id__in=[sheet.sheet_id for sheet in sheets]))
    return result


def link_page(user, sheet_id, query):
    require_superuser(user)
    if not SourceSheet.objects.filter(sheet_id=sheet_id).exists():
        raise ApiError(404, "SOURCE_SHEET_NOT_FOUND", "This sheet is not configured.")
    links = AssigneeLink.objects.filter(sheet_id=sheet_id).order_by("name", "id")
    return page_of(links, query)


def scan(user):
    require_superuser(user)
    return scan_unresolved()


@transaction.atomic
def confirm(user, link_id, user_id):
    require_superuser(user)
    link = AssigneeLink.objects.select_for_update().filter(pk=link_id).first()
    if link is None or not SourceSheet.objects.filter(sheet_id=link.sheet_id, is_enabled=True).exists():
        raise ApiError(404, "LINK_NOT_FOUND", "The link is unavailable.")
    if link.user_id and link.confirmed_at and link.user_id != user_id:
        raise ApiError(409, "LINK_ALREADY_CONFIRMED", "This name already has a confirmed account.")
    if not eligible_users().filter(pk=user_id).exists():
        raise ApiError(400, "USER_NOT_ELIGIBLE", "Choose an active designer or reviewer.")
    link.user_id = user_id
    return confirm_link(link, user)


@transaction.atomic
def change_assignee(user, link_id, user_id):
    require_superuser(user)
    link = AssigneeLink.objects.select_for_update().filter(pk=link_id).first()
    if link is None or not SourceSheet.objects.filter(sheet_id=link.sheet_id, is_enabled=True).exists():
        raise ApiError(404, "LINK_NOT_FOUND", "The link is unavailable.")
    if not link.user_id or not link.confirmed_at:
        raise ApiError(409, "LINK_NOT_CONFIRMED", "Confirm the link before changing it.")
    if user_id is not None and not eligible_users().filter(pk=user_id).exists():
        raise ApiError(400, "USER_NOT_ELIGIBLE", "Choose an active designer or reviewer.")
    link.user_id = user_id
    return confirm_link(link, user)


def _source_metadata(key, fetch):
    data = cache.get(key)
    if data is None:
        try:
            data = fetch()
        except client.SmartsheetError as exc:
            raise ApiError(503, "SOURCE_UNAVAILABLE", "Smartsheet metadata is unavailable.") from exc
        cache.set(key, data, 120)
    return data


def _catalog():
    return _source_metadata("smartsheet:sheet-catalog", client.list_sheets)


def discover(user, query):
    require_superuser(user)
    configured = set(SourceSheet.objects.values_list("sheet_id", flat=True))
    search = query.search.strip().casefold()
    rows = [
        {"sheet_id": str(sheet["id"]), "name": sheet["name"], "configured": str(sheet["id"]) in configured}
        for sheet in _catalog() if search in sheet["name"].casefold()
    ]
    return page_of(sorted(rows, key=lambda row: (row["name"].casefold(), row["sheet_id"])), query)


def _sheet_metadata(sheet_id):
    sheet = next((row for row in _catalog() if str(row["id"]) == sheet_id), None)
    if sheet is None:
        raise ApiError(404, "SOURCE_SHEET_NOT_FOUND", "This Smartsheet sheet is unavailable.")
    columns = _source_metadata(f"smartsheet:columns:{sheet_id}", lambda: client.get_columns(sheet_id))
    return sheet, columns


def configuration(user, sheet_id):
    require_superuser(user)
    sheet, columns = _sheet_metadata(sheet_id)
    return {
        "sheet_id": sheet_id,
        "name": sheet["name"],
        "columns": [
            {"id": str(column["id"]), "title": column["title"], "kind": column["type"]} for column in columns
        ],
        "configuration": SourceSheet.objects.filter(sheet_id=sheet_id).first(),
    }


def configure(user, sheet_id, fields):
    require_superuser(user)
    _, columns = _sheet_metadata(sheet_id)
    allowed = {str(column["id"]) for column in columns}
    ids = {fields[key] for key in ("project_column_id", "title_column_id", "status_column_id", "date_column_id")}
    ids.update(fields["assignee_column_ids"])
    if ids - allowed - {""}:
        raise ApiError(400, "INVALID_COLUMN_MAPPING", "Use columns from this sheet.")
    fields["assignee_column_ids"] = list(dict.fromkeys(fields["assignee_column_ids"]))
    fields["name"] = fields["name"].strip()
    if not fields["name"]:
        raise ApiError(400, "SHEET_NAME_REQUIRED", "Enter a sheet name.")
    sheet, _ = SourceSheet.objects.update_or_create(sheet_id=sheet_id, defaults=fields)
    return sheet


def pending_workload(user, query):
    require_superuser(user)
    result = list_jobs(user, JobFilters(), include_qc=False)
    names = {account.id: account.get_full_name() or account.username for account in eligible_users()}
    counts = Counter(
        (job.sheet_id, job.sheet_name, account_id)
        for job in result["jobs"] for account_id in job.user_ids if account_id in names
    )
    rows = [
        {"sheet_id": sheet_id, "sheet_name": sheet, "user_id": account_id,
         "assignee": names[account_id], "pending": count}
        for (sheet_id, sheet, account_id), count in counts.items()
    ]
    rows.sort(key=lambda row: (row["sheet_name"].casefold(), row["sheet_id"], row["assignee"].casefold(), row["user_id"]))
    return {**page_of(rows, query), "unavailable_sheets": result["unavailable_sheets"]}
