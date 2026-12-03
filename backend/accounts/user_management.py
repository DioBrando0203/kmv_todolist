from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.db import IntegrityError, transaction

from common.errors import ApiError

from .roles import ROLE_GROUPS


def list_users(actor):
    require_superuser(actor)
    return get_user_model().objects.prefetch_related("groups").order_by("username")


def require_superuser(actor):
    if not actor.is_superuser:
        raise ApiError(403, "SUPERUSER_ONLY", "Only administrators can manage users.")


def _save(user, roles, password):
    groups = list(Group.objects.filter(name__in=roles))
    if len(groups) != len(set(roles)):
        raise ApiError(400, "INVALID_ROLES", "A selected role is unavailable.")
    try:
        user.full_clean(exclude=["password"])
        if password:
            validate_password(password, user)
            user.set_password(password)
    except ValidationError as exc:
        raise ApiError(400, "INVALID_ACCOUNT", "Account details are invalid.", {"errors": exc.messages}) from exc
    user.save()
    user.groups.remove(*Group.objects.filter(name__in=ROLE_GROUPS))
    user.groups.add(*groups)
    return user


def create_user(actor, username, roles, password, first_name, last_name):
    require_superuser(actor)
    username = username.strip()
    model = get_user_model()
    user = model(username=username, first_name=first_name.strip(), last_name=last_name.strip())
    user.set_unusable_password()
    try:
        with transaction.atomic():
            _save(user, roles, password)
    except IntegrityError as exc:
        raise ApiError(409, "ACCOUNT_EXISTS", "That username already exists.") from exc
    return user


@transaction.atomic
def update_user(actor, user_id, roles, is_active, password):
    require_superuser(actor)
    user = get_user_model().objects.select_for_update().filter(pk=user_id).first()
    if user is None:
        raise ApiError(404, "ACCOUNT_NOT_FOUND", "Account not found.")
    if user.is_staff or user.is_superuser:
        raise ApiError(403, "PROTECTED_ACCOUNT", "Manage this account in Django admin.")
    user.is_active = is_active
    return _save(user, roles, password)
