# 08 Trabajos, responsables y la API de consulta (jobs, SPEC-06 parte 2)

Objetivo: convertir filas de Smartsheet en trabajos, saber qué cuenta local es cada responsable y exponer `GET /api/jobs` y su detalle con los permisos de SPEC-06.

## Spec primero

Criterios de SPEC-06 que vas a cumplir: CA-01 (filtros del superusuario), CA-02 (un diseñador ve sólo lo suyo; lo ajeno es 404), CA-03 (dos contactos ven la fila; uno repetido cuenta una vez), CA-04 (un nombre sin vínculo no da acceso), CA-07 (si Smartsheet falla, se avisa).

## De la celda a la cuenta local

```text
celda de contacto  {email: "persona1@example.com"} ──► User con ese email ──► user_id 7
celda de texto     "Persona Uno"
   └─ normalizar: "persona uno"
      └─ AssigneeLink confirmado por un superusuario
           (nombre, hoja, columna) → (nombre, hoja, "") → (nombre, "", "")
             └─ encontrado ──► user_id 7
             └─ no hay      ──► sin acceso; aparece "por resolver" (CA-04)

misma persona en dos columnas → se cuenta una vez (CA-03)
correo repetido en dos cuentas locales → ambiguo → sin acceso
```

## Paso 1: dos modelos más

Archivo completo: `backend/jobs/models.py`

```python
from django.conf import settings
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


class AssigneeLink(models.Model):
    """A name typed as text in a sheet, linked to a local account by a superuser (MD-20)."""

    name = models.CharField(max_length=200, help_text="Lowercase, single spaces.")
    sheet_id = models.CharField(max_length=32, blank=True, help_text="Blank: any sheet.")
    column_id = models.CharField(max_length=32, blank=True, help_text="Blank: any column.")
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.PROTECT, null=True, blank=True, related_name="assignee_links"
    )
    confirmed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.PROTECT, null=True, blank=True, related_name="+"
    )
    confirmed_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["name"]
        constraints = [
            models.UniqueConstraint(fields=["name", "sheet_id", "column_id"], name="unique_assignee_name_scope")
        ]

    def __str__(self):
        return f"{self.name} -> {self.user or 'pending'}"


class Job(models.Model):
    """Local link between a Smartsheet row and its QC checklist (MD-08)."""

    source_sheet_id = models.CharField(max_length=32)
    source_row_id = models.CharField(max_length=32)
    project_reference = models.CharField(max_length=120, blank=True)
    title = models.CharField(max_length=300, blank=True, help_text="Copy taken when the checklist started.")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["source_sheet_id", "source_row_id"], name="unique_job_source_row")
        ]

    def __str__(self):
        return self.title or f"{self.source_sheet_id}/{self.source_row_id}"
```

Aprende: `Job` sólo existe cuando alguien inicia un checklist. El listado muestra filas de Smartsheet aunque no tengan `Job` (MD-08). `title` es una copia para mostrar la bandeja del revisor aunque Smartsheet no responda; el título vigente siempre se lee de Smartsheet.

```cmd
python manage.py makemigrations jobs
python manage.py sqlmigrate jobs 0002
python manage.py migrate
```

## Paso 2: resolver responsables

Archivo completo: `backend/jobs/assignees.py`

```python
from django.contrib.auth import get_user_model
from django.utils import timezone

from .models import AssigneeLink


def normalize_name(name: str) -> str:
    return " ".join(name.split()).casefold()


class AssigneeResolver:
    """Finds the local account of each person in a sheet. Loads users and links once per request."""

    def __init__(self):
        self.by_email: dict[str, int | None] = {}
        users = get_user_model().objects.filter(is_active=True).exclude(email="")
        for user_id, email in users.values_list("id", "email"):
            key = email.strip().lower()
            self.by_email[key] = None if key in self.by_email else user_id  # duplicated email: ambiguous
        links = AssigneeLink.objects.filter(user__is_active=True, confirmed_at__isnull=False)
        self.by_name = {(link.name, link.sheet_id, link.column_id): link.user_id for link in links}

    def resolve(self, person: dict, sheet_id: str, column_id: str) -> int | None:
        if person["email"]:
            return self.by_email.get(person["email"])
        name = normalize_name(person["name"])
        for key in ((name, sheet_id, column_id), (name, sheet_id, ""), (name, "", "")):
            if key in self.by_name:
                return self.by_name[key]
        return None


def confirm_link(link: AssigneeLink, by_user) -> AssigneeLink:
    """Saved from the admin: a link counts only once a superuser picks the account (SPEC-06 point 2)."""
    link.name = normalize_name(link.name)
    link.confirmed_by = by_user if link.user_id else None
    link.confirmed_at = timezone.now() if link.user_id else None
    link.save()
    return link
```

