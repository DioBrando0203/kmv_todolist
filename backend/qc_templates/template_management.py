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
def update_template(user, template_id, name, description):
    _require_reviewer(user)
    template = Template.objects.select_for_update().filter(pk=template_id, is_active=True).first()
    if template is None:
        raise ApiError(404, "TEMPLATE_NOT_FOUND", "Template not found.")
    name = _required_text(name)
    if Template.objects.exclude(pk=template_id).filter(name=name).exists():
        raise ApiError(409, "TEMPLATE_EXISTS", "A template with this name already exists.")
    template.name, template.description = name, description.strip()
    template.save(update_fields=["name", "description", "updated_at"])
    return template


@transaction.atomic
def archive_template(user, template_id):
    _require_reviewer(user)
    template = Template.objects.select_for_update().filter(pk=template_id, is_active=True).first()
    if template is None:
        raise ApiError(404, "TEMPLATE_NOT_FOUND", "Template not found.")
    if template.assignments.exists():
        raise ApiError(409, "TEMPLATE_HAS_ASSIGNMENTS", "Remove its assignments first.")
    template.is_active = False
    template.save(update_fields=["is_active", "updated_at"])
    return template


@transaction.atomic
def delete_item(user, version_id, item_id):
    version = read_draft(user, version_id, for_update=True)
    item = TemplateItem.objects.filter(section__version=version, pk=item_id).first()
    if item is None:
        raise ApiError(404, "ITEM_NOT_FOUND", "Task not found in this version.")
    item.delete()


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
def reorder_items(user, version_id, item_ids):
    version = read_draft(user, version_id, for_update=True)
    items = list(TemplateItem.objects.filter(section__version=version).select_related('section'))
    by_id = {item.id: item for item in items}
    if len(item_ids) != len(by_id) or set(item_ids) != set(by_id):
        raise ApiError(400, 'INVALID_ITEM_ORDER', 'Provide each task exactly once.')
    if items:
        first_section = version.sections.order_by('order', 'id').first()
        for order, item_id in enumerate(item_ids, 1):
            item = by_id[item_id]
            item.section = first_section
            item.order = order
        TemplateItem.objects.bulk_update(items, ['section', 'order'])
    return version


@transaction.atomic
def publish(user, version_id):
    return services.publish(read_draft(user, version_id, for_update=True), user)
