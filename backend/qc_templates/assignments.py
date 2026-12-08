from django.db import transaction
from audit.models import Event
from audit.services import record_event

from common.errors import ApiError
from jobs.models import SourceSheet
from .models import Template, TemplateAssignment, TemplateVersion
from .template_management import _require_reviewer


def resolve(sheet_id: str, project_reference: str):
    scopes = [(sheet_id, project_reference.strip().casefold()), (sheet_id, ""), ("", "")]
    for sheet, project in scopes:
        assignment = TemplateAssignment.objects.filter(
            sheet_id=sheet, project_reference=project,
            template__is_active=True, template__versions__status=TemplateVersion.Status.PUBLISHED,
        ).select_related("template").first()
        if assignment:
            return assignment.template
    return None


def list_assignments(user):
    _require_reviewer(user)
    return TemplateAssignment.objects.select_related("template").order_by("sheet_id", "project_reference")


def available_sheets(user):
    _require_reviewer(user)
    return SourceSheet.objects.filter(is_enabled=True).order_by("name")


@transaction.atomic
def assign(user, template_id: int, sheet_id: str, project_reference: str):
    _require_reviewer(user)
    sheet_id, project_reference = sheet_id.strip(), project_reference.strip().casefold()
    if project_reference and not sheet_id:
        raise ApiError(400, "INVALID_TEMPLATE_SCOPE", "A tracking needs a sheet.")
    if sheet_id and not SourceSheet.objects.filter(sheet_id=sheet_id, is_enabled=True).exists():
        raise ApiError(404, "SHEET_NOT_FOUND", "Sheet not found or disabled.")
    template = Template.objects.select_for_update(of=('self',)).filter(pk=template_id, is_active=True, versions__status="published").first()
    if template is None:
        raise ApiError(409, "NO_PUBLISHED_TEMPLATE", "Publish the template before assigning it.")
    assignment, _ = TemplateAssignment.objects.update_or_create(
        sheet_id=sheet_id, project_reference=project_reference, defaults={"template": template},
    )
    record_event(user, Event.Entity.TEMPLATE_VERSION, template.versions.get(status="published").id,
                 "assignment_set", {"sheet_id": sheet_id, "project_reference": project_reference})
    return assignment


@transaction.atomic
def remove(user, assignment_id):
    _require_reviewer(user)
    assignment = TemplateAssignment.objects.select_for_update().filter(pk=assignment_id).first()
    if assignment is None:
        raise ApiError(404, "NOT_FOUND", "Assignment not found.")
    version = assignment.template.versions.order_by("-number").first()
    if version:
        record_event(user, Event.Entity.TEMPLATE_VERSION, version.id, "assignment_removed",
                     {"sheet_id": assignment.sheet_id, "project_reference": assignment.project_reference})
    assignment.delete()