Aprende: el resolvedor carga todo en diccionarios una vez. Después, resolver cien filas no hace ninguna consulta más. Es la misma idea que evitar el N+1 (DJ-11).

## Paso 3: el estado del QC local

Archivo completo: `backend/jobs/qc.py`

```python
from .models import Job


def qc_summaries(sheet_ids: set[str], row_ids: set[str]) -> dict:
    """Local QC state by (sheet_id, row_id). Chapter 09 adds the checklist data."""
    jobs = Job.objects.filter(source_sheet_id__in=sheet_ids, source_row_id__in=row_ids)
    return {
        (job.source_sheet_id, job.source_row_id): {
            "job_id": job.id,
            "checklist_id": None,
            "status": None,
            "progress": 0,
        }
        for job in jobs
    }
```

## Paso 4: las reglas de la consulta

Archivo completo: `backend/jobs/services.py`

```python
from dataclasses import dataclass, field
from datetime import date

from django.conf import settings
from django.core.cache import cache

from accounts.roles import is_reviewer
from common.errors import ApiError

from .assignees import AssigneeResolver, normalize_name
from .models import AssigneeLink, SourceSheet
from .qc import qc_summaries
from .smartsheet import client
from .smartsheet.cells import cell_date, cell_people, cell_text, cells_by_column


@dataclass
class JobRow:
    """One Smartsheet row as the app shows it. Read on demand, never stored (ADR-13)."""

    sheet_id: str
    sheet_name: str
    row_id: str
    project: str
    title: str
    status: str
    job_date: date | None
    assignees: list[dict] = field(default_factory=list)
    qc: dict | None = None

    @property
    def user_ids(self) -> set[int]:
        return {person["user_id"] for person in self.assignees if person["user_id"]}


def can_see_all_jobs(user) -> bool:
    """DA-12 (provisional): superusers and QC reviewers see every enabled sheet."""
    return user.is_superuser or is_reviewer(user)


def sheet_rows(sheet: SourceSheet) -> list[dict]:
    """Rows from Smartsheet, cached a short time so each click does not call the API."""
    key = f"smartsheet:{sheet.sheet_id}:{sheet.updated_at.timestamp()}"
    rows = cache.get(key)
    if rows is None:
        rows = client.get_rows(sheet.sheet_id, sheet.column_ids())
        cache.set(key, rows, settings.SMARTSHEET_CACHE_SECONDS)
    return rows


def to_job_row(sheet: SourceSheet, row: dict, resolver: AssigneeResolver) -> JobRow:
    cells = cells_by_column(row)
    people: dict[str, dict] = {}
    for column_id in map(str, sheet.assignee_column_ids):
        for person in cell_people(cells.get(column_id)):
            user_id = resolver.resolve(person, sheet.sheet_id, column_id)
            key = f"user:{user_id}" if user_id else person["email"] or normalize_name(person["name"])
            people.setdefault(key, {**person, "user_id": user_id})
    return JobRow(
        sheet_id=sheet.sheet_id,
        sheet_name=sheet.name,
        row_id=str(row["id"]),
        project=cell_text(cells.get(sheet.project_column_id)),
        title=cell_text(cells.get(sheet.title_column_id)),
        status=cell_text(cells.get(sheet.status_column_id)),
        job_date=cell_date(cells.get(sheet.date_column_id)),
        assignees=list(people.values()),
    )


def _matches(job: JobRow, filters) -> bool:
    if filters.project and filters.project.casefold() not in job.project.casefold():
        return False
    if filters.status and filters.status.casefold() != job.status.casefold():
        return False
    if filters.assignee and filters.assignee not in job.user_ids:
        return False
    if filters.date_from and (job.job_date is None or job.job_date < filters.date_from):
        return False
    if filters.date_to and (job.job_date is None or job.job_date > filters.date_to):
        return False
    return True


def _attach_qc(jobs: list[JobRow]) -> None:
    summaries = qc_summaries({job.sheet_id for job in jobs}, {job.row_id for job in jobs})
    for job in jobs:
        job.qc = summaries.get((job.sheet_id, job.row_id))


def list_jobs(user, filters) -> dict:
    sees_all = can_see_all_jobs(user)
    resolver = AssigneeResolver()
    sheets = SourceSheet.objects.filter(is_enabled=True)
    if filters.sheet_id:
        sheets = sheets.filter(sheet_id=filters.sheet_id)
    jobs, unavailable = [], []
    for sheet in sheets:
        try:
            rows = sheet_rows(sheet)
        except client.SmartsheetError:
            unavailable.append(sheet.name)
            continue
        for row in rows:
            job = to_job_row(sheet, row, resolver)
            if (sees_all or user.id in job.user_ids) and _matches(job, filters):
                jobs.append(job)
    _attach_qc(jobs)
    return {"jobs": jobs, "unavailable_sheets": unavailable}


def get_job(user, sheet_id: str, row_id: str) -> JobRow:
    """Same 404 for "does not exist" and "not yours": we never reveal other jobs (CA-02)."""
    sheet = SourceSheet.objects.filter(sheet_id=sheet_id, is_enabled=True).first()
    if sheet is None:
        raise ApiError(404, "JOB_NOT_FOUND", "Job not found.")
    try:
        rows = sheet_rows(sheet)
    except client.SmartsheetError:
        raise ApiError(503, "SOURCE_UNAVAILABLE", "Smartsheet is not available.", {"sheet": sheet.name}) from None
    row = next((row for row in rows if str(row["id"]) == row_id), None)
    if row is not None:
        job = to_job_row(sheet, row, AssigneeResolver())
        if can_see_all_jobs(user) or user.id in job.user_ids:
            _attach_qc([job])
            return job
    raise ApiError(404, "JOB_NOT_FOUND", "Job not found.")


def scan_unresolved() -> dict:
    """Creates pending links for names nobody linked yet. Run by a superuser (CA-04)."""
    resolver = AssigneeResolver()
    report = {"created": 0, "unknown_emails": set(), "unavailable": []}
    for sheet in SourceSheet.objects.filter(is_enabled=True):
        try:
            rows = sheet_rows(sheet)
        except client.SmartsheetError:
            report["unavailable"].append(sheet.name)
            continue
        for row in rows:
            for person in to_job_row(sheet, row, resolver).assignees:
                if person["user_id"]:
                    continue
                if person["email"]:
                    report["unknown_emails"].add(person["email"])
                    continue
                _, created = AssigneeLink.objects.get_or_create(
                    name=normalize_name(person["name"]), sheet_id=sheet.sheet_id, column_id=""
                )
                report["created"] += created
    return report
```

