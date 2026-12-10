import importlib
import json
import os
import tempfile
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch

from django.apps import apps
from django.contrib.auth.hashers import is_password_usable
from django.core.management import call_command
from django.test import TestCase

from accounts.models import User
from jobs.models import AssigneeLink, SourceSheet

migration = importlib.import_module("jobs.migrations.0005_import_local_configuration")


class ConfigurationMigrationTests(TestCase):
    def test_import_is_optional_idempotent_and_preserves_existing_records(self):
        existing = User.objects.create_user(username="persona1", password="synthetic-password")
        SourceSheet.objects.create(sheet_id="1001", name="Existing", project_column_id="1", title_column_id="2")
        snapshot = {
            "version": 1,
            "users": [
                {"username": "persona1", "first_name": "Changed", "last_name": "", "email": "",
                 "is_active": True, "is_staff": True, "is_superuser": True, "groups": ["Reviewer"]},
                {"username": "persona2", "first_name": "", "last_name": "", "email": "",
                 "is_active": True, "is_staff": False, "is_superuser": False, "groups": ["Designer"]},
            ],
            "sheets": [
                {"sheet_id": "1001", "name": "Changed", "is_enabled": True, "project_column_id": "1",
                 "title_column_id": "2", "status_column_id": "3", "date_column_id": "4", "assignee_column_ids": []},
                {"sheet_id": "1002", "name": "Synthetic", "is_enabled": True, "project_column_id": "1",
                 "title_column_id": "2", "status_column_id": "3", "date_column_id": "4", "assignee_column_ids": ["5"]},
            ],
            "links": [{"name": "persona dos", "sheet_id": "1002", "column_id": "5",
                       "user": "persona2", "confirmed_by": "persona1", "confirmed_at": "2026-12-10T00:00:00+00:00"}],
        }
        schema_editor = SimpleNamespace(connection=SimpleNamespace(alias="default"))
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "snapshot.json"
            path.write_text(json.dumps(snapshot), encoding="utf-8")
            with patch.dict(os.environ, {"KMV_MIGRATION_SNAPSHOT": str(path)}):
                migration.import_local_configuration(apps, schema_editor)
                call_command("import_local_configuration")
        existing.refresh_from_db()
        self.assertFalse(existing.is_superuser)
        self.assertTrue(existing.check_password("synthetic-password"))
        self.assertEqual(SourceSheet.objects.get(sheet_id="1001").name, "Existing")
        imported = User.objects.get(username="persona2")
        self.assertFalse(is_password_usable(imported.password))
        self.assertTrue(imported.groups.filter(name="Designer").exists())
        link = AssigneeLink.objects.get(name="persona dos", sheet_id="1002", column_id="5")
        self.assertEqual(link.user, imported)
        self.assertEqual(link.confirmed_by, existing)
        self.assertEqual(AssigneeLink.objects.filter(name="persona dos").count(), 1)

    def test_no_snapshot_is_a_noop(self):
        schema_editor = SimpleNamespace(connection=SimpleNamespace(alias="default"))
        with patch.dict(os.environ, {}, clear=True):
            migration.import_local_configuration(apps, schema_editor)
        self.assertFalse(SourceSheet.objects.exists())
