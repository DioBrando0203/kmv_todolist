from django.http import FileResponse
from ninja import File, Form, Router, UploadedFile

from common.errors import ApiError

from . import services
from .schemas import AddItemIn, ChecklistOut, EvidenceOut, ItemOut, MarkIn, OrderIn, StartIn, WithdrawIn

router = Router(tags=["checklists"])


@router.post("", response={201: ChecklistOut})
def start_checklist(request, payload: StartIn):
    checklist = services.start_checklist(request.user, payload.sheet_id, payload.row_id, payload.template_id)
    return 201, services.load_checklist(checklist.id)


@router.get("/{checklist_id}", response=ChecklistOut)
def checklist_detail(request, checklist_id: int):
    return services.get_checklist(request.user, checklist_id)


@router.post("/{checklist_id}/items/reorder", response=ChecklistOut)
def reorder_items(request, checklist_id: int, payload: OrderIn):
    services.reorder_items(request.user, checklist_id, payload.item_ids)
    return services.load_checklist(checklist_id)


@router.patch("/{checklist_id}/items/{item_id}", response=ItemOut)
def mark_item(request, checklist_id: int, item_id: int, payload: MarkIn):
    return services.mark_item(
        request.user, checklist_id, item_id, payload.status, payload.value, payload.na_reason
    )


@router.post("/{checklist_id}/items", response={201: ItemOut})
def add_item(request, checklist_id: int, payload: AddItemIn):
    item = services.add_item(
        request.user, checklist_id, payload.section_title, payload.text, payload.required
    )
    return 201, item


@router.post("/{checklist_id}/items/{item_id}/evidence", response={201: EvidenceOut})
def add_evidence(
    request,
    checklist_id: int,
    item_id: int,
    kind: Form[str],
    url: Form[str] = "",
    note: Form[str] = "",
    file: File[UploadedFile] = None,
):
    evidence = services.add_evidence(request.user, checklist_id, item_id, kind, url, note, file)
    return 201, evidence


@router.post("/{checklist_id}/evidence/{evidence_id}/withdraw", response=EvidenceOut)
def withdraw_evidence(request, checklist_id: int, evidence_id: int, payload: WithdrawIn):
    return services.withdraw_evidence(request.user, checklist_id, evidence_id, payload.reason)


@router.get("/{checklist_id}/evidence/{evidence_id}/file")
def evidence_file(request, checklist_id: int, evidence_id: int):
    evidence = services.evidence_file(request.user, checklist_id, evidence_id)
    return FileResponse(evidence.file.open("rb"), as_attachment=True, filename=evidence.file.name.rsplit("/", 1)[-1])


@router.get("/{checklist_id}/evidence/{evidence_id}/preview")
def evidence_preview(request, checklist_id: int, evidence_id: int):
    evidence = services.evidence_file(request.user, checklist_id, evidence_id)
    content_type = services.image_content_type(evidence)
    if not content_type:
        raise ApiError(404, "EVIDENCE_NOT_FOUND", "Image not found.")
    response = FileResponse(evidence.file.open("rb"), content_type=content_type)
    response["X-Content-Type-Options"] = "nosniff"
    return response
