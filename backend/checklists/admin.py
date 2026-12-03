from django.contrib import admin

from .models import Checklist, ChecklistItem, Evidence, ItemProposal, Review


class ReadOnlyAdminMixin:
    """QC records change only through the API rules, also for superusers (MD-18, ADR-10)."""

    def has_add_permission(self, request, obj=None):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False


class ChecklistItemInline(ReadOnlyAdminMixin, admin.TabularInline):
    model = ChecklistItem
    fields = ["order", "section_title", "text", "status", "done_by", "done_at", "verified_by"]


@admin.register(Checklist)
class ChecklistAdmin(ReadOnlyAdminMixin, admin.ModelAdmin):
    list_display = ["job", "owner", "status", "review_round", "submitted_at", "reviewer"]
    list_filter = ["status"]
    inlines = [ChecklistItemInline]


@admin.register(Evidence)
class EvidenceAdmin(ReadOnlyAdminMixin, admin.ModelAdmin):
    list_display = ["item", "kind", "uploaded_by", "uploaded_at", "is_withdrawn"]


@admin.register(Review)
class ReviewAdmin(ReadOnlyAdminMixin, admin.ModelAdmin):
    list_display = ["checklist", "round", "decision", "reviewer", "decided_at"]


@admin.register(ItemProposal)
class ItemProposalAdmin(ReadOnlyAdminMixin, admin.ModelAdmin):
    list_display = ["checklist_item", "proposed_by", "status", "decided_by", "decided_at"]
