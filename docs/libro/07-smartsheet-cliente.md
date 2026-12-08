# 07 Leer Smartsheet desde Django (jobs, SPEC-06 parte 1)

Objetivo: configurar qué hojas y columnas se leen, escribir un cliente HTTP de sólo lectura y probarlo sin internet con mocks.

## Spec primero

- Lee SPEC-06 completa y ADR-13.
- SPEC-06 no dice en qué app vive. Antes de crearla, registra en `docs/arquitectura/README.md`:
  - En el árbol: `jobs/  hojas habilitadas, cliente de Smartsheet, vínculos de responsables y vínculo local del trabajo`.
  - En AR-05: `checklists` usa `jobs`; `jobs` sólo usa `accounts`.
  - En MD-08: `Job` vive en `jobs` (no en `checklists`), porque es el puente entre la fila de Smartsheet y el checklist.
- Agrega la línea `Código: backend/jobs/` en SPEC-06.

## Cómo es una hoja por dentro

```text
Sheet  id=1234567890123456  "Prototipo KMV 2.0"
 ├── columns: [{id: 111, title: "Tracking Project", type: TEXT_NUMBER},
 │             {id: 222, title: "Designers",        type: MULTI_CONTACT_LIST}, ...]
 └── rows: [
       {id: 9001, cells: [
           {columnId: 111, value: "KMV-0001", displayValue: "KMV-0001"},
           {columnId: 222, objectValue: {objectType: "MULTI_CONTACT",
                                          values: [{objectType: "CONTACT",
                                                    email: "persona1@example.com",
                                                    name: "Persona Uno"}]}}
       ]}, ...]
```

Aprende:

- Todo se identifica por ID: hoja, columna y fila. Los nombres de las columnas pueden cambiar; los IDs no.
- Los IDs tienen 16 dígitos. Los guardamos como texto: así no se pierden dígitos al pasar por JSON o JavaScript.
- Las celdas de contacto traen el correo sólo si pides `level=2&include=objectValue` (SPEC-06 punto 1).
- `rowId` identifica la fila dentro de su hoja. Si una automatización mueve la fila a otra hoja, Smartsheet le da un ID nuevo. Antes del uso real, pregunta si alguna hoja habilitada mueve filas.

## Paso 1: el token, sólo en `.env`

1. En Smartsheet: tu avatar → Apps & Integrations (en versiones anteriores, Personal Settings) → API Access → Generate new access token.
2. Usa una cuenta que sólo tenga acceso de lectura (Viewer) a las hojas habilitadas (PEN-10). El token tiene los mismos permisos que su cuenta: la regla "sólo GET" la cumple nuestro código, no el token.
3. Pégalo en `backend\.env`, nunca en otro lugar:

```text
SMARTSHEET_ACCESS_TOKEN=pega_aqui_el_token
```

Reinicia `runserver` para que lea el `.env` nuevo.

Al final de `backend/config/settings.py`:

```python
# Smartsheet (SPEC-06): read-only access with a backend token
SMARTSHEET_ACCESS_TOKEN = os.environ.get("SMARTSHEET_ACCESS_TOKEN", "")
SMARTSHEET_API_URL = "https://api.smartsheet.com/2.0"
SMARTSHEET_CACHE_SECONDS = int(os.environ.get("SMARTSHEET_CACHE_SECONDS", "120"))
```

`os.environ.get` con valor por defecto, porque la app debe arrancar aunque el token aún no exista.

## Paso 2: la librería HTTP

```cmd
python -m pip install httpx
python -m pip freeze > requirements.txt
```

`httpx` hace las llamadas HTTP (como `requests`, con la misma interfaz que usa FastAPI en sus pruebas). `pip freeze` guarda las versiones exactas para que otra máquina instale lo mismo.

## Paso 3: la app y la hoja habilitada

```cmd
python manage.py startapp jobs
del jobs\views.py
del jobs\tests.py
mkdir jobs\tests
type nul > jobs\tests\__init__.py
mkdir jobs\smartsheet
type nul > jobs\smartsheet\__init__.py
```

Agrega `'jobs',` en `INSTALLED_APPS`, debajo de `'qc_templates',`.

Archivo completo: `backend/jobs/models.py`