Aprende:

- `@dataclass` crea una clase de datos con su `__init__` automático. `JobRow` no es un modelo: no tiene tabla, porque los datos de origen viven en Smartsheet (ADR-13).
- `field(default_factory=list)`: una lista nueva por objeto. Nunca uses `= []` como valor por defecto.
- La caché de Django guarda las filas de cada hoja durante `SMARTSHEET_CACHE_SECONDS`. La clave incluye `updated_at`: si alguien cambia el mapeo de columnas en el admin, la caché vieja deja de usarse sola.
- Si una hoja falla, el listado sigue con las demás y avisa cuál falló (CA-07).
- `raise ... from None` oculta el error interno de Smartsheet en la traza; el mensaje para la persona ya dice lo necesario.

## Paso 5: schemas y rutas

Archivo completo: `backend/jobs/schemas.py`

```python
from datetime import date

from ninja import Schema


class JobFilters(Schema):
    sheet_id: str | None = None
    project: str | None = None
    assignee: int | None = None
    status: str | None = None
    date_from: date | None = None
    date_to: date | None = None


class AssigneeOut(Schema):
    name: str
    email: str
    user_id: int | None


class QcOut(Schema):
    job_id: int
    checklist_id: int | None
    status: str | None
    progress: int


class JobOut(Schema):
    sheet_id: str
    sheet_name: str
    row_id: str
    project: str
    title: str
    status: str
    job_date: date | None
    assignees: list[AssigneeOut]
    qc: QcOut | None


class JobListOut(Schema):
    jobs: list[JobOut]
    unavailable_sheets: list[str]
```

Archivo completo: `backend/jobs/api.py`

```python
from ninja import Query, Router

from . import services
from .schemas import JobFilters, JobListOut, JobOut

router = Router(tags=["jobs"])


@router.get("", response=JobListOut)
def list_jobs(request, filters: Query[JobFilters]):
    return services.list_jobs(request.user, filters)


@router.get("/{sheet_id}/{row_id}", response=JobOut)
def job_detail(request, sheet_id: str, row_id: str):
    return services.get_job(request.user, sheet_id, row_id)
```

Aprende:

- `Query[JobFilters]` toma los filtros de la URL: `/api/jobs?project=KMV&date_from=2026-12-01`. Ninja convierte `date_from` en fecha y `assignee` en número; si no puede, responde 422.
- El trabajo se identifica por hoja y fila (`/api/jobs/{sheet_id}/{row_id}`), no por un ID de PostgreSQL, porque puede no tener `Job` local todavía (SPEC-06 punto 5).

