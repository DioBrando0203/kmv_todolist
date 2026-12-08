# 03 La API, los errores y la primera prueba

Objetivo: montar Django Ninja en `/api/`, responder todos los errores con la misma forma y escribir tu primera prueba.

## Spec primero

- Lee AR-01, AR-04 y la sección "API" de `docs/arquitectura/README.md`, y DJ-09 de `docs/reglas/REGLAS.md`.
- El paquete `common/` es nuevo. Antes de crearlo, agrégalo al árbol de carpetas de `docs/arquitectura/README.md` con una línea: `common/  errores de la API y ayudas para pruebas; no es app y no tiene modelos`.

## Cómo se arma Django Ninja

```text
config/urls.py
   path("api/", api.urls)
          │
          ▼
config/api.py ── NinjaAPI ──┬── manejadores de error  (ApiError → {code, message, details})
                            ├── add_router("/auth", accounts.api.router)
                            ├── add_router("/jobs", jobs.api.router)
                            └── ...
                                     │
                                     ▼
                        <app>/api.py ── Router ── @router.get("") def ...
```

- `NinjaAPI`: la API completa. Sólo hay una.
- `Router`: un grupo de rutas de una app. Se monta con un prefijo.
- Operación: una función decorada con `@router.get`, `@router.post`, `@router.patch`.
- `Schema`: clase de Pydantic que valida la entrada y da forma a la salida.

## Paso 1: el error de la API

Aprende: en lugar de devolver respuestas de error desde muchos lugares, los servicios lanzan `ApiError` y un solo manejador lo convierte en JSON. Así el código de error es estable (`CHECKLIST_LOCKED`) y el mensaje es para la persona.

Crea la carpeta y el archivo vacío que la convierte en paquete:

```cmd
mkdir common
type nul > common\__init__.py
```

Archivo completo: `backend/common/errors.py`

```python
class ApiError(Exception):
    """Business error returned as {"code", "message", "details"} (DJ-09)."""

    def __init__(self, status: int, code: str, message: str, details: dict | None = None):
        super().__init__(message)
        self.status = status
        self.code = code
        self.message = message
        self.details = details or {}
```

## Paso 2: la API

Archivo completo: `backend/config/api.py`

```python
from django.http import Http404
from ninja import NinjaAPI
from ninja.errors import AuthenticationError, HttpError, ValidationError

from common.errors import ApiError

api = NinjaAPI(title="KMV To-Do List", version="1")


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

Aprende:

- `@api.exception_handler(Clase)` registra quién atiende cada tipo de error. Ninja busca primero la clase exacta y luego sus padres. Por eso `AuthenticationError`, que es hija de `HttpError`, tiene su propio manejador.
- `auth=None` deja la ruta abierta. Desde el capítulo 04 todas las demás pedirán sesión.

Archivo completo: `backend/config/urls.py`

```python
from django.contrib import admin
from django.urls import path

from config.api import api

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", api.urls),
]
```

Comprueba con el servidor corriendo:

- `http://127.0.0.1:8000/api/health` responde `{"status": "ok"}`.
- `http://127.0.0.1:8000/api/docs` muestra el Swagger con la ruta `health`. Úsalo para probar cada endpoint nuevo.

## Paso 3: pruebas

Aprende:

- Una prueba es una función que empieza con `test_` dentro de una clase de `django.test`.
- `SimpleTestCase`: sin base de datos, rápida.
- `TestCase`: con base. Cada prueba corre dentro de una transacción que se deshace al terminar, así no se ensucian entre ellas.
- `self.client`: un navegador falso. `self.client.get("/api/health")` devuelve la respuesta sin levantar el servidor.
- Los `assert` dicen qué esperas: `assertEqual(a, b)`, `assertTrue(x)`, `assertRaises(Error)`.
- Django busca archivos `test*.py` dentro de paquetes, es decir, carpetas con `__init__.py`.

Ordena `accounts` para usar una carpeta `tests/` (AR-04) y borra los archivos vacíos que creó `startapp`:

```cmd
del accounts\views.py
del accounts\tests.py
mkdir common\tests
type nul > common\tests\__init__.py
```

Archivo completo: `backend/common/tests/test_api_basics.py`

```python
from django.test import SimpleTestCase


class HealthTests(SimpleTestCase):
    def test_health_is_open_and_ok(self):
        response = self.client.get("/api/health")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"status": "ok"})
```

```cmd
python manage.py test
```

Debe decir `Ran 1 test` y `OK`.

## Paso 4: rojo y verde

Cambia en la prueba `"ok"` por `"okk"`, guarda y vuelve a correr. Lee el `AssertionError`: muestra lo esperado y lo recibido. Vuelve a dejarlo bien.

Este es el ciclo de todo el libro: escribir la prueba de un criterio (CA-xx), verla fallar y hacer que pase.

Comandos útiles de prueba:

- `python manage.py test common`: sólo una app o paquete.
- `python manage.py test common.tests.test_api_basics.HealthTests.test_health_is_open_and_ok`: una sola prueba.
- `python manage.py test -k health`: las pruebas cuyo nombre contiene "health".
- `python manage.py test --keepdb`: no recrea la base de pruebas cada vez (más rápido).
- `python manage.py test --failfast`: se detiene en el primer fallo.

## Terminado cuando

- [ ] `/api/health` y `/api/docs` responden.
- [ ] `python manage.py test` pasa.
- [ ] `common/` figura en `docs/arquitectura/README.md`.
- [ ] Bitácora con la evidencia y commit: `git add backend/common backend/config backend/accounts docs`.