```python
from django.db import models


class SourceSheet(models.Model):
    """A Smartsheet sheet enabled for the job view and the IDs of its columns (SPEC-06)."""

    sheet_id = models.CharField(max_length=32, unique=True)
    name = models.CharField(max_length=120)
    is_enabled = models.BooleanField(default=True)
    project_column_id = models.CharField(max_length=32)
    title_column_id = models.CharField(max_length=32)
    status_column_id = models.CharField(max_length=32, blank=True)
    date_column_id = models.CharField(max_length=32, blank=True)
    assignee_column_ids = models.JSONField(default=list, help_text='Example: ["1234567890123456"]')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name

    def column_ids(self) -> list[str]:
        fixed = [self.project_column_id, self.title_column_id, self.status_column_id, self.date_column_id]
        return [str(column_id) for column_id in [*fixed, *self.assignee_column_ids] if column_id]
```

Aprende: guardamos el mapeo de columnas en la base, no en el código. Así un superusuario habilita una hoja nueva desde el admin sin tocar Python (DA-08).

Archivo completo: `backend/jobs/admin.py`

```python
from django.contrib import admin

from .models import SourceSheet


@admin.register(SourceSheet)
class SourceSheetAdmin(admin.ModelAdmin):
    list_display = ["name", "sheet_id", "is_enabled", "updated_at"]
    list_filter = ["is_enabled"]
```

```cmd
python manage.py makemigrations jobs
python manage.py sqlmigrate jobs 0001
python manage.py migrate
```

## Paso 4: el cliente

Archivo completo: `backend/jobs/smartsheet/client.py`

```python
import logging
import time

import httpx
from django.conf import settings

logger = logging.getLogger(__name__)

RETRY_STATUSES = {429, 500, 502, 503, 504}
MAX_ATTEMPTS = 3
PAGE_SIZE = 500


class SmartsheetError(Exception):
    """Smartsheet could not be read: missing token, network or API error."""


def _get(path: str, params: dict | None = None) -> dict:
    """The only HTTP call to Smartsheet. Read-only by design: always GET (SPEC-06 CA-06)."""
    token = settings.SMARTSHEET_ACCESS_TOKEN
    if not token:
        logger.error("SMARTSHEET_ACCESS_TOKEN is missing in backend/.env")
        raise SmartsheetError("SMARTSHEET_ACCESS_TOKEN is missing in backend/.env")
    url = f"{settings.SMARTSHEET_API_URL}{path}"
    headers = {"Authorization": f"Bearer {token}"}
    problem = ""
    for attempt in range(MAX_ATTEMPTS):
        if attempt:
            time.sleep(2**attempt)
        try:
            response = httpx.get(url, params=params, headers=headers, timeout=30)
        except httpx.HTTPError as error:
            problem = f"network error ({type(error).__name__})"
            continue
        if response.status_code == 200:
            return response.json()
        problem = f"HTTP {response.status_code}"
        if response.status_code not in RETRY_STATUSES:
            break
    logger.warning("Smartsheet GET %s failed after %d attempt(s): %s", path, attempt + 1, problem)
    raise SmartsheetError(f"GET {path} failed: {problem}")


def get_columns(sheet_id: str) -> list[dict]:
    return _get(f"/sheets/{sheet_id}/columns", {"includeAll": "true"})["data"]


def get_rows(sheet_id: str, column_ids: list[str]) -> list[dict]:
    """Every row of a sheet, only the given columns, with contact details."""
    rows: list[dict] = []
    page = 1
    while True:
        data = _get(
            f"/sheets/{sheet_id}",
            {
                "columnIds": ",".join(column_ids),
                "level": 2,
                "include": "objectValue",
                "pageSize": PAGE_SIZE,
                "page": page,
            },
        )
        batch = data.get("rows", [])
        rows.extend(batch)
        if not batch or len(rows) >= data.get("totalRowCount", 0):
            return rows
        page += 1
```

Aprende:

- Una sola función (`_get`) habla con Smartsheet. Si mañana cambia la autenticación o la paginación, se cambia en un lugar.
- Reintenta tres veces con espera creciente (2 y 4 segundos) cuando Smartsheet está saturado (429) o falla (5xx). Un 401 o un 404 no se reintenta: no se va a arreglar solo.
- El mensaje de error nunca incluye el token (CA-06).
- El guion bajo de `_get` indica "uso interno de este módulo".
- `logging.getLogger(__name__)` crea un registrador con el nombre del módulo (`jobs.smartsheet.client`). `logger.warning("... %s", path)` deja una línea en el log con la ruta y el problema, nunca con los encabezados, que llevan el token.

### Dónde quedan los fallos

Aprende: si Smartsheet falla un martes a las 3 p. m., la pantalla avisa, pero al día siguiente nadie recuerda qué pasó. El log guarda cada fallo con fecha y hora. Django usa el módulo `logging` de Python; `LOGGING` en `settings.py` dice adónde va cada línea.

Al final de `backend/config/settings.py`:

