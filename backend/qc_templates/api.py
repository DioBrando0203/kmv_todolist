from ninja import Field, Router, Schema

from common.errors import ApiError

from . import assignments, services, template_management
from jobs.services import get_job
from .schemas import TemplateOut, TemplateVersionOut

router = Router(tags=["templates"])


class TemplateIn(Schema):
    name: str = Field(min_length=1, max_length=120)
    description: str = ""


@router.post("", response={201: TemplateOut})
def create_template(request, payload: TemplateIn):
    return 201, template_management.create_template(request.user, payload.name, payload.description)


@router.get("", response=list[TemplateOut])
def list_templates(request):
    return services.active_templates()


class AssignedTemplateOut(Schema):
    template: TemplateOut | None


@router.get("/assignment-for-job", response=AssignedTemplateOut)
def assigned_template(request, sheet_id: str, row_id: str):
    job = get_job(request.user, sheet_id, row_id)
    return {"template": assignments.resolve(sheet_id, job.project)}


@router.get("/{template_id}/current", response=TemplateVersionOut)
def current_version(request, template_id: int):
    version = services.published_version(template_id)
    if version is None:
        raise ApiError(404, "TEMPLATE_NOT_FOUND", "This template has no published version.")
    return version
