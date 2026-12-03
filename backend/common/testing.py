from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group

PASSWORD = "Synthetic-pass-2026"


def make_user(username: str, *groups: str, superuser: bool = False):
    """Synthetic user for tests (DJ-12): username@example.com, never real data."""
    user = get_user_model().objects.create_user(
        username=username,
        email=f"{username}@example.com",
        password=PASSWORD,
        is_superuser=superuser,
        is_staff=superuser,
    )
    for name in groups:
        user.groups.add(Group.objects.get(name=name))
    return user
