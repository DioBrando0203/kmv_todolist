from django.db import transaction
from django.utils import timezone

from audit.models import Event
from audit.services import record_event
from common.errors import ApiError

from .models import Template, TemplateItem, TemplateSection, TemplateVersion

Status = TemplateVersion.Status


def ensure_editable(version: TemplateVersion) -> None:
    if version.is_locked:
        raise ApiError(
            409,
            "TEMPLATE_VERSION_LOCKED",
            "Published or retired versions cannot be edited. Create a draft.",
            {"version_id": version.id, "status": version.status},
        )


def active_templates():
    return Template.objects.filter(is_active=True).prefetch_related("versions").order_by("name")


def published_version(template_id: int) -> TemplateVersion | None:
    return (
        TemplateVersion.objects.filter(
            template_id=template_id, template__is_active=True, status=Status.PUBLISHED
        )
        .prefetch_related("sections__items")
        .first()
    )


@transaction.atomic
def get_or_create_draft(template: Template) -> TemplateVersion:
    """The template's draft. A new draft starts as a copy of the published version."""
    draft = template.versions.filter(status=Status.DRAFT).first()
    if draft:
        return draft
    last = template.versions.order_by("-number").first()
    draft = TemplateVersion.objects.create(template=template, number=last.number + 1 if last else 1)
    current = published_version(template.id)
    if current:
        _copy_sections(current, draft)
    return draft


def _copy_sections(source: TemplateVersion, target: TemplateVersion) -> None:
    for section in source.sections.all():
        copy = TemplateSection.objects.create(version=target, title=section.title, order=section.order)
        TemplateItem.objects.bulk_create(
            TemplateItem(
                section=copy,
                text=item.text,
                help_text=item.help_text,
                kind=item.kind,
                required=item.required,
                evidence_required=item.evidence_required,
                order=item.order,
                config=item.config,
            )
            for item in section.items.all()
        )


def add_item(version: TemplateVersion, section_title: str, text: str, **fields) -> TemplateItem:
    ensure_editable(version)
    section, _ = TemplateSection.objects.get_or_create(
        version=version, title=section_title, defaults={"order": version.sections.count() + 1}
    )
    return TemplateItem.objects.create(
        section=section, text=text, order=section.items.count() + 1, **fields
    )


def update_item(item: TemplateItem, **changes) -> TemplateItem:
    ensure_editable(item.section.version)
    for name, value in changes.items():
        setattr(item, name, value)
    item.save()
    return item


@transaction.atomic
def publish(version: TemplateVersion, user) -> TemplateVersion:
    version = TemplateVersion.objects.select_for_update().get(pk=version.pk)
    ensure_editable(version)
    if not TemplateItem.objects.filter(section__version=version).exists():
        raise ApiError(409, "TEMPLATE_VERSION_EMPTY", "A version needs at least one item.")
    TemplateVersion.objects.filter(template=version.template, status=Status.PUBLISHED).update(
        status=Status.RETIRED
    )
    version.status = Status.PUBLISHED
    version.published_at = timezone.now()
    version.published_by = user
    version.save()
    record_event(user, Event.Entity.TEMPLATE_VERSION, version.id, "published", {"number": version.number})
    return version
