import random
from datetime import timedelta

from django.conf import settings
from django.db import transaction
from django.utils import timezone

from audit.models import Event
from audit.services import find_bursts, record_event
from common.errors import ApiError

from .models import Checklist
from .permissions import ensure_reviewer, visible_checklist


def signals(user, checklist_id: int) -> dict:
    """What the reviewer sees next to the checklist (SPEC-05 points 3 to 6)."""
    ensure_reviewer(user)
    checklist = visible_checklist(user, checklist_id)
    marks = list(
        Event.objects.filter(checklist_id=checklist.id, action="item_marked", actor_id=checklist.owner_id)
        .values_list("occurred_at", "entity_id")
    )
    alerts = [
        {"kind": "rapid_marking", **burst}
        for burst in find_bursts(marks, settings.QC_RAPID_MARK_COUNT, settings.QC_RAPID_MARK_SECONDS)
    ]
    late = _late_evidence(checklist)
    if late:
        alerts.append(late)
    items = list(checklist.items.prefetch_related("evidence"))
    return {
        "alerts": alerts,
        "first_marked_at": marks[0][0] if marks else None,
        "last_marked_at": marks[-1][0] if marks else None,
        "verified_items": sum(1 for item in items if item.verified_at),
        "sample_item_ids": _sample(items),
    }


def _late_evidence(checklist: Checklist) -> dict | None:
    """Many items got evidence in the last minute before submitting (SPEC-05 point 4)."""
    submitted = Event.objects.filter(checklist_id=checklist.id, action="submitted").last()
    if submitted is None:
        return None
    window_start = submitted.occurred_at - timedelta(seconds=settings.QC_LATE_EVIDENCE_SECONDS)
    uploads = Event.objects.filter(
        checklist_id=checklist.id,
        action="evidence_added",
        occurred_at__range=(window_start, submitted.occurred_at),
    )
    item_ids = sorted({event.data.get("item_id") for event in uploads})
    if len(item_ids) < settings.QC_LATE_EVIDENCE_COUNT:
        return None
    return {"kind": "late_evidence", "starts_at": window_start, "ends_at": submitted.occurred_at, "item_ids": item_ids}


def _sample(items) -> list[int]:
    """Random items with current evidence, not verified yet, to check in person (SPEC-05 point 5)."""
    candidates = [
        item.id
        for item in items
        if not item.verified_at and any(not evidence.is_withdrawn for evidence in item.evidence.all())
    ]
    return sorted(random.sample(candidates, min(settings.QC_SAMPLE_SIZE, len(candidates))))


@transaction.atomic
def verify_item(user, checklist_id: int, item_id: int):
    """The reviewer confirms in person that an item was really done (CA-04)."""
    ensure_reviewer(user)
    checklist = visible_checklist(user, checklist_id, for_update=True)
    if checklist.owner_id == user.id:
        raise ApiError(403, "SELF_REVIEW_FORBIDDEN", "Nobody can verify their own checklist (RQ-09).")
    if checklist.status != Checklist.Status.SUBMITTED:
        raise ApiError(409, "CHECKLIST_NOT_SUBMITTED", "Items are verified while the checklist is in review.")
    item = checklist.items.filter(pk=item_id).first()
    if item is None:
        raise ApiError(404, "ITEM_NOT_FOUND", "Item not found in this checklist.")
    item.verified_by = user
    item.verified_at = timezone.now()
    item.save()
    record_event(user, Event.Entity.CHECKLIST_ITEM, item.id, "verified", {}, checklist.id)
    return item
