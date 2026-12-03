from django.db import migrations


class Migration(migrations.Migration):
    """The pilot's alias model is replaced by jobs.AssigneeLink (book chapter 08, ADR-15)."""

    dependencies = [
        ("accounts", "0003_smartsheet_assignee_alias"),
        ("jobs", "0003_copy_assignee_aliases"),
    ]

    operations = [migrations.DeleteModel(name="SmartsheetAssigneeAlias")]
