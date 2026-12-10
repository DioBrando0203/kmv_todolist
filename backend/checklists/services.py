from pathlib import Path

from django.conf import settings
from django.db import transaction
from django.utils import timezone

from accounts.roles import is_designer
from audit.models import Event
from audit.services import record_event
from common.errors import ApiError
from jobs.models import Job
from jobs.services import get_job
from qc_templates.models import TemplateVersion
from qc_templates.assignments import resolve as assigned_template

from .models import Checklist, ChecklistItem, Evidence, ItemProposal
from .permissions import commentable_checklist, own_checklist, visible_checklist

ITEM = Event.Entity.CHECKLIST_ITEM
EVIDENCE = Event.Entity.EVIDENCE
Status = ChecklistItem.Status


def load_checklist(checklist_id: int) -> Checklist:
    return (
        Checklist.objects.select_related("job", "template_version", "owner")
        .prefetch_related("items__evidence", "items__verified_by")
        .get(pk=checklist_id)
    )


def get_checklist(user, checklist_id: int) -> Checklist:
    visible_checklist(user, checklist_id)
    return load_checklist(checklist_id)


def progress(checklist: Checklist) -> int:
    """Resolved items (done + not applicable) over total, as a percentage (SPEC-03 point 8)."""
    items = list(checklist.items.all())
    if not items:
        return 0
    resolved = sum(1 for item in items if item.status != Status.PENDING)
    return round(100 * resolved / len(items))


def start_checklist(user, sheet_id: str, row_id: str, template_id: int | None = None) -> Checklist:
    """DA-03 (provisional): a designer assigned to the row in Smartsheet starts it."""
    job_row = get_job(user, sheet_id, row_id)
    if not is_designer(user) or user.id not in job_row.user_ids:
        raise ApiError(403, "NOT_ASSIGNED", "Only a designer assigned to this job can start it.")
    template = assigned_template(sheet_id, job_row.project)
    version = TemplateVersion.objects.filter(
        template=template, template__is_active=True, status=TemplateVersion.Status.PUBLISHED
    ).first() if template else None
    if version is None:
        raise ApiError(409, "NO_PUBLISHED_TEMPLATE", "This template has no published version.")
    with transaction.atomic():
        job, _ = Job.objects.get_or_create(
            source_sheet_id=sheet_id,
            source_row_id=row_id,
            defaults={"project_reference": job_row.project, "title": job_row.title},
        )
        Job.objects.select_for_update().get(pk=job.pk)
        if Checklist.objects.filter(job=job).exists():
            raise ApiError(409, "CHECKLIST_EXISTS", "This job already has a checklist.")
        checklist = Checklist.objects.create(job=job, template_version=version, owner=user)
        _copy_template(version, checklist)
        data = {"template_version": version.number}
        record_event(user, Event.Entity.CHECKLIST, checklist.id, "created", data, checklist.id)
    return checklist


def _copy_template(version: TemplateVersion, checklist: Checklist) -> None:
    """Snapshot: later template versions never change this checklist (ADR-09)."""
    ChecklistItem.objects.bulk_create(
        ChecklistItem(
            checklist=checklist,
            section_title=section.title,
            text=item.text,
            help_text=item.help_text,
            kind=item.kind,
            required=item.required,
            evidence_required=item.evidence_required,
            order=section.order * 1000 + item.order,
            config=item.config,
            source_item=item,
        )
        for section in version.sections.prefetch_related("items")
        for item in section.items.all()
    )


def _item(checklist: Checklist, item_id: int) -> ChecklistItem:
    item = checklist.items.filter(pk=item_id).first()
    if item is None:
        raise ApiError(404, "ITEM_NOT_FOUND", "Item not found in this checklist.")
    return item


@transaction.atomic
def mark_item(user, checklist_id: int, item_id: int, status: str, value=None, na_reason: str = ""):
    checklist = own_checklist(user, checklist_id)
    item = _item(checklist, item_id)
    na_reason = na_reason.strip()
    if status == Status.NOT_APPLICABLE and not na_reason:
        raise ApiError(400, "NA_REASON_REQUIRED", "Explain why this item does not apply.")
    before = item.status
    item.status = status
    item.value = value if status == Status.DONE else None
    item.na_reason = na_reason if status == Status.NOT_APPLICABLE else ""
    item.done_at = None if status == Status.PENDING else timezone.now()
    item.done_by = None if status == Status.PENDING else user
    item.save()
    record_event(user, ITEM, item.id, "item_marked", {"before": before, "after": status}, checklist.id)
    return item


