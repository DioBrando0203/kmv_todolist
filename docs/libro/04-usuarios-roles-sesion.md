# 04 Usuarios, roles y sesión (SPEC-01)

Objetivo: crear los grupos `Designer` y `Reviewer`, iniciar y cerrar sesión por API con cookie y CSRF, y proteger toda la API por defecto.

## Spec primero

Lee `docs/specs/SPEC-01-usuarios-roles.md`. Los criterios que vas a cumplir:

- CA-01: sin rol ni superusuario, la API (fuera de `/api/auth/*`) responde 403 `NO_ROLE`.
- CA-03: un usuario inactivo no entra (401 `INVALID_CREDENTIALS`).
- CA-04: una escritura sin `X-CSRFToken` responde 403.
- CA-06: un superusuario entra aunque no tenga grupo.

## Cómo funciona la sesión

```text
Navegador                                   Django
   │ 1. GET  /api/auth/csrf  ─────────────►  get_token(): deja la cookie csrftoken
   │ 2. POST /api/auth/login ─────────────►  check_csrf → authenticate → login()
   │    header X-CSRFToken: <cookie>         deja la cookie sessionid (httpOnly)
   │ 3. GET  /api/jobs  ──────────────────►  AppAuth: ¿sesión? ¿rol?
   │ 4. PATCH /api/checklists/... ────────►  AppAuth además exige X-CSRFToken
   │ 5. POST /api/auth/logout ────────────►  logout(): borra la sesión
```

Aprende:

- La cookie `sessionid` es httpOnly: el JavaScript del navegador no la puede leer. Eso protege la sesión (ADR-06).
- CSRF evita que otra página use tu sesión para escribir. Toda escritura (`POST`, `PATCH`) debe traer el header `X-CSRFToken` con el valor de la cookie `csrftoken`.
- Django Ninja revisa CSRF sólo en las rutas con autenticación por cookie. `login` no tiene autenticación (todavía no hay sesión), así que lo revisamos a mano con `check_csrf`.

## Paso 1: los grupos con una migración de datos

Aprende: una migración de datos crea filas, no tablas. Así los grupos existen en cualquier instalación y en la base de pruebas.

```cmd
python manage.py makemigrations accounts --empty --name create_role_groups
```

Django crea `accounts/migrations/0002_create_role_groups.py`. Reemplaza su contenido:

Archivo completo: `backend/accounts/migrations/0002_create_role_groups.py`

```python
from django.db import migrations

ROLE_GROUPS = ("Designer", "Reviewer")


def create_groups(apps, schema_editor):
    Group = apps.get_model("auth", "Group")
    for name in ROLE_GROUPS:
        Group.objects.get_or_create(name=name)


def delete_groups(apps, schema_editor):
    Group = apps.get_model("auth", "Group")
    Group.objects.filter(name__in=ROLE_GROUPS).delete()


class Migration(migrations.Migration):
    dependencies = [
        ("accounts", "0001_initial"),
        ("auth", "0012_alter_user_first_name_max_length"),
    ]

    operations = [migrations.RunPython(create_groups, delete_groups)]
```

- `apps.get_model` usa el modelo tal como era en esa migración, no el de hoy. Por eso no se importa `Group` directo.
- `delete_groups` permite deshacer: `python manage.py migrate accounts 0001`.

```cmd
python manage.py migrate
```

Comprueba en `/admin` → Groups que aparecen `Designer` y `Reviewer`.

## Paso 2: roles

Archivo completo: `backend/accounts/roles.py`

```python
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
```

## Paso 3: la autenticación de la API

Archivo completo: `backend/accounts/auth.py`

```python
from ninja.security import SessionAuth

from common.errors import ApiError

from .roles import has_app_access


class AppAuth(SessionAuth):
    """Django session cookie. Writes need X-CSRFToken. Users need a role (SPEC-01 CA-01)."""

    def authenticate(self, request, key):
        user = super().authenticate(request, key)
        if user is not None and not has_app_access(user):
            raise ApiError(403, "NO_ROLE", "Your account has no role yet. Ask an administrator.")
        return user


app_auth = AppAuth()
session_auth = SessionAuth()
```

Aprende: `SessionAuth` ya viene en Ninja. Hereda de una clase que revisa CSRF en las escrituras. Nosotros sólo le agregamos la regla del rol. `session_auth` (sin la regla del rol) es para `/api/auth/*`, que debe funcionar también para quien todavía no tiene rol.

