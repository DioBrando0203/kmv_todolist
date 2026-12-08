from accounts.roles import is_reviewer
from common.errors import ApiError

from .models import Checklist


def can_view(user, checklist: Checklist) -> bool:
    """Owner, QC reviewers and superusers. Anyone else gets 404 (SPEC-01 CA-02)."""
    return checklist.owner_id == user.id or user.is_superuser or is_reviewer(user)


def visible_checklist(user, checklist_id: int, for_update: bool = False) -> Checklist:
    queryset = Checklist.objects.select_related("job", "template_version")
    if for_update:
        queryset = queryset.select_for_update(of=("self",))
    checklist = queryset.filter(pk=checklist_id).first()
    if checklist is None or not can_view(user, checklist):
        raise ApiError(404, "CHECKLIST_NOT_FOUND", "Checklist not found.")
    return checklist


def ensure_editable(checklist: Checklist) -> None:
    if not checklist.is_editable:
        raise ApiError(409, "CHECKLIST_LOCKED", "This checklist cannot change now.", {"status": checklist.status})


def own_checklist(user, checklist_id: int) -> Checklist:
    """The owner's checklist, locked until the transaction ends and still editable."""
    checklist = visible_checklist(user, checklist_id, for_update=True)
    if checklist.owner_id != user.id:
        raise ApiError(403, "NOT_CHECKLIST_OWNER", "Only the designer who owns it can change it.")
    ensure_editable(checklist)
    return checklist


def commentable_checklist(user, checklist_id: int) -> Checklist:
    """The owner while editable, or another QC reviewer while it is in review: the reply (PEN-18)."""
    checklist = visible_checklist(user, checklist_id, for_update=True)
    if checklist.owner_id != user.id and is_reviewer(user):
        if checklist.status != Checklist.Status.SUBMITTED:
            raise ApiError(409, "CHECKLIST_NOT_SUBMITTED", "Reviewers reply while the checklist is in review.")
        return checklist
    if checklist.owner_id != user.id:
        raise ApiError(403, "NOT_CHECKLIST_OWNER", "Only the designer who owns it can change it.")
    ensure_editable(checklist)
    return checklist


def ensure_reviewer(user) -> None:
    if not is_reviewer(user):
        raise ApiError(403, "REVIEWER_ONLY", "Only QC reviewers can do this.")