@transaction.atomic
def add_item(user, checklist_id: int, section_title: str, text: str, required=False, propose=False):
    checklist = own_checklist(user, checklist_id)
    if not section_title.strip() or not text.strip():
        raise ApiError(400, "ITEM_TEXT_REQUIRED", "Enter a section and item text.")
    last = checklist.items.order_by("-order").first()
    item = ChecklistItem.objects.create(
        checklist=checklist,
        section_title=section_title.strip(),
        text=text.strip(),
        required=required,
        order=last.order + 1 if last else 1,
        origin=ChecklistItem.Origin.ADDED,
        added_by=user,
    )
    record_event(user, ITEM, item.id, "item_added", {"text": item.text}, checklist.id)
    if propose:
        template = checklist.template_version.template
        proposal = ItemProposal.objects.create(checklist_item=item, proposed_by=user, target_template=template)
        record_event(user, Event.Entity.PROPOSAL, proposal.id, "proposed", {"text": item.text}, checklist.id)
    return item


@transaction.atomic
def reorder_items(user, checklist_id: int, item_ids: list[int]):
    checklist = own_checklist(user, checklist_id)
    items = list(checklist.items.all())
    by_id = {item.id: item for item in items}
    if len(item_ids) != len(by_id) or set(item_ids) != set(by_id):
        raise ApiError(400, 'INVALID_ITEM_ORDER', 'Provide each task exactly once.')
    for order, item_id in enumerate(item_ids, 1):
        by_id[item_id].order = order
    ChecklistItem.objects.bulk_update(items, ['order'])
    record_event(user, Event.Entity.CHECKLIST, checklist.id, 'items_reordered', {'item_ids': item_ids}, checklist.id)


@transaction.atomic
def add_evidence(user, checklist_id: int, item_id: int, kind: str, url="", note="", file=None):
    checklist = commentable_checklist(user, checklist_id)
    item = _item(checklist, item_id)
    fields = _evidence_fields(kind, url.strip(), note.strip(), file)
    evidence = Evidence.objects.create(item=item, kind=kind, uploaded_by=user, **fields)
    data = {"item_id": item.id, "kind": kind}
    record_event(user, EVIDENCE, evidence.id, "evidence_added", data, checklist.id)
    return evidence


def _evidence_fields(kind: str, url: str, note: str, file) -> dict:
    if kind == Evidence.Kind.FILE:
        if file is None:
            raise ApiError(400, "EVIDENCE_FILE_REQUIRED", "Attach a file.")
        if file.size > settings.EVIDENCE_MAX_BYTES:
            details = {"max_bytes": settings.EVIDENCE_MAX_BYTES}
            raise ApiError(400, "EVIDENCE_FILE_TOO_LARGE", "The file is too large.", details)
        return {"file": file, "note": note}
    if kind == Evidence.Kind.LINK:
        if not url.startswith(("https://", "http://")):
            raise ApiError(400, "EVIDENCE_URL_REQUIRED", "Write a link that starts with https://")
        return {"url": url, "note": note}
    if kind == Evidence.Kind.NOTE and note:
        return {"note": note}
    raise ApiError(400, "EVIDENCE_INVALID", "Choose file, link or note and fill it in.")


@transaction.atomic
def withdraw_evidence(user, checklist_id: int, evidence_id: int, reason: str) -> Evidence:
    checklist = own_checklist(user, checklist_id)
    evidence = Evidence.objects.select_related("item").filter(
        pk=evidence_id, item__checklist=checklist, is_withdrawn=False
    ).first()
    if evidence is None:
        raise ApiError(404, "EVIDENCE_NOT_FOUND", "Evidence not found.")
    if not reason.strip():
        raise ApiError(400, "WITHDRAW_REASON_REQUIRED", "Explain why you withdraw this evidence.")
    item = evidence.item
    if (
        item.status == Status.DONE
        and item.evidence_required
        and not item.evidence.filter(is_withdrawn=False).exclude(pk=evidence.pk).exists()
    ):
        raise ApiError(400, "EVIDENCE_REQUIRED", "A completed item requires evidence.")
    evidence.is_withdrawn = True
    evidence.withdrawn_reason = reason.strip()
    evidence.withdrawn_at = timezone.now()
    evidence.save()
    data = {"item_id": evidence.item_id, "reason": evidence.withdrawn_reason}
    record_event(user, EVIDENCE, evidence.id, "evidence_withdrawn", data, checklist.id)
    return evidence


def evidence_file(user, checklist_id: int, evidence_id: int) -> Evidence:
    checklist = visible_checklist(user, checklist_id)
    evidence = Evidence.objects.filter(pk=evidence_id, item__checklist=checklist).exclude(file="").first()
    if evidence is None:
        raise ApiError(404, "EVIDENCE_NOT_FOUND", "Evidence file not found.")
    return evidence


IMAGE_CONTENT_TYPES = {
    ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png",
    ".gif": "image/gif", ".webp": "image/webp", ".bmp": "image/bmp", ".avif": "image/avif",
}


def image_content_type(evidence: Evidence) -> str | None:
    if not evidence.file or evidence.is_withdrawn:
        return None
    return IMAGE_CONTENT_TYPES.get(Path(evidence.file.name).suffix.lower())
