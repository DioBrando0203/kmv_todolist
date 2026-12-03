from typing import Literal

from ninja import Field, Router, Schema

from . import user_management
from .roles import ROLE_GROUPS

router = Router(tags=["users"])
Role = Literal["Designer", "Reviewer"]


class UserOut(Schema):
    id: int
    username: str
    first_name: str
    last_name: str
    is_active: bool
    protected: bool
    has_password: bool
    roles: list[Role]

    @staticmethod
    def resolve_roles(obj):
        return [group.name for group in obj.groups.all() if group.name in ROLE_GROUPS]

    @staticmethod
    def resolve_protected(obj):
        return obj.is_staff or obj.is_superuser

    @staticmethod
    def resolve_has_password(obj):
        return obj.has_usable_password()


class UserCredentials(Schema):
    roles: list[Role]
    password: str = Field(default="", max_length=128)


class UserUpdate(UserCredentials):
    is_active: bool


class UserCreate(UserCredentials):
    username: str = Field(min_length=1, max_length=150)
    first_name: str = Field(default="", max_length=150)
    last_name: str = Field(default="", max_length=150)


@router.get("", response=list[UserOut])
def list_users(request):
    return user_management.list_users(request.user)


@router.post("", response={201: UserOut})
def create_user(request, payload: UserCreate):
    return 201, user_management.create_user(
        request.user, payload.username, payload.roles, payload.password, payload.first_name, payload.last_name
    )


@router.patch("/{user_id}", response=UserOut)
def update_user(request, user_id: int, payload: UserUpdate):
    return user_management.update_user(request.user, user_id, payload.roles, payload.is_active, payload.password)
