from django.contrib import admin

from .assignees import confirm_link
from .models import AssigneeLink, Job, SourceSheet


@admin.register(SourceSheet)
class SourceSheetAdmin(admin.ModelAdmin):
    list_display = ["name", "sheet_id", "is_enabled", "updated_at"]
    list_filter = ["is_enabled"]


@admin.register(AssigneeLink)
class AssigneeLinkAdmin(admin.ModelAdmin):
    list_display = ["name", "sheet_id", "column_id", "user", "confirmed_by", "confirmed_at"]
    list_filter = [("user", admin.EmptyFieldListFilter), "sheet_id"]
    search_fields = ["name"]
    autocomplete_fields = ["user"]
    readonly_fields = ["confirmed_by", "confirmed_at"]

    def save_model(self, request, obj, form, change):
        confirm_link(obj, request.user)


@admin.register(Job)
class JobAdmin(admin.ModelAdmin):
    list_display = ["title", "project_reference", "source_sheet_id", "source_row_id", "created_at"]
    search_fields = ["title", "project_reference", "source_row_id"]

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False
