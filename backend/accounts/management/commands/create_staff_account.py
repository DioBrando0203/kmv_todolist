from getpass import getpass

from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from accounts.roles import ROLE_GROUPS


class Command(BaseCommand):
    help = "Create a local designer or reviewer and prompt for their initial password."

    def add_arguments(self, parser):
        parser.add_argument("username")
        parser.add_argument("--role", choices=ROLE_GROUPS, action="append", required=True)

    def handle(self, *args, **options):
        model = get_user_model()
        username = options["username"]
        if model.objects.filter(username=username).exists():
            raise CommandError("That account already exists.")
        user = model(username=username)
        password = getpass("Initial password: ")
        if password != getpass("Confirm password: "):
            raise CommandError("Passwords do not match.")
        try:
            user.full_clean(exclude=["password"])
            validate_password(password, user)
        except ValidationError as exc:
            raise CommandError(" ".join(exc.messages)) from exc
        with transaction.atomic():
            user.set_password(password)
            user.save()
            user.groups.add(*Group.objects.filter(name__in=options["role"]))
        self.stdout.write(self.style.SUCCESS("Local account created."))
