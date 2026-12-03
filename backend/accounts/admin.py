from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import SmartsheetAssigneeAlias, User

admin.site.register(User, UserAdmin)


@admin.register(SmartsheetAssigneeAlias)
class SmartsheetAssigneeAliasAdmin(admin.ModelAdmin):
    list_display = ("source_name", "user", "sheet_id", "column_id")
    search_fields = ("source_name", "user__username", "sheet_id", "column_id")

    def has_view_permission(self, request, obj=None):
        return request.user.is_superuser

    has_add_permission = has_view_permission
    has_change_permission = has_view_permission
    has_delete_permission = has_view_permission
    has_module_permission = has_view_permission