```python
# Logs: console and a rotating file in backend/logs. Never log secrets (CA-06)
LOG_DIR = Path(os.environ.get("LOG_DIR", BASE_DIR / "logs"))
LOG_DIR.mkdir(parents=True, exist_ok=True)
LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "formatters": {"plain": {"format": "{asctime} {levelname} {name}: {message}", "style": "{"}},
    "handlers": {
        "console": {"class": "logging.StreamHandler", "formatter": "plain"},
        "file": {
            "class": "logging.handlers.RotatingFileHandler",
            "filename": LOG_DIR / "kmv.log",
            "maxBytes": 5 * 1024 * 1024,
            "backupCount": 5,
            "encoding": "utf-8",
            "formatter": "plain",
        },
    },
    "root": {"handlers": ["console", "file"], "level": "INFO"},
    "loggers": {"django": {"handlers": ["console", "file"], "level": "INFO", "propagate": False}},
}
```

En `.gitignore` (raíz) agrega:

```text
backend/logs/
```

- `RotatingFileHandler` corta el archivo al llegar a 5 MB y guarda los cinco anteriores (`kmv.log.1` a `kmv.log.5`). El log nunca llena el disco.
- `root` recibe lo que registran tus módulos; `django` recibe los errores 500 y avisos del propio Django.
- Para leerlo: abre `backend\logs\kmv.log` en VS Code, o en cmd `powershell -c "Get-Content logs\kmv.log -Tail 30"`.

Ojo: con `runserver` hay dos procesos (el que vigila los archivos y el que atiende). En Windows, si el log llega a 5 MB justo entonces, el corte puede fallar con `PermissionError`. No pasa nada grave: borra `kmv.log` con el servidor detenido. En producción (capítulo 13) corre un solo proceso.

## Paso 5: leer las celdas

Archivo completo: `backend/jobs/smartsheet/cells.py`

```python
from datetime import date


def cells_by_column(row: dict) -> dict[str, dict]:
    return {str(cell.get("columnId")): cell for cell in row.get("cells", [])}


def cell_text(cell: dict | None) -> str:
    if not cell:
        return ""
    value = cell.get("displayValue")
    if value is None:
        value = cell.get("value")
    return "" if value is None else str(value).strip()


def cell_date(cell: dict | None) -> date | None:
    value = (cell or {}).get("value")
    if not value:
        return None
    try:
        return date.fromisoformat(str(value)[:10])
    except ValueError:
        return None


def cell_people(cell: dict | None) -> list[dict]:
    """People in a cell as [{"email", "name"}]: contacts, multi-contacts, picklists or text."""
    if not cell:
        return []
    obj = cell.get("objectValue")
    kind = obj.get("objectType") if isinstance(obj, dict) else None
    if kind == "CONTACT":
        return [_contact(obj)]
    if kind == "MULTI_CONTACT":
        return [_contact(value) for value in obj.get("values", [])]
    if kind == "MULTI_PICKLIST":
        return [_named(value) for value in obj.get("values", []) if str(value).strip()]
    return [_named(part) for part in cell_text(cell).split(",") if part.strip()]


def _contact(value: dict) -> dict:
    return {"email": (value.get("email") or "").strip().lower(), "name": (value.get("name") or "").strip()}


def _named(value) -> dict:
    return {"email": "", "name": str(value).strip()}
```

Ojo: en columnas de texto separamos varios nombres por coma. Si una hoja escribe "Apellido, Nombre", hay que cambiar `cell_people` para esa hoja. Verifícalo cuando elijas las hojas (DA-08).

## Paso 6: explorar una hoja real en el shell

Necesitas el ID de la hoja: en Smartsheet, File → Properties → Sheet ID.

```python
from jobs.smartsheet import client
cols = client.get_columns("ID_DE_LA_HOJA")
for c in cols: print(c["id"], c["type"], c["title"])
```

Anota los IDs de proyecto, título, estado, fecha y responsables. En `/admin` → Source sheets → Add, crea la hoja con esos IDs. Para `assignee_column_ids` escribe una lista JSON: `["ID_COLUMNA_1", "ID_COLUMNA_2"]`.

```python
from jobs.models import SourceSheet
s = SourceSheet.objects.get()
rows = client.get_rows(s.sheet_id, s.column_ids())
len(rows)
rows[0]["cells"][:2]
```

Ojo: lo que ves son datos reales. No los copies en docs, bitácora ni pruebas (GEN-02).

## Paso 7: pruebas sin internet

Aprende: `unittest.mock.patch` reemplaza una función por un objeto falso mientras dura la prueba. Así probamos el cliente sin llamar a Smartsheet y sin token real. `Mock(status_code=200, json=...)` imita la respuesta de `httpx`.

