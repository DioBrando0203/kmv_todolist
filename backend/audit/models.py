from django.conf import settings
from django.db import models
from django.utils import timezone

APPEND_ONLY = "Events are append-only (ADR-10)."


class EventQuerySet(models.QuerySet):
    def update(self, **kwargs):
        raise RuntimeError(APPEND_ONLY)

    def delete(self):
        raise RuntimeError(APPEND_ONLY)


class Event(models.Model):
    """One history entry. Rows are only inserted, never edited or deleted (MD-15)."""

    class Entity(models.TextChoices):
        CHECKLIST = "checklist"
        CHECKLIST_ITEM = "checklist_item"
        EVIDENCE = "evidence"
        REVIEW = "review"
        TEMPLATE_VERSION = "template_version"
        PROPOSAL = "proposal"

    occurred_at = models.DateTimeField(default=timezone.now, db_index=True)
    actor = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="events")
    entity = models.CharField(max_length=32, choices=Entity.choices)
    entity_id = models.PositiveBigIntegerField()
    action = models.CharField(max_length=32)
    checklist_id = models.PositiveBigIntegerField(null=True, blank=True, db_index=True)
    data = models.JSONField(default=dict, blank=True)

    objects = EventQuerySet.as_manager()

    class Meta:
        ordering = ["occurred_at", "id"]
        indexes = [models.Index(fields=["checklist_id", "occurred_at", "id"], name="audit_checklist_time_idx")]

    def __str__(self):
        return f"{self.occurred_at:%Y-%m-%d %H:%M} {self.action} {self.entity}#{self.entity_id}"

    def save(self, *args, **kwargs):
        if self.pk is not None:
            raise RuntimeError(APPEND_ONLY)
        super().save(*args, **kwargs)

    def delete(self, *args, **kwargs):
        raise RuntimeError(APPEND_ONLY)
