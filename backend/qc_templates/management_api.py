from typing import Literal

from ninja import Field, Router, Schema

from . import assignments, template_management
from .schemas import TemplateItemOut, TemplateOut, TemplateVersionOut
from .api import TemplateIn

router = Router(tags=["template management"])


class AssignmentIn(Schema):
    template_id: int
    sheet_id: str = Field(default="", max_length=32)
    project_reference: str = Field(default="", max_length=120)


class AssignmentOut(Schema):
    id: int
    template_id: int
    template_name: str
    sheet_id: str
    project_reference: str

    @staticmethod
    def resolve_template_name(obj):
        return obj.template.name


class SheetOut(Schema):
    sheet_id: str
    name: str


@router.get("/assignments", response=list[AssignmentOut])
def list_assignments(request):
    return assignments.list_assignments(request.user)


@router.get("/assignment-sheets", response=list[SheetOut])
def assignment_sheets(request):
    return assignments.available_sheets(request.user)


@router.post("/assignments", response=AssignmentOut)
def assign_template(request, payload: AssignmentIn):
    return assignments.assign(request.user, payload.template_id, payload.sheet_id, payload.project_reference)


@router.post("/assignments/{assignment_id}/remove", response={204: None})
def remove_assignment(request, assignment_id: int):
    assignments.remove(request.user, assignment_id)
    return 204, None


class ItemIn(Schema):
    text: str = Field(min_length=1, max_length=300)
    help_text: str = ""
    kind: Literal["check", "text", "number", "file", "link"] = "check"
    required: bool = True
    evidence_required: bool = False


class OrderIn(Schema):
    item_ids: list[int]


class AddItemIn(ItemIn):
    section_title: str = Field(min_length=1, max_length=200)


@router.patch("/{template_id}", response=TemplateOut)
def update_template(request, template_id: int, payload: TemplateIn):
    return template_management.update_template(request.user, template_id, payload.name, payload.description)


@router.post("/{template_id}/archive", response=TemplateOut)
def archive_template(request, template_id: int):
    return template_management.archive_template(request.user, template_id)


@router.post("/{template_id}/draft", response=TemplateVersionOut)
def open_draft(request, template_id: int):
    return template_management.open_draft(request.user, template_id)


@router.get("/drafts/{version_id}", response=TemplateVersionOut)
def read_draft(request, version_id: int):
    return template_management.read_draft(request.user, version_id)


@router.post("/drafts/{version_id}/items", response={201: TemplateItemOut})
def add_item(request, version_id: int, payload: AddItemIn):
    return 201, template_management.add_item(request.user, version_id, payload.model_dump())


@router.post("/drafts/{version_id}/items/reorder", response=TemplateVersionOut)
def reorder_items(request, version_id: int, payload: OrderIn):
    return template_management.reorder_items(request.user, version_id, payload.item_ids)


@router.patch("/drafts/{version_id}/items/{item_id}", response=TemplateItemOut)
def update_item(request, version_id: int, item_id: int, payload: ItemIn):
    return template_management.update_item(request.user, version_id, item_id, payload.model_dump(exclude_unset=True))


@router.post("/drafts/{version_id}/items/{item_id}/remove", response={204: None})
def delete_item(request, version_id: int, item_id: int):
    template_management.delete_item(request.user, version_id, item_id)
    return 204, None


@router.post("/drafts/{version_id}/publish", response=TemplateVersionOut)
def publish(request, version_id: int):
    return template_management.publish(request.user, version_id)
