from ninja import Router

from common.errors import ApiError

from . import services
from .schemas import TemplateOut, TemplateVersionOut

router = Router(tags=["templates"])


@router.get("", response=list[TemplateOut])
def list_templates(request):
    return services.active_templates()


@router.get("/{template_id}/current", response=TemplateVersionOut)
def current_version(request, template_id: int):
    version = services.published_version(template_id)
    if version is None:
        raise ApiError(404, "TEMPLATE_NOT_FOUND", "This template has no published version.")
    return version
