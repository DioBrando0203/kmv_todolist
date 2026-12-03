from typing import Literal

from ninja import Field, Router, Schema

from . import template_management
from .schemas import TemplateItemOut, TemplateVersionOut

router = Router(tags=["template management"])


class ItemIn(Schema):
    text: str = Field(min_length=1, max_length=300)
    help_text: str = ""
    kind: Literal["check", "text", "number", "file", "link"] = "check"
    required: bool = True
    evidence_required: bool = False


class AddItemIn(ItemIn):
    section_title: str = Field(min_length=1, max_length=200)


@router.post("/{template_id}/draft", response=TemplateVersionOut)
def open_draft(request, template_id: int):
    return template_management.open_draft(request.user, template_id)


@router.get("/drafts/{version_id}", response=TemplateVersionOut)
def read_draft(request, version_id: int):
    return template_management.read_draft(request.user, version_id)


@router.post("/drafts/{version_id}/items", response={201: TemplateItemOut})
def add_item(request, version_id: int, payload: AddItemIn):
    return 201, template_management.add_item(request.user, version_id, payload.model_dump())


@router.patch("/drafts/{version_id}/items/{item_id}", response=TemplateItemOut)
def update_item(request, version_id: int, item_id: int, payload: ItemIn):
    return template_management.update_item(request.user, version_id, item_id, payload.model_dump())


@router.post("/drafts/{version_id}/publish", response=TemplateVersionOut)
def publish(request, version_id: int):
    return template_management.publish(request.user, version_id)
