from datetime import datetime
from pathlib import Path
from typing import Any, Literal

from django.utils import timezone
from ninja import Field, Schema

from .services import image_content_type, progress


def display_name(user) -> str | None:
    """The name the screens show: full name, or the username if it has none."""
    return (user.get_full_name() or user.username) if user else None


class StartIn(Schema):
    sheet_id: str
    row_id: str
    template_id: int | None = None


class MarkIn(Schema):
    status: Literal["pending", "done", "not_applicable"]
    value: Any = None
    na_reason: str = ""


class AddItemIn(Schema):
    section_title: str = Field(min_length=1, max_length=200)
    text: str = Field(min_length=1, max_length=300)
    required: bool = False
    propose: bool = False


class OrderIn(Schema):
    item_ids: list[int]


class WithdrawIn(Schema):
    reason: str


class EvidenceOut(Schema):
    id: int
    kind: str
    url: str
    note: str
    has_file: bool
    file_name: str
    is_image: bool
    uploaded_by_id: int
    uploaded_at: datetime
    is_withdrawn: bool
    withdrawn_reason: str

    @staticmethod
    def resolve_file_name(obj):
        return Path(obj.file.name).name if obj.file else ""

    @staticmethod
    def resolve_is_image(obj):
        return bool(image_content_type(obj))

    @staticmethod
    def resolve_has_file(obj):
        return bool(obj.file)


class ItemOut(Schema):
    id: int
    section_title: str
    text: str
    help_text: str
    kind: str
    required: bool
    evidence_required: bool
    order: int
    config: dict
    origin: str
    added_by_id: int | None
    status: str
    value: Any = None
    na_reason: str
    done_at: datetime | None
    done_by_id: int | None
    verified_by_id: int | None
    verified_by_name: str | None
    verified_at: datetime | None
    evidence: list[EvidenceOut]

    @staticmethod
    def resolve_verified_by_name(obj):
        return display_name(obj.verified_by)


class ChecklistOut(Schema):
    id: int
    status: str
    review_round: int
    owner_id: int
    owner_name: str
    reviewer_id: int | None
    submitted_at: datetime | None
    reviewed_at: datetime | None
    template_version: int
    sheet_id: str
    row_id: str
    title: str
    progress: int
    general_comment: str
    items: list[ItemOut]

    @staticmethod
    def resolve_general_comment(obj):
        review = obj.reviews.exclude(comments='').order_by('-round').first()
        return review.comments if review else ''

    @staticmethod
    def resolve_owner_name(obj):
        return display_name(obj.owner)

    @staticmethod
    def resolve_template_version(obj):
        return obj.template_version.number

    @staticmethod
    def resolve_sheet_id(obj):
        return obj.job.source_sheet_id

    @staticmethod
    def resolve_row_id(obj):
        return obj.job.source_row_id

    @staticmethod
    def resolve_title(obj):
        return obj.job.title

    @staticmethod
    def resolve_progress(obj):
        return progress(obj)


class ReviewIn(Schema):
    decision: Literal["approved", "returned"]
    comments: str = ""


class ReviewOut(Schema):
    id: int
    round: int
    decision: str
    comments: str
    reviewer_id: int
    decided_at: datetime


class InboxItemOut(Schema):
    id: int
    title: str
    project: str
    owner: str
    submitted_at: datetime | None
    review_round: int

    @staticmethod
    def resolve_title(obj):
        return obj.job.title

    @staticmethod
    def resolve_project(obj):
        return obj.job.project_reference

    @staticmethod
    def resolve_owner(obj):
        return obj.owner.get_full_name() or obj.owner.username


class ProposalOut(Schema):
    id: int
    status: str
    text: str
    section_title: str
    proposed_by: str
    checklist_id: int
    target_template_id: int
    created_at: datetime

    @staticmethod
    def resolve_text(obj):
        return obj.checklist_item.text

    @staticmethod
    def resolve_section_title(obj):
        return obj.checklist_item.section_title

    @staticmethod
    def resolve_proposed_by(obj):
        return obj.proposed_by.username

    @staticmethod
    def resolve_checklist_id(obj):
        return obj.checklist_item.checklist_id


class EventOut(Schema):
    id: int
    occurred_at: datetime
    actor: str
    entity: str
    entity_id: int
    action: str
    data: dict

    @staticmethod
    def resolve_occurred_at(obj):
        return timezone.localtime(obj.occurred_at)

    @staticmethod
    def resolve_actor(obj):
        return obj.actor.username


class AlertOut(Schema):
    kind: str
    starts_at: datetime
    ends_at: datetime
    item_ids: list[int]


class SignalsOut(Schema):
    alerts: list[AlertOut]
    first_marked_at: datetime | None
    last_marked_at: datetime | None
    verified_items: int
    sample_item_ids: list[int]
