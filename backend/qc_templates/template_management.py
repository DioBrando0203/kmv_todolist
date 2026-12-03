from django.db import transaction

from accounts.roles import is_reviewer
from common.errors import ApiError

from . import services
from .models import Template, TemplateItem, TemplateVersion


def _require_reviewer(user):
    if not is_reviewer(user):
        raise ApiError(403, "REVIEWER_ONLY", "Only QC reviewers can manage templates.")


def _required_text(text):
    if not text.strip():
        raise ApiError(400, "TEMPLATE_TEXT_REQUIRED", "Enter a non-empty name or task.")
    return text.strip()


def create_template(user, name, description):
    _require_reviewer(user)
    template, created = Template.objects.get_or_create(
        name=_required_text(name), defaults={"description": description.strip()},
    )
    if not created:
        raise ApiError(409, "TEMPLATE_EXISTS", "A template with this name already exists.")
    return template


@transaction.atomic
def open_draft(user, template_id):
    _require_reviewer(user)
    template = Template.objects.select_for_update().filter(pk=template_id, is_active=True).first()
    if template is None:
        raise ApiError(404, "TEMPLATE_NOT_FOUND", "Template not found.")
    return services.get_or_create_draft(template)


def read_draft(user, version_id, for_update=False):
    _require_reviewer(user)
    versions = TemplateVersion.objects.all()
    if for_update:
        versions = versions.select_for_update()
    version = versions.filter(pk=version_id, template__is_active=True).first()
    if version is None:
        raise ApiError(404, "TEMPLATE_NOT_FOUND", "Template version not found.")
    services.ensure_editable(version)
    return version


@transaction.atomic
def add_item(user, version_id, fields):
    version = read_draft(user, version_id, for_update=True)
    section_title = _required_text(fields.pop("section_title"))
    fields["text"] = _required_text(fields["text"])
    return services.add_item(version, section_title, **fields)


@transaction.atomic
def update_item(user, version_id, item_id, fields):
    version = read_draft(user, version_id, for_update=True)
    item = TemplateItem.objects.filter(section__version=version, pk=item_id).first()
    if item is None:
        raise ApiError(404, "ITEM_NOT_FOUND", "Task not found in this version.")
    fields["text"] = _required_text(fields["text"])
    return services.update_item(item, **fields)


@transaction.atomic
def publish(user, version_id):
    return services.publish(read_draft(user, version_id, for_update=True), user)
