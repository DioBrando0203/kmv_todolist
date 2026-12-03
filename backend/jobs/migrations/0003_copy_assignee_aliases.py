from django.db import migrations
from django.utils import timezone


def copy_aliases(apps, schema_editor):
    """Names confirmed in accounts.SmartsheetAssigneeAlias become confirmed AssigneeLink rows (MD-20)."""
    Alias = apps.get_model("accounts", "SmartsheetAssigneeAlias")
    AssigneeLink = apps.get_model("jobs", "AssigneeLink")
    now = timezone.now()
    for alias in Alias.objects.all():
        name = " ".join(alias.source_name.split()).casefold()[:200]
        AssigneeLink.objects.get_or_create(
            name=name,
            sheet_id=alias.sheet_id,
            column_id=alias.column_id,
            defaults={"user_id": alias.user_id, "confirmed_at": now},
        )


class Migration(migrations.Migration):
    """Moves the pilot's name links to the book's model before accounts.0004 drops the old table."""

    dependencies = [
        ("jobs", "0002_job_assigneelink"),
        ("accounts", "0003_smartsheet_assignee_alias"),
    ]

    operations = [migrations.RunPython(copy_aliases, migrations.RunPython.noop)]
