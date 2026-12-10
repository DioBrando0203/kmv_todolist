import json
import os
from pathlib import Path

from django.contrib.auth.hashers import make_password
from django.db import migrations
from django.utils.dateparse import parse_datetime


def import_local_configuration(apps, schema_editor):
    snapshot_path = os.environ.get("KMV_MIGRATION_SNAPSHOT")
    if not snapshot_path:
        return
    with Path(snapshot_path).open(encoding="utf-8") as source:
        snapshot = json.load(source)
    if snapshot.get("version") != 1:
        raise ValueError("Unsupported local configuration snapshot.")

    database = schema_editor.connection.alias
    User = apps.get_model("accounts", "User")
    Group = apps.get_model("auth", "Group")
    SourceSheet = apps.get_model("jobs", "SourceSheet")
    AssigneeLink = apps.get_model("jobs", "AssigneeLink")

    for row in snapshot["users"]:
        username = row["username"]
        defaults = {key: row[key] for key in (
            "first_name", "last_name", "email", "is_active", "is_staff", "is_superuser"
        )}
        defaults["password"] = make_password(None)
        user, created = User.objects.using(database).get_or_create(username=username, defaults=defaults)
        if created:
            groups = list(Group.objects.using(database).filter(name__in=row["groups"]))
            if len(groups) != len(set(row["groups"])):
                raise ValueError("A role in the snapshot does not exist.")
            user.groups.add(*groups)

    for row in snapshot["sheets"]:
        values = dict(row)
        sheet_id = values.pop("sheet_id")
        SourceSheet.objects.using(database).get_or_create(sheet_id=sheet_id, defaults=values)

    for row in snapshot["links"]:
        user = User.objects.using(database).get(username=row["user"])
        confirmer = User.objects.using(database).get(username=row["confirmed_by"]) if row["confirmed_by"] else None
        AssigneeLink.objects.using(database).get_or_create(
            name=row["name"], sheet_id=row["sheet_id"], column_id=row["column_id"],
            defaults={"user": user, "confirmed_by": confirmer,
                      "confirmed_at": parse_datetime(row["confirmed_at"]) if row["confirmed_at"] else None},
        )


class Migration(migrations.Migration):
    dependencies = [("accounts", "0007_users"), ("jobs", "0004_assigneelink_assignee_sheet_name_idx")]
    operations = [migrations.RunPython(import_local_configuration, migrations.RunPython.noop)]
