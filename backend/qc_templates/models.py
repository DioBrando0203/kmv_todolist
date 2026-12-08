from django.conf import settings
from django.db import models
from django.db.models import Q


class Template(models.Model):
    """A general QC checklist. Its content lives in numbered versions (MD-04)."""

    name = models.CharField(max_length=120, unique=True)
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name


class TemplateVersion(models.Model):
    """Only drafts change. Published and retired versions are frozen (MD-05, ADR-09)."""

    class Status(models.TextChoices):
        DRAFT = "draft"
        PUBLISHED = "published"
        RETIRED = "retired"

    template = models.ForeignKey(Template, on_delete=models.PROTECT, related_name="versions")
    number = models.PositiveIntegerField()
    status = models.CharField(max_length=16, choices=Status.choices, default=Status.DRAFT)
    published_at = models.DateTimeField(null=True, blank=True)
    published_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.PROTECT, null=True, blank=True, related_name="+"
    )
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["template", "-number"]
        constraints = [
            models.UniqueConstraint(fields=["template", "number"], name="unique_template_version_number"),
            models.UniqueConstraint(
                fields=["template"],
                condition=Q(status="published"),
                name="one_published_version_per_template",
            ),
        ]

    def __str__(self):
        return f"{self.template} v{self.number} ({self.status})"

    @property
    def is_locked(self) -> bool:
        return self.status != self.Status.DRAFT


class TemplateSection(models.Model):
    version = models.ForeignKey(TemplateVersion, on_delete=models.CASCADE, related_name="sections")
    title = models.CharField(max_length=200)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order", "id"]

    def __str__(self):
        return f"{self.version} · {self.title}"


class TemplateItem(models.Model):
    """One check. `kind` and `config` let new item types appear without new tables (MD-07)."""

    class Kind(models.TextChoices):
        CHECK = "check"
        TEXT = "text"
        NUMBER = "number"
        FILE = "file"
        LINK = "link"

    section = models.ForeignKey(TemplateSection, on_delete=models.CASCADE, related_name="items")
    text = models.CharField(max_length=300)
    help_text = models.TextField(blank=True)
    kind = models.CharField(max_length=16, choices=Kind.choices, default=Kind.CHECK)
    required = models.BooleanField(default=True)
    evidence_required = models.BooleanField(default=False)
    order = models.PositiveIntegerField(default=0)
    config = models.JSONField(default=dict, blank=True)

    class Meta:
        ordering = ["order", "id"]

    def __str__(self):
        return self.text


class TemplateAssignment(models.Model):
    """Reviewer-selected template for all jobs, a sheet, or a tracking in a sheet."""

    sheet_id = models.CharField(max_length=32, blank=True, default="")
    project_reference = models.CharField(max_length=120, blank=True, default="")
    template = models.ForeignKey(Template, on_delete=models.PROTECT, related_name="assignments")

    class Meta:
        constraints = [models.UniqueConstraint(fields=["sheet_id", "project_reference"], name="unique_template_scope")]
