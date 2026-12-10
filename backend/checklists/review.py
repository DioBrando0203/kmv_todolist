from django.db import transaction
from django.utils import timezone

from audit.models import Event
from audit.services import record_event
from common.errors import ApiError
from qc_templates import services as template_services
from jobs.status_sync import DESIGN, NEEDS_QC, sync_status

from .models import Checklist, ChecklistItem, ItemProposal, Review
from .permissions import ensure_reviewer, own_checklist

Status = ChecklistItem.Status


def missing_for_submit(checklist: Checklist) -> list[dict]:
    """Items that block the submission (MD-16). Nothing is mandatory: the reviewer judges (PEN-18)."""
    missing = []
    for item in checklist.items.all():
        if item.status == Status.NOT_APPLICABLE and not item.na_reason:
            missing.append({"item_id": item.id, "text": item.text, "reason": "na_reason_missing"})
    return missing


@transaction.atomic
def submit(user, checklist_id: int) -> Checklist:
    checklist = own_checklist(user, checklist_id)
    missing = missing_for_submit(checklist)
    if missing:
        raise ApiError(400, "CHECKLIST_NOT_SUBMITTABLE", "Some items are not ready.", {"items": missing})
    sync_status(checklist.job, DESIGN, NEEDS_QC)
    checklist.status = Checklist.Status.SUBMITTED
    checklist.submitted_at = timezone.now()
    checklist.save()
    data = {"round": checklist.review_round}
    record_event(user, Event.Entity.CHECKLIST, checklist.id, "submitted", data, checklist.id)
    return checklist


def inbox(user):
    """Submitted checklists, oldest first, without the reviewer's own (SPEC-04 point 2)."""
    ensure_reviewer(user)
    return (
        Checklist.objects.filter(status=Checklist.Status.SUBMITTED)
        .exclude(owner=user)
        .select_related("job", "owner")
        .order_by("submitted_at", "id")
    )


def in_progress(user):
    """Active designer checklists, separate from the submitted review inbox."""
    ensure_reviewer(user)
    return (
        Checklist.objects.filter(status__in=Checklist.EDITABLE)
        .exclude(owner=user)
        .select_related("job", "owner")
        .order_by("created_at", "id")
    )


def _checklist_for_review(user, checklist_id: int) -> Checklist:
    ensure_reviewer(user)
    checklist = Checklist.objects.select_for_update().filter(pk=checklist_id).first()
    if checklist is None:
        raise ApiError(404, "CHECKLIST_NOT_FOUND", "Checklist not found.")
    if checklist.owner_id == user.id:
        raise ApiError(403, "SELF_REVIEW_FORBIDDEN", "Nobody can review their own checklist (RQ-09).")
    if checklist.status != Checklist.Status.SUBMITTED:
        raise ApiError(409, "CHECKLIST_NOT_SUBMITTED", "Only submitted checklists can be reviewed.")
    return checklist


@transaction.atomic
def decide(user, checklist_id: int, decision: str, comments: str = "") -> Review:
    checklist = _checklist_for_review(user, checklist_id)
    comments = comments.strip()
    if decision == Review.Decision.RETURNED and not comments:
        raise ApiError(400, "REVIEW_COMMENTS_REQUIRED", "Write what the designer must fix.")
    if decision == Review.Decision.RETURNED:
        sync_status(checklist.job, NEEDS_QC, DESIGN)
    review = Review.objects.create(
        checklist=checklist, reviewer=user, round=checklist.review_round, decision=decision, comments=comments
    )
    checklist.reviewer = user
    checklist.reviewed_at = review.decided_at
    if decision == Review.Decision.APPROVED:
        checklist.status = Checklist.Status.APPROVED
    else:
        checklist.status = Checklist.Status.RETURNED
        checklist.review_round += 1
    checklist.save()
    data = {"round": review.round, "comments": comments}
    record_event(user, Event.Entity.REVIEW, review.id, decision, data, checklist.id)
    return review


def pending_proposals(user):
    ensure_reviewer(user)
    return (
        ItemProposal.objects.filter(status=ItemProposal.Status.PENDING)
        .select_related("checklist_item", "proposed_by")
        .order_by("created_at")
    )


@transaction.atomic
def decide_proposal(user, proposal_id: int, accept: bool) -> ItemProposal:
    """Accepting copies the item into the template's draft; publishing stays manual (SPEC-02)."""
    ensure_reviewer(user)
    proposal = (
        ItemProposal.objects.select_for_update(of=("self",))
        .select_related("checklist_item", "target_template")
        .filter(pk=proposal_id, status=ItemProposal.Status.PENDING)
        .first()
    )
    if proposal is None:
        raise ApiError(404, "PROPOSAL_NOT_FOUND", "Proposal not found or already decided.")
    item = proposal.checklist_item
    if accept:
        draft = template_services.get_or_create_draft(proposal.target_template)
        template_services.add_item(
            draft,
            item.section_title,
            item.text,
            required=item.required,
            evidence_required=item.evidence_required,
            help_text=item.help_text,
        )
    proposal.status = ItemProposal.Status.ACCEPTED if accept else ItemProposal.Status.REJECTED
    proposal.decided_by = user
    proposal.decided_at = timezone.now()
    proposal.save()
    data = {"text": item.text}
    record_event(user, Event.Entity.PROPOSAL, proposal.id, proposal.status, data, item.checklist_id)
    return proposal
