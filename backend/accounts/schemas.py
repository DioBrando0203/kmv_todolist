from ninja import Schema


class LoginIn(Schema):
    username: str
    password: str


class MeOut(Schema):
    id: int
    username: str
    full_name: str
    roles: list[str]


class CsrfOut(Schema):
    csrf_token: str
