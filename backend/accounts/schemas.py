from ninja import Field, Schema
from pydantic import SecretStr


class LoginRequest(Schema):
    username: str
    password: SecretStr


class UserResponse(Schema):
    id: int
    username: str
    full_name: str
    roles: list[str]


class ErrorResponse(Schema):
    code: str
    message: str
    details: dict[str, object] = Field(default_factory=dict)
