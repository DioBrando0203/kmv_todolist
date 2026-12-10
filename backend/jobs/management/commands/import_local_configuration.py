import importlib
import os
from types import SimpleNamespace

from django.apps import apps
from django.core.management.base import BaseCommand, CommandError
from django.db import connection, transaction


class Command(BaseCommand):
    help = "Import the explicitly selected local configuration snapshot."

    def handle(self, *args, **options):
        if not os.environ.get("KMV_MIGRATION_SNAPSHOT"):
            raise CommandError("Set KMV_MIGRATION_SNAPSHOT to the local snapshot file.")
        migration = importlib.import_module("jobs.migrations.0005_import_local_configuration")
        with transaction.atomic():
            migration.import_local_configuration(apps, SimpleNamespace(connection=connection))
        self.stdout.write(self.style.SUCCESS("Local configuration imported."))
