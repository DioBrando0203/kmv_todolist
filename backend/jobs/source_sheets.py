from django.contrib.auth import get_user_model
from django.db import transaction

from accounts.roles import DESIGNER, REVIEWER
from common.errors import ApiError

from .assignees import confirm_link
from .models import AssigneeLink, SourceSheet
from .services import scan_unresolved


def require_superuser(user):
    if not user.is_superuser:
        raise ApiError(403, "SUPERUSER_ONLY", "Only administrators can manage source sheets.")


def eligible_users():
    return get_user_model().objects.filter(
        is_active=True, groups__name__in=(DESIGNER, REVIEWER)
    ).distinct()


def panel(user):
    require_superuser(user)
    sheets = list(SourceSheet.objects.all())
    users = eligible_users().order_by("username")
    return {
        "sheets": sheets,
        "users": [
            {"id": account.id, "username": account.username, "full_name": account.get_full_name()}
            for account in users
        ],
        "links": list(AssigneeLink.objects.filter(sheet_id__in=[sheet.sheet_id for sheet in sheets])),
    }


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
