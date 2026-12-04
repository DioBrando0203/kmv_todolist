DESIGNER = "Designer"
REVIEWER = "Reviewer"
ROLE_GROUPS = (DESIGNER, REVIEWER)


def role_names(user) -> list[str]:
    """Role labels for the API session (SPEC-01)."""
    groups = set(user.groups.values_list("name", flat=True))
    roles = [name.lower() for name in ROLE_GROUPS if name in groups]
    if user.is_superuser:
        roles.append("superuser")
    elif user.is_staff:
        roles.append("admin")
    return roles


def is_designer(user) -> bool:
    return user.groups.filter(name=DESIGNER).exists()


def is_reviewer(user) -> bool:
    return user.groups.filter(name=REVIEWER).exists()


def has_app_access(user) -> bool:
    return can_manage_project_view(user) or user.groups.filter(name__in=ROLE_GROUPS).exists()


def can_manage_project_view(user) -> bool:
    return user.is_staff or user.is_superuser
