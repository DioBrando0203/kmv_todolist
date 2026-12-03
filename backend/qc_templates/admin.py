from django.contrib import admin, messages

from common.errors import ApiError

from . import services
from .models import Template, TemplateItem, TemplateSection, TemplateVersion


def version_locked(obj) -> bool:
    if obj is None:
        return False
    version = obj if isinstance(obj, TemplateVersion) else obj.version
    return version.is_locked


class LockedByVersionMixin:
    """Published and retired versions are read-only in every admin screen (SPEC-02 point 5)."""

    def has_add_permission(self, request, obj=None):
        return not version_locked(obj) and super().has_add_permission(request, obj)

    def has_change_permission(self, request, obj=None):
        return not version_locked(obj) and super().has_change_permission(request, obj)

    def has_delete_permission(self, request, obj=None):
        return not version_locked(obj) and super().has_delete_permission(request, obj)


class TemplateSectionInline(LockedByVersionMixin, admin.TabularInline):
    model = TemplateSection
    extra = 1
    show_change_link = True


class TemplateItemInline(LockedByVersionMixin, admin.TabularInline):
    model = TemplateItem
    extra = 1
    fields = ["order", "text", "kind", "required", "evidence_required", "help_text", "config"]


@admin.register(Template)
class TemplateAdmin(admin.ModelAdmin):
    list_display = ["name", "is_active", "updated_at"]
    actions = ["create_draft"]

    @admin.action(description="Create draft from published version")
    def create_draft(self, request, queryset):
        for template in queryset:
            draft = services.get_or_create_draft(template)
            self.message_user(request, f"Draft ready: {draft}")


@admin.register(TemplateVersion)
class TemplateVersionAdmin(admin.ModelAdmin):
    list_display = ["template", "number", "status", "published_at", "published_by"]
    list_filter = ["status", "template"]
    fields = ["template", "number", "status", "published_at", "published_by", "notes"]
    readonly_fields = ["template", "number", "status", "published_at", "published_by"]
    inlines = [TemplateSectionInline]
    actions = ["publish_versions"]

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return not version_locked(obj) and super().has_change_permission(request, obj)

    def has_delete_permission(self, request, obj=None):
        return not version_locked(obj) and super().has_delete_permission(request, obj)

    def get_actions(self, request):
        actions = super().get_actions(request)
        actions.pop("delete_selected", None)
        return actions

    @admin.action(description="Publish version")
    def publish_versions(self, request, queryset):
        for version in queryset:
            try:
                services.publish(version, request.user)
                self.message_user(request, f"Published: {version}")
            except ApiError as error:
                self.message_user(request, f"{version}: {error.message}", messages.ERROR)


@admin.register(TemplateSection)
class TemplateSectionAdmin(LockedByVersionMixin, admin.ModelAdmin):
    list_display = ["title", "version", "order"]
    list_filter = ["version__template", "version__status"]
    inlines = [TemplateItemInline]

    def has_add_permission(self, request):
        return super(LockedByVersionMixin, self).has_add_permission(request)