Archivo completo: `backend/jobs/tests/test_smartsheet.py`

```python
from unittest.mock import Mock, patch

from django.test import SimpleTestCase, override_settings

from jobs.smartsheet import client
from jobs.smartsheet.cells import cell_date, cell_people


def fake_response(data, status=200):
    return Mock(status_code=status, json=lambda: data)


@override_settings(SMARTSHEET_ACCESS_TOKEN="test-token", SMARTSHEET_API_URL="https://api.test/2.0")
class ClientTests(SimpleTestCase):
    @patch("jobs.smartsheet.client.httpx.get")
    def test_asks_only_for_configured_columns(self, http_get):  # CA-06
        http_get.return_value = fake_response({"rows": [{"id": 1}], "totalRowCount": 1})
        self.assertEqual(client.get_rows("1001", ["11", "15"]), [{"id": 1}])
        params = http_get.call_args.kwargs["params"]
        self.assertEqual(params["columnIds"], "11,15")
        self.assertEqual(params["include"], "objectValue")

    @patch("jobs.smartsheet.client.httpx.get")
    def test_reads_every_page(self, http_get):
        http_get.side_effect = [
            fake_response({"rows": [{"id": 1}], "totalRowCount": 2}),
            fake_response({"rows": [{"id": 2}], "totalRowCount": 2}),
        ]
        self.assertEqual(len(client.get_rows("1001", ["11"])), 2)

    @patch("jobs.smartsheet.client.time.sleep")
    @patch("jobs.smartsheet.client.httpx.get")
    def test_retries_server_errors_then_fails(self, http_get, sleep):
        http_get.return_value = fake_response({}, status=503)
        with self.assertLogs("jobs.smartsheet.client", "WARNING") as logs, self.assertRaises(client.SmartsheetError):
            client.get_rows("1001", ["11"])
        self.assertEqual(http_get.call_count, 3)
        self.assertIn("HTTP 503", logs.output[0])
        self.assertNotIn("test-token", logs.output[0])  # CA-06: never in logs

    @override_settings(SMARTSHEET_ACCESS_TOKEN="")
    def test_missing_token(self):
        with self.assertLogs("jobs.smartsheet.client", "ERROR"), self.assertRaises(client.SmartsheetError):
            client.get_columns("1001")


class CellTests(SimpleTestCase):
    def test_multi_contact_gives_lowercase_emails(self):
        cell = {"objectValue": {"objectType": "MULTI_CONTACT", "values": [
            {"objectType": "CONTACT", "email": "Persona1@Example.com", "name": "Persona Uno"},
            {"objectType": "CONTACT", "email": "persona2@example.com", "name": "Persona Dos"},
        ]}}
        emails = [person["email"] for person in cell_people(cell)]
        self.assertEqual(emails, ["persona1@example.com", "persona2@example.com"])

    def test_text_names_are_split_by_comma(self):
        names = [person["name"] for person in cell_people({"value": "Persona Uno, Persona Dos"})]
        self.assertEqual(names, ["Persona Uno", "Persona Dos"])

    def test_picklist_names(self):
        cell = {"objectValue": {"objectType": "MULTI_PICKLIST", "values": ["Persona Uno"]}}
        self.assertEqual(cell_people(cell), [{"email": "", "name": "Persona Uno"}])

    def test_date(self):
        self.assertEqual(str(cell_date({"value": "2026-12-10"})), "2026-12-10")
        self.assertIsNone(cell_date({"value": "not a date"}))
```

Aprende:

- `@patch` sobre un método de prueba agrega un argumento con el falso. Si hay dos, el de más abajo llega primero.
- `return_value` es lo que devuelve siempre; `side_effect` con una lista devuelve uno distinto en cada llamada.
- `@override_settings` cambia una configuración sólo durante la prueba.
- `patch("...time.sleep")` evita esperar 6 segundos en la prueba de reintentos.
- `assertLogs("modulo", "WARNING")` atrapa lo que se registra dentro del `with`: la prueba falla si no se registró nada, y lo atrapado no ensucia la salida de `test`. Con `logs.output` compruebas que el token no aparece (CA-06).

```cmd
python manage.py test jobs
```

## Terminado cuando

- [ ] El token está sólo en `.env` y `git status` no muestra `.env`.
- [ ] Listaste las columnas de una hoja en el shell y registraste una hoja habilitada en el admin.
- [ ] Pruebas en verde.
- [ ] `backend\logs\kmv.log` existe y `backend/logs/` está en `.gitignore`.
- [ ] `docs/arquitectura/README.md`, MD-08 y SPEC-06 actualizados, bitácora y commit (incluye `requirements.txt`).
