import os

from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from django.contrib.auth.password_validation import validate_password
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

# Add local usernames here, then run python manage.py sync_designers.
DESIGNER_USERNAMES = [
    "Alonso", "Veralucia", "Jose" , "Maria", "Wilder"
]


class Command(BaseCommand):
    help = "Create the listed designer accounts without changing existing accounts."

    @transaction.atomic
    def handle(self, *args, **options):
        password = os.environ.get("DESIGNER_INITIAL_PASSWORD")
        if not password:
            raise CommandError("Set DESIGNER_INITIAL_PASSWORD in backend/.env first.")
        User = get_user_model()
        designer = Group.objects.get(name="Designer")
        created_count = 0
        for username in DESIGNER_USERNAMES:
            if User.objects.filter(username=username).exists():
                continue
            user = User(username=username)
            user.full_clean(exclude=["password"])
            validate_password(password, user)
            user.set_password(password)
            user.save()
            user.groups.add(designer)
            created_count += 1
        self.stdout.write(self.style.SUCCESS(f"Created {created_count} designer account(s)."))
