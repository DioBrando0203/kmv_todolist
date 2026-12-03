DESIGNER = "Designer"
REVIEWER = "Reviewer"
ROLE_GROUPS = (DESIGNER, REVIEWER)


def role_names(user) -> list[str]:
    """Roles for the API: "designer", "reviewer" and "superuser" (SPEC-01 point 6)."""
    groups = set(user.groups.values_list("name", flat=True))
    roles = [name.lower() for name in ROLE_GROUPS if name in groups]
    if user.is_superuser:
        roles.append("superuser")
    return roles


def is_designer(user) -> bool:
    return user.groups.filter(name=DESIGNER).exists()


def is_reviewer(user) -> bool:
    return user.groups.filter(name=REVIEWER).exists()


def has_app_access(user) -> bool:
    return user.is_superuser or user.groups.filter(name__in=ROLE_GROUPS).exists()
