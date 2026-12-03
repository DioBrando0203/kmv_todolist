from django.contrib.auth import authenticate, login
from django.http import HttpRequest

from .models import User


GROUP_ROLES = {"Designer": "designer", "Reviewer": "reviewer"}


def start_session(request: HttpRequest, username: str, password: str) -> User | None:
    user = authenticate(request, username=username, password=password)
    if user is not None:
        login(request, user)
    return user


def get_roles(user: User) -> list[str]:
    group_names = set(
        user.groups.filter(name__in=GROUP_ROLES).values_list("name", flat=True)
    )
    roles = [role for group, role in GROUP_ROLES.items() if group in group_names]
    if user.is_superuser:
        roles.append("superuser")
    return roles