## Paso 4: schemas, servicios y rutas

Archivo completo: `backend/accounts/schemas.py`

```python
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
```

Archivo completo: `backend/accounts/services.py`

```python
from django.contrib.auth import authenticate, login, logout

from common.errors import ApiError

from .roles import role_names


def log_in(request, username: str, password: str):
    """Inactive users fail like a wrong password: we never say which part failed (CA-03)."""
    user = authenticate(request, username=username, password=password)
    if user is None:
        raise ApiError(401, "INVALID_CREDENTIALS", "Wrong username or password.")
    login(request, user)
    return user


def log_out(request) -> None:
    logout(request)


def me_payload(user) -> dict:
    return {
        "id": user.id,
        "username": user.username,
        "full_name": user.get_full_name() or user.username,
        "roles": role_names(user),
    }
```

Archivo completo: `backend/accounts/api.py`

```python
from django.middleware.csrf import get_token
from ninja import Router
from ninja.utils import check_csrf

from common.errors import ApiError

from . import services
from .auth import session_auth
from .schemas import CsrfOut, LoginIn, MeOut

router = Router(tags=["auth"], auth=session_auth)


@router.get("/csrf", auth=None, response=CsrfOut)
def csrf(request):
    return {"csrf_token": get_token(request)}


@router.post("/login", auth=None, response=MeOut)
def login(request, payload: LoginIn):
    if check_csrf(request):
        raise ApiError(403, "CSRF_FAILED", "Missing or invalid CSRF token.")
    user = services.log_in(request, payload.username, payload.password)
    return services.me_payload(user)


@router.post("/logout", response={204: None})
def logout(request):
    services.log_out(request)
    return 204, None


@router.get("/me", response=MeOut)
def me(request):
    return services.me_payload(request.user)
```

Aprende:

- `payload: LoginIn` le dice a Ninja que lea el JSON del cuerpo y lo valide. Si falta un campo, responde 422 `VALIDATION_ERROR` sin llegar a tu función.
- `response=MeOut` filtra la salida: aunque devuelvas más datos, sólo salen esos campos.
- `return 204, None` elige el código de respuesta.
- `auth` en el `Router` vale para todas sus rutas; `auth=None` en una ruta la deja abierta.

## Paso 5: proteger toda la API

Archivo completo: `backend/config/api.py`

```python
from django.http import Http404
from ninja import NinjaAPI
from ninja.errors import AuthenticationError, HttpError, ValidationError

from accounts.api import router as auth_router
from accounts.auth import app_auth
from common.errors import ApiError

api = NinjaAPI(title="KMV To-Do List", version="1", auth=app_auth)

api.add_router("/auth", auth_router)


def error_response(request, status, code, message, details=None):
    body = {"code": code, "message": message, "details": details or {}}
    return api.create_response(request, body, status=status)


@api.exception_handler(ApiError)
def on_api_error(request, exc):
    return error_response(request, exc.status, exc.code, exc.message, exc.details)


@api.exception_handler(AuthenticationError)
def on_not_authenticated(request, exc):
    return error_response(request, 401, "NOT_AUTHENTICATED", "Log in to continue.")


@api.exception_handler(ValidationError)
def on_validation_error(request, exc):
    return error_response(request, 422, "VALIDATION_ERROR", "Invalid data.", {"errors": exc.errors})


@api.exception_handler(Http404)
def on_not_found(request, exc):
    return error_response(request, 404, "NOT_FOUND", "Not found.")


@api.exception_handler(HttpError)
def on_http_error(request, exc):
    code = "CSRF_FAILED" if exc.status_code == 403 else "HTTP_ERROR"
    return error_response(request, exc.status_code, code, exc.message)


@api.get("/health", auth=None)
def health(request):
    return {"status": "ok"}
```

Lo único nuevo: `auth=app_auth` en `NinjaAPI` y `add_router("/auth", ...)`. Desde ahora, una ruta nueva pide sesión y rol salvo que digas `auth=None`. Es más seguro olvidarse de abrir una ruta que olvidarse de cerrarla.

## Paso 6: pruebas

Primero, una ayuda para crear usuarios sintéticos que usarán todas las apps.

Archivo completo: `backend/common/testing.py`

```python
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
```

```cmd
mkdir accounts\tests
type nul > accounts\tests\__init__.py
```