En `backend/config/api.py` agrega:

```python
from jobs.api import router as jobs_router
```

```python
api.add_router("/jobs", jobs_router)
```

## Paso 6: el admin y un comando para el superusuario

Archivo completo: `backend/jobs/admin.py`

```python
from django.contrib import admin

from .assignees import confirm_link
from .models import AssigneeLink, Job, SourceSheet


@admin.register(SourceSheet)
class SourceSheetAdmin(admin.ModelAdmin):
    list_display = ["name", "sheet_id", "is_enabled", "updated_at"]
    list_filter = ["is_enabled"]


@admin.register(AssigneeLink)
class AssigneeLinkAdmin(admin.ModelAdmin):
    list_display = ["name", "sheet_id", "column_id", "user", "confirmed_by", "confirmed_at"]
    list_filter = [("user", admin.EmptyFieldListFilter), "sheet_id"]
    search_fields = ["name"]
    autocomplete_fields = ["user"]
    readonly_fields = ["confirmed_by", "confirmed_at"]

    def save_model(self, request, obj, form, change):
        confirm_link(obj, request.user)


@admin.register(Job)
class JobAdmin(admin.ModelAdmin):
    list_display = ["title", "project_reference", "source_sheet_id", "source_row_id", "created_at"]
    search_fields = ["title", "project_reference", "source_row_id"]

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False
```

Aprende: un comando de `manage.py` es un archivo en `<app>/management/commands/`. El nombre del archivo es el nombre del comando.

```cmd
mkdir jobs\management\commands
type nul > jobs\management\__init__.py
type nul > jobs\management\commands\__init__.py
```

Archivo completo: `backend/jobs/management/commands/scan_assignees.py`

```python
from django.core.management.base import BaseCommand

from jobs.services import scan_unresolved


class Command(BaseCommand):
    help = "Reads the enabled sheets and lists the people not linked to a local account yet."

    def handle(self, *args, **options):
        report = scan_unresolved()
        for name in report["unavailable"]:
            self.stderr.write(self.style.WARNING(f"Sheet not available: {name}"))
        for email in sorted(report["unknown_emails"]):
            self.stdout.write(f"Email without local account: {email}")
        self.stdout.write(self.style.SUCCESS(f"New names waiting for a link: {report['created']}"))
```

```cmd
python manage.py scan_assignees
```

Después, en `/admin` → Assignee links, filtra "By user: Empty", abre cada nombre, elige su cuenta y guarda. Al guardar queda confirmado con tu usuario y la hora. Para un correo sin cuenta, crea el usuario en Users con ese correo.

## Paso 7: datos sintéticos y pruebas

Archivo completo: `backend/jobs/testing.py`

```python
from .models import SourceSheet

SHEET_ID = "1001"
PROJECT, TITLE, STATUS, DATE, DESIGNERS, NAMES = "11", "12", "13", "14", "15", "16"


def make_sheet(**changes) -> SourceSheet:
    fields = {
        "sheet_id": SHEET_ID,
        "name": "Synthetic sheet",
        "project_column_id": PROJECT,
        "title_column_id": TITLE,
        "status_column_id": STATUS,
        "date_column_id": DATE,
        "assignee_column_ids": [DESIGNERS, NAMES],
    }
    fields.update(changes)
    return SourceSheet.objects.create(**fields)


def contact(username: str) -> dict:
    return {"objectType": "CONTACT", "email": f"{username}@example.com", "name": username.title()}


def make_row(row_id, project="KMV-TEST-0001", contacts=(), names="", status="In Design", day="2026-12-10"):
    """A Smartsheet row with synthetic data (DJ-12)."""
    people = {"objectType": "MULTI_CONTACT", "values": [contact(username) for username in contacts]}
    return {
        "id": row_id,
        "cells": [
            {"columnId": int(PROJECT), "value": project},
            {"columnId": int(TITLE), "value": f"Synthetic job {row_id}"},
            {"columnId": int(STATUS), "value": status},
            {"columnId": int(DATE), "value": day},
            {"columnId": int(DESIGNERS), "objectValue": people},
            {"columnId": int(NAMES), "value": names},
        ],
    }
```

Archivo completo: `backend/jobs/tests/test_jobs.py`

