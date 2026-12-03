from django.contrib.auth import get_user_model
from django.utils import timezone

from .models import AssigneeLink


def normalize_name(name: str) -> str:
    return " ".join(name.split()).casefold()


class AssigneeResolver:
    """Finds the local account of each person in a sheet. Loads users and links once per request."""

    def __init__(self):
        self.by_email: dict[str, int | None] = {}
        users = get_user_model().objects.filter(is_active=True).exclude(email="")
        for user_id, email in users.values_list("id", "email"):
            key = email.strip().lower()
            self.by_email[key] = None if key in self.by_email else user_id  # duplicated email: ambiguous
        links = AssigneeLink.objects.filter(user__is_active=True, confirmed_at__isnull=False)
        self.by_name = {(link.name, link.sheet_id, link.column_id): link.user_id for link in links}

    def resolve(self, person: dict, sheet_id: str, column_id: str) -> int | None:
        if person["email"]:
            return self.by_email.get(person["email"])
        name = normalize_name(person["name"])
        for key in ((name, sheet_id, column_id), (name, sheet_id, ""), (name, "", "")):
            if key in self.by_name:
                return self.by_name[key]
        return None


def confirm_link(link: AssigneeLink, by_user) -> AssigneeLink:
    """Saved from the admin: a link counts only once a superuser picks the account (SPEC-06 point 2)."""
    link.name = normalize_name(link.name)
    link.confirmed_by = by_user if link.user_id else None
    link.confirmed_at = timezone.now() if link.user_id else None
    link.save()
    return link
