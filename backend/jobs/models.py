from django.conf import settings
from django.db import models


class SourceSheet(models.Model):
    """A Smartsheet sheet enabled for the job view and the IDs of its columns (SPEC-06)."""

    sheet_id = models.CharField(max_length=32, unique=True)
    name = models.CharField(max_length=120)
    is_enabled = models.BooleanField(default=True)
    project_column_id = models.CharField(max_length=32)
    title_column_id = models.CharField(max_length=32)
    status_column_id = models.CharField(max_length=32, blank=True)
    date_column_id = models.CharField(max_length=32, blank=True)
    assignee_column_ids = models.JSONField(default=list, help_text='Example: ["1234567890123456"]')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name

    def column_ids(self) -> list[str]:
        fixed = [self.project_column_id, self.title_column_id, self.status_column_id, self.date_column_id]
        return [str(column_id) for column_id in [*fixed, *self.assignee_column_ids] if column_id]


class AssigneeLink(models.Model):
    """A name typed as text in a sheet, linked to a local account by a superuser (MD-20)."""

    name = models.CharField(max_length=200, help_text="Lowercase, single spaces.")
    sheet_id = models.CharField(max_length=32, blank=True, help_text="Blank: any sheet.")
    column_id = models.CharField(max_length=32, blank=True, help_text="Blank: any column.")
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.PROTECT, null=True, blank=True, related_name="assignee_links"
    )
    confirmed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.PROTECT, null=True, blank=True, related_name="+"
    )
    confirmed_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["name"]
        indexes = [models.Index(fields=["sheet_id", "name"], name="assignee_sheet_name_idx")]
        constraints = [
            models.UniqueConstraint(fields=["name", "sheet_id", "column_id"], name="unique_assignee_name_scope")
        ]

    def __str__(self):
        return f"{self.name} -> {self.user or 'pending'}"


class Job(models.Model):
    """Local link between a Smartsheet row and its QC checklist (MD-08)."""

    source_sheet_id = models.CharField(max_length=32)
    source_row_id = models.CharField(max_length=32)
    project_reference = models.CharField(max_length=120, blank=True)
    title = models.CharField(max_length=300, blank=True, help_text="Copy taken when the checklist started.")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["source_sheet_id", "source_row_id"], name="unique_job_source_row")
        ]

    def __str__(self):
        return self.title or f"{self.source_sheet_id}/{self.source_row_id}"
