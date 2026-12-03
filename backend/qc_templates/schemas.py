from datetime import datetime

from ninja import Schema


class TemplateItemOut(Schema):
    id: int
    text: str
    help_text: str
    kind: str
    required: bool
    evidence_required: bool
    order: int
    config: dict


class TemplateSectionOut(Schema):
    id: int
    title: str
    order: int
    items: list[TemplateItemOut]


class TemplateVersionOut(Schema):
    id: int
    template_id: int
    number: int
    published_at: datetime | None
    sections: list[TemplateSectionOut]


class TemplateOut(Schema):
    id: int
    name: str
    description: str
    current_version: int | None

    @staticmethod
    def resolve_current_version(obj):
        return next((v.number for v in obj.versions.all() if v.status == "published"), None)