Archivo completo: `backend/accounts/tests/test_auth.py`

```python
from django.contrib.auth.models import Group
from django.test import Client, RequestFactory, TestCase

from accounts.auth import app_auth
from accounts.roles import DESIGNER
from common.errors import ApiError
from common.testing import PASSWORD, make_user

LOGIN_URL = "/api/auth/login"


def post_login(client, username, password=PASSWORD, **extra):
    body = {"username": username, "password": password}
    return client.post(LOGIN_URL, body, content_type="application/json", **extra)


class AuthApiTests(TestCase):
    def test_login_returns_current_user(self):
        make_user("persona1", DESIGNER)
        response = post_login(self.client, "persona1")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["roles"], ["designer"])
        self.assertEqual(self.client.get("/api/auth/me").json()["username"], "persona1")

    def test_wrong_password_does_not_say_what_failed(self):
        make_user("persona1", DESIGNER)
        response = post_login(self.client, "persona1", "wrong-password")
        self.assertEqual(response.status_code, 401)
        self.assertEqual(response.json()["code"], "INVALID_CREDENTIALS")

    def test_inactive_user_cannot_log_in(self):  # CA-03
        user = make_user("persona1", DESIGNER)
        user.is_active = False
        user.save()
        response = post_login(self.client, "persona1")
        self.assertEqual(response.json()["code"], "INVALID_CREDENTIALS")

    def test_me_without_session_is_401(self):
        response = self.client.get("/api/auth/me")
        self.assertEqual(response.status_code, 401)
        self.assertEqual(response.json()["code"], "NOT_AUTHENTICATED")

    def test_logout_closes_the_session(self):
        self.client.force_login(make_user("persona1", DESIGNER))
        self.assertEqual(self.client.post("/api/auth/logout").status_code, 204)
        self.assertEqual(self.client.get("/api/auth/me").status_code, 401)

    def test_writes_need_csrf_token(self):  # CA-04
        make_user("persona1", DESIGNER)
        client = Client(enforce_csrf_checks=True)
        self.assertEqual(post_login(client, "persona1").status_code, 403)
        client.get("/api/auth/csrf")
        token = client.cookies["csrftoken"].value
        response = post_login(client, "persona1", headers={"X-CSRFToken": token})
        self.assertEqual(response.status_code, 200)


class RoleTests(TestCase):
    def authenticate(self, user):
        request = RequestFactory().get("/api/jobs")
        request.user = user
        return app_auth.authenticate(request, None)

    def test_user_without_role_gets_no_role(self):  # CA-01
        with self.assertRaises(ApiError) as caught:
            self.authenticate(make_user("persona1"))
        self.assertEqual(caught.exception.code, "NO_ROLE")

    def test_superuser_without_group_has_access(self):  # CA-06
        admin = make_user("admin1", superuser=True)
        self.assertEqual(self.authenticate(admin), admin)

    def test_role_groups_exist(self):
        names = sorted(Group.objects.values_list("name", flat=True))
        self.assertEqual(names, ["Designer", "Reviewer"])
```

Aprende:

- `force_login(user)` abre sesión sin pasar por el login. Úsalo cuando la prueba no trata del login.
- El cliente de pruebas ignora CSRF por defecto. `Client(enforce_csrf_checks=True)` lo activa para probar CA-04.
- `RequestFactory` arma una petición suelta para probar una pieza (aquí, `AppAuth`) sin pasar por las rutas.

```cmd
python manage.py test
```

## Paso 7: probar con el navegador

1. Entra a `/admin` con tu superusuario.
2. En la misma pestaña abre `http://127.0.0.1:8000/api/auth/me`. Responde tu usuario con `"roles": ["superuser"]`: la sesión del admin y la de la API son la misma cookie.
3. En `/admin` → Users crea `persona1` (grupo `Designer`) y `revisor1` (grupo `Reviewer`). Te servirán en los capítulos siguientes. Son cuentas locales de práctica.

## Terminado cuando

- [ ] Todas las pruebas pasan.
- [ ] SPEC-01: estado "implementado" para grupos y API de sesión; CA-01, CA-03, CA-04 y CA-06 con prueba. CA-05 lo cubren los validadores de Django en `createsuperuser` y en el admin.
- [ ] PEN-04 terminado en `docs/roadmap/README.md`, entrada en la bitácora y commit.
