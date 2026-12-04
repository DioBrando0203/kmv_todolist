from django.conf import settings
from django.db import models

from qc_templates.models import TemplateItem

USER = settings.AUTH_USER_MODEL


class Checklist(models.Model):
    """QC checklist of one job, copied from a published template version (MD-09, ADR-09)."""

    class Status(models.TextChoices):
        IN_PROGRESS = "in_progress"
        SUBMITTED = "submitted"
        RETURNED = "returned"
        APPROVED = "approved"

    EDITABLE = (Status.IN_PROGRESS, Status.RETURNED)

    job = models.OneToOneField("jobs.Job", on_delete=models.PROTECT, related_name="checklist")
    template_version = models.ForeignKey(
        "qc_templates.TemplateVersion", on_delete=models.PROTECT, related_name="checklists"
    )
    owner = models.ForeignKey(USER, on_delete=models.PROTECT, related_name="checklists")
    status = models.CharField(max_length=16, choices=Status.choices, default=Status.IN_PROGRESS)
    submitted_at = models.DateTimeField(null=True, blank=True)
    reviewed_at = models.DateTimeField(null=True, blank=True)
    reviewer = models.ForeignKey(
        USER, on_delete=models.PROTECT, null=True, blank=True, related_name="reviewed_checklists"
    )
    review_round = models.PositiveIntegerField(default=1)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        indexes = [models.Index(fields=["status", "submitted_at", "id"], name="checklist_inbox_idx")]

    def __str__(self):
        return f"{self.job} ({self.status})"

    @property
    def is_editable(self) -> bool:
        return self.status in self.EDITABLE


class ChecklistItem(models.Model):
    """One check: a copy of a template item or one added by the designer (MD-11)."""

    class Origin(models.TextChoices):
        TEMPLATE = "template"
        ADDED = "added"

    class Status(models.TextChoices):
        PENDING = "pending"
        DONE = "done"
        NOT_APPLICABLE = "not_applicable"

    checklist = models.ForeignKey(Checklist, on_delete=models.CASCADE, related_name="items")
    section_title = models.CharField(max_length=200)
    text = models.CharField(max_length=300)
    help_text = models.TextField(blank=True)
    kind = models.CharField(max_length=16, choices=TemplateItem.Kind.choices, default=TemplateItem.Kind.CHECK)
    required = models.BooleanField(default=True)
    evidence_required = models.BooleanField(default=False)
    order = models.PositiveIntegerField(default=0)
    config = models.JSONField(default=dict, blank=True)
    origin = models.CharField(max_length=16, choices=Origin.choices, default=Origin.TEMPLATE)
    source_item = models.ForeignKey(
        TemplateItem, on_delete=models.PROTECT, null=True, blank=True, related_name="+"
    )
    added_by = models.ForeignKey(USER, on_delete=models.PROTECT, null=True, blank=True, related_name="+")
    status = models.CharField(max_length=16, choices=Status.choices, default=Status.PENDING)
    value = models.JSONField(null=True, blank=True)
    na_reason = models.TextField(blank=True)
    done_at = models.DateTimeField(null=True, blank=True)
    done_by = models.ForeignKey(USER, on_delete=models.PROTECT, null=True, blank=True, related_name="+")
    verified_by = models.ForeignKey(USER, on_delete=models.PROTECT, null=True, blank=True, related_name="+")
    verified_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["order", "id"]

    def __str__(self):
        return self.text


class Evidence(models.Model):
    """Proof attached to an item. Never deleted: withdrawn with a reason (MD-12)."""

    class Kind(models.TextChoices):
        FILE = "file"
        LINK = "link"
        NOTE = "note"

    item = models.ForeignKey(ChecklistItem, on_delete=models.CASCADE, related_name="evidence")
    kind = models.CharField(max_length=8, choices=Kind.choices)
    file = models.FileField(upload_to="evidence/%Y/%m/", blank=True)
    url = models.URLField(max_length=500, blank=True)
    note = models.TextField(blank=True)
    uploaded_by = models.ForeignKey(USER, on_delete=models.PROTECT, related_name="+")
    uploaded_at = models.DateTimeField(auto_now_add=True)
    is_withdrawn = models.BooleanField(default=False)
    withdrawn_reason = models.TextField(blank=True)
    withdrawn_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["uploaded_at", "id"]

    def __str__(self):
        return f"{self.kind} evidence for item {self.item_id}"


class Review(models.Model):
    """The reviewer's decision for one round (MD-13)."""

    class Decision(models.TextChoices):
        APPROVED = "approved"
        RETURNED = "returned"

    checklist = models.ForeignKey(Checklist, on_delete=models.PROTECT, related_name="reviews")
    reviewer = models.ForeignKey(USER, on_delete=models.PROTECT, related_name="+")
    round = models.PositiveIntegerField()
    decision = models.CharField(max_length=16, choices=Decision.choices)
    comments = models.TextField(blank=True)
    decided_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["round"]
        constraints = [models.UniqueConstraint(fields=["checklist", "round"], name="one_review_per_round")]

    def __str__(self):
        return f"Round {self.round}: {self.decision}"


class ItemProposal(models.Model):
    """An added item the designer suggests for the general template (MD-14)."""

    class Status(models.TextChoices):
        PENDING = "pending"
        ACCEPTED = "accepted"
        REJECTED = "rejected"

    checklist_item = models.OneToOneField(ChecklistItem, on_delete=models.PROTECT, related_name="proposal")
    proposed_by = models.ForeignKey(USER, on_delete=models.PROTECT, related_name="+")
    status = models.CharField(max_length=16, choices=Status.choices, default=Status.PENDING)
    target_template = models.ForeignKey(
        "qc_templates.Template", on_delete=models.PROTECT, related_name="proposals"
    )
    decided_by = models.ForeignKey(USER, on_delete=models.PROTECT, null=True, blank=True, related_name="+")
    decided_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Proposal {self.id} ({self.status})"