```python
from unittest.mock import patch

from django.core.cache import cache
from django.test import TestCase
from django.utils import timezone

from accounts.roles import DESIGNER
from common.testing import make_user
from jobs.models import AssigneeLink
from jobs.smartsheet.client import SmartsheetError
from jobs.testing import SHEET_ID, make_row, make_sheet

ROWS = [
    make_row(1, contacts=["persona1"]),
    make_row(2, project="KMV-TEST-0002", contacts=["persona1", "persona2"], day="2026-12-20"),
    make_row(3, contacts=["persona2"], names="Persona Tres", day="2027-01-05"),
]


class JobApiTests(TestCase):
    def setUp(self):
        cache.clear()
        make_sheet()
        self.designer = make_user("persona1", DESIGNER)
        self.other = make_user("persona2", DESIGNER)
        self.admin = make_user("admin1", superuser=True)
        patcher = patch("jobs.smartsheet.client.get_rows", return_value=ROWS)
        self.get_rows = patcher.start()
        self.addCleanup(patcher.stop)

    def jobs(self, user, query=""):
        self.client.force_login(user)
        return self.client.get(f"/api/jobs{query}").json()

    def row_ids(self, user, query=""):
        return [job["row_id"] for job in self.jobs(user, query)["jobs"]]

    def test_designer_sees_only_linked_jobs(self):  # CA-02
        self.assertEqual(self.row_ids(self.designer), ["1", "2"])

    def test_row_with_two_contacts_appears_for_both(self):  # CA-03
        self.assertEqual(self.row_ids(self.other), ["2", "3"])

    def test_same_person_in_two_columns_counts_once(self):  # CA-03
        AssigneeLink.objects.create(
            name="persona uno", user=self.designer, confirmed_by=self.admin, confirmed_at=timezone.now()
        )
        self.get_rows.return_value = [make_row(4, contacts=["persona1"], names="Persona  Uno")]
        job = self.jobs(self.designer)["jobs"][0]
        self.assertEqual(len(job["assignees"]), 1)

    def test_unlinked_name_gives_no_access(self):  # CA-04
        job = {job["row_id"]: job for job in self.jobs(self.admin)["jobs"]}["3"]
        unresolved = [person["name"] for person in job["assignees"] if person["user_id"] is None]
        self.assertEqual(unresolved, ["Persona Tres"])

    def test_superuser_filters(self):  # CA-01
        self.assertEqual(self.row_ids(self.admin, "?project=0002"), ["2"])
        query = f"?assignee={self.other.id}&date_from=2026-12-01&date_to=2026-12-31"
        self.assertEqual(self.row_ids(self.admin, query), ["2"])

    def test_detail_of_another_designer_job_is_404(self):  # CA-02
        self.client.force_login(self.designer)
        response = self.client.get(f"/api/jobs/{SHEET_ID}/3")
        self.assertEqual(response.status_code, 404)
        self.assertEqual(response.json()["code"], "JOB_NOT_FOUND")

    def test_detail_shows_source_sheet(self):  # CA-01
        self.client.force_login(self.designer)
        response = self.client.get(f"/api/jobs/{SHEET_ID}/1")
        self.assertEqual(response.json()["sheet_name"], "Synthetic sheet")

    def test_smartsheet_failure_is_reported(self):  # CA-07
        self.get_rows.side_effect = SmartsheetError("down")
        data = self.jobs(self.designer)
        self.assertEqual(data["jobs"], [])
        self.assertEqual(data["unavailable_sheets"], ["Synthetic sheet"])

    def test_rows_are_cached(self):
        self.jobs(self.designer)
        self.jobs(self.other)
        self.assertEqual(self.get_rows.call_count, 1)
```

Aprende:

- `patcher.start()` y `self.addCleanup(patcher.stop)` activan el mock para todas las pruebas de la clase, sin decorar cada una.
- `cache.clear()` en `setUp`: la caché vive en memoria entre pruebas y una prueba no debe heredar filas de otra.

```cmd
python manage.py test jobs
```

## Paso 8: probarlo con la hoja real

1. `runserver`, inicia sesión en `/admin` con un superusuario.
2. Abre `http://127.0.0.1:8000/api/jobs` y luego `/api/jobs?project=...` con un proyecto que exista.
3. Abre un detalle con `/api/jobs/<sheet_id>/<row_id>`.
4. Entra como `persona1`: sólo ve filas donde su correo o su nombre vinculado aparece.

## Terminado cuando

- [ ] Pruebas en verde; CA-01 a CA-04 y CA-07 de SPEC-06 cubiertos (CA-05 llega en el capítulo 09, CA-06 en el 07).
- [ ] `scan_assignees` corrió y los nombres pendientes se resolvieron en el admin.
- [ ] DA-12 anotada como provisional en `docs/decisiones/README.md` si el revisor de QC no la confirmó.
- [ ] SPEC-06, PEN-14, bitácora y commit.
