# 06 Plantilla general versionada (qc_templates, SPEC-02)

Objetivo: modelos con relaciones y restricciones, un admin con tablas en línea y acciones, y la regla "lo publicado no se toca".

## Spec primero

Lee SPEC-02, ADR-09 y MD-04 a MD-07. Criterios: CA-01 (una sola publicada), CA-02 (`TEMPLATE_VERSION_LOCKED`), CA-04 (no se publica vacía), CA-05 (evento `published`). CA-03 se prueba en el capítulo 09, cuando existan checklists.

## El modelo

```text
Template "QC general"
 ├── TemplateVersion v1  retired
 ├── TemplateVersion v2  published  ◄── los checklists nuevos copian ésta
 │     ├── TemplateSection "Planos"     (order 1)
 │     │     ├── TemplateItem "Revisar capas"        required
 │     │     └── TemplateItem "Exportar PDF"         evidence_required
 │     └── TemplateSection "Permisos"   (order 2)
 └── TemplateVersion v3  draft      ◄── lo único que se edita

publish(v3):  v2 → retired,  v3 → published,  evento "published"
```

## Paso 1: la app y los modelos

```cmd
python manage.py startapp qc_templates
del qc_templates\views.py
del qc_templates\tests.py
mkdir qc_templates\tests
type nul > qc_templates\tests\__init__.py
```

Agrega `'qc_templates',` en `INSTALLED_APPS`, debajo de `'audit',`.

Archivo completo: `backend/qc_templates/models.py`

```python
from django.conf import settings
from django.db import models
from django.db.models import Q


class Template(models.Model):
    """A general QC checklist. Its content lives in numbered versions (MD-04)."""

    name = models.CharField(max_length=120, unique=True)
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name


class TemplateVersion(models.Model):
    """Only drafts change. Published and retired versions are frozen (MD-05, ADR-09)."""

    class Status(models.TextChoices):
        DRAFT = "draft"
        PUBLISHED = "published"
        RETIRED = "retired"

    template = models.ForeignKey(Template, on_delete=models.PROTECT, related_name="versions")
    number = models.PositiveIntegerField()
    status = models.CharField(max_length=16, choices=Status.choices, default=Status.DRAFT)
    published_at = models.DateTimeField(null=True, blank=True)
    published_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.PROTECT, null=True, blank=True, related_name="+"
    )
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["template", "-number"]
        constraints = [
            models.UniqueConstraint(fields=["template", "number"], name="unique_template_version_number"),
            models.UniqueConstraint(
                fields=["template"],
                condition=Q(status="published"),
                name="one_published_version_per_template",
            ),
        ]

    def __str__(self):
        return f"{self.template} v{self.number} ({self.status})"

    @property
    def is_locked(self) -> bool:
        return self.status != self.Status.DRAFT


class TemplateSection(models.Model):
    version = models.ForeignKey(TemplateVersion, on_delete=models.CASCADE, related_name="sections")
    title = models.CharField(max_length=200)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order", "id"]

    def __str__(self):
        return f"{self.version} · {self.title}"


class TemplateItem(models.Model):
    """One check. `kind` and `config` let new item types appear without new tables (MD-07)."""

    class Kind(models.TextChoices):
        CHECK = "check"
        TEXT = "text"
        NUMBER = "number"
        FILE = "file"
        LINK = "link"

    section = models.ForeignKey(TemplateSection, on_delete=models.CASCADE, related_name="items")
    text = models.CharField(max_length=300)
    help_text = models.TextField(blank=True)
    kind = models.CharField(max_length=16, choices=Kind.choices, default=Kind.CHECK)
    required = models.BooleanField(default=True)
    evidence_required = models.BooleanField(default=False)
    order = models.PositiveIntegerField(default=0)
    config = models.JSONField(default=dict, blank=True)

    class Meta:
        ordering = ["order", "id"]

    def __str__(self):
        return self.text
```

Aprende:

- `ForeignKey(..., related_name="versions")` crea el camino de vuelta: `template.versions.all()`.
- `related_name="+"` significa que no hace falta el camino de vuelta.
- `CASCADE` borra las secciones con su versión; `PROTECT` impide borrar una plantilla que tiene versiones.
- `UniqueConstraint(condition=...)` es un índice único parcial de PostgreSQL. Aunque el código fallara, la base nunca aceptaría dos versiones publicadas de la misma plantilla (MD-05).
- `@property` permite escribir `version.is_locked` sin paréntesis.

```cmd
python manage.py makemigrations qc_templates
python manage.py sqlmigrate qc_templates 0001
python manage.py migrate
```

En el SQL busca `CREATE UNIQUE INDEX "one_published_version_per_template" ... WHERE "status" = 'published'`.

## Paso 2: las reglas

Archivo completo: `backend/qc_templates/services.py`

```python
from django.db import transaction
from django.utils import timezone

from audit.models import Event
from audit.services import record_event
from common.errors import ApiError

from .models import Template, TemplateItem, TemplateSection, TemplateVersion

Status = TemplateVersion.Status


def ensure_editable(version: TemplateVersion) -> None:
    if version.is_locked:
        raise ApiError(
            409,
            "TEMPLATE_VERSION_LOCKED",
            "Published or retired versions cannot be edited. Create a draft.",
            {"version_id": version.id, "status": version.status},
        )


def active_templates():
    return Template.objects.filter(is_active=True).prefetch_related("versions").order_by("name")


def published_version(template_id: int) -> TemplateVersion | None:
    return (
        TemplateVersion.objects.filter(
            template_id=template_id, template__is_active=True, status=Status.PUBLISHED
        )
        .prefetch_related("sections__items")
        .first()
    )


@transaction.atomic
def get_or_create_draft(template: Template) -> TemplateVersion:
    """The template's draft. A new draft starts as a copy of the published version."""
    draft = template.versions.filter(status=Status.DRAFT).first()
    if draft:
        return draft
    last = template.versions.order_by("-number").first()
    draft = TemplateVersion.objects.create(template=template, number=last.number + 1 if last else 1)
    current = published_version(template.id)
    if current:
        _copy_sections(current, draft)
    return draft


def _copy_sections(source: TemplateVersion, target: TemplateVersion) -> None:
    for section in source.sections.all():
        copy = TemplateSection.objects.create(version=target, title=section.title, order=section.order)
        TemplateItem.objects.bulk_create(
            TemplateItem(
                section=copy,
                text=item.text,
                help_text=item.help_text,
                kind=item.kind,
                required=item.required,
                evidence_required=item.evidence_required,
                order=item.order,
                config=item.config,
            )
            for item in section.items.all()
        )


def add_item(version: TemplateVersion, section_title: str, text: str, **fields) -> TemplateItem:
    ensure_editable(version)
    section, _ = TemplateSection.objects.get_or_create(
        version=version, title=section_title, defaults={"order": version.sections.count() + 1}
    )
    return TemplateItem.objects.create(
        section=section, text=text, order=section.items.count() + 1, **fields
    )


def update_item(item: TemplateItem, **changes) -> TemplateItem:
    ensure_editable(item.section.version)
    for name, value in changes.items():
        setattr(item, name, value)
    item.save()
    return item


@transaction.atomic
def publish(version: TemplateVersion, user) -> TemplateVersion:
    version = TemplateVersion.objects.select_for_update().get(pk=version.pk)
    ensure_editable(version)
    if not TemplateItem.objects.filter(section__version=version).exists():
        raise ApiError(409, "TEMPLATE_VERSION_EMPTY", "A version needs at least one item.")
    TemplateVersion.objects.filter(template=version.template, status=Status.PUBLISHED).update(
        status=Status.RETIRED
    )
    version.status = Status.PUBLISHED
    version.published_at = timezone.now()
    version.published_by = user
    version.save()
    record_event(user, Event.Entity.TEMPLATE_VERSION, version.id, "published", {"number": version.number})
    return version
```

Aprende:

- `prefetch_related("sections__items")` trae versiones, secciones e ítems en tres consultas en total, en lugar de una por sección.
- `select_for_update()` bloquea la fila mientras dura la transacción: si dos personas publican a la vez, la segunda espera.
- `**fields` recibe argumentos con nombre extra (`required=False`, `evidence_required=True`) y los pasa tal cual.
- `section__version=version`: el doble guion bajo cruza relaciones en las consultas.
- Se retira la versión anterior antes de publicar la nueva; al revés chocaría con el índice único.

## Paso 3: el admin para editar plantillas

Flujo en `/admin`:

```text
1. Templates → Add: nombre "QC general"
2. Templates → marcar → acción "Create draft from published version"
3. Template versions → abrir v1 (draft) → agregar secciones en la tabla
4. En cada sección, "Change" → agregar ítems en la tabla
5. Template versions → marcar v1 → acción "Publish version"
6. Para cambiar algo: paso 2 otra vez (crea v2 copiando v1), editar, publicar
```

Archivo completo: `backend/qc_templates/admin.py`

```python
from django.contrib import admin, messages

from common.errors import ApiError

from . import services
from .models import Template, TemplateItem, TemplateSection, TemplateVersion


def version_locked(obj) -> bool:
    if obj is None:
        return False
    version = obj if isinstance(obj, TemplateVersion) else obj.version
    return version.is_locked


class LockedByVersionMixin:
    """Published and retired versions are read-only in every admin screen (SPEC-02 point 5)."""

    def has_add_permission(self, request, obj=None):
        return not version_locked(obj) and super().has_add_permission(request, obj)

    def has_change_permission(self, request, obj=None):
        return not version_locked(obj) and super().has_change_permission(request, obj)

    def has_delete_permission(self, request, obj=None):
        return not version_locked(obj) and super().has_delete_permission(request, obj)


class TemplateSectionInline(LockedByVersionMixin, admin.TabularInline):
    model = TemplateSection
    extra = 1
    show_change_link = True


class TemplateItemInline(LockedByVersionMixin, admin.TabularInline):
    model = TemplateItem
    extra = 1
    fields = ["order", "text", "kind", "required", "evidence_required", "help_text", "config"]


@admin.register(Template)
class TemplateAdmin(admin.ModelAdmin):
    list_display = ["name", "is_active", "updated_at"]
    actions = ["create_draft"]

    @admin.action(description="Create draft from published version")
    def create_draft(self, request, queryset):
        for template in queryset:
            draft = services.get_or_create_draft(template)
            self.message_user(request, f"Draft ready: {draft}")


@admin.register(TemplateVersion)
class TemplateVersionAdmin(admin.ModelAdmin):
    list_display = ["template", "number", "status", "published_at", "published_by"]
    list_filter = ["status", "template"]
    fields = ["template", "number", "status", "published_at", "published_by", "notes"]
    readonly_fields = ["template", "number", "status", "published_at", "published_by"]
    inlines = [TemplateSectionInline]
    actions = ["publish_versions"]

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return not version_locked(obj) and super().has_change_permission(request, obj)

    def has_delete_permission(self, request, obj=None):
        return not version_locked(obj) and super().has_delete_permission(request, obj)

    def get_actions(self, request):
        actions = super().get_actions(request)
        actions.pop("delete_selected", None)
        return actions

    @admin.action(description="Publish version")
    def publish_versions(self, request, queryset):
        for version in queryset:
            try:
                services.publish(version, request.user)
                self.message_user(request, f"Published: {version}")
            except ApiError as error:
                self.message_user(request, f"{version}: {error.message}", messages.ERROR)


@admin.register(TemplateSection)
class TemplateSectionAdmin(LockedByVersionMixin, admin.ModelAdmin):
    list_display = ["title", "version", "order"]
    list_filter = ["version__template", "version__status"]
    inlines = [TemplateItemInline]

    def has_add_permission(self, request):
        return super(LockedByVersionMixin, self).has_add_permission(request)
```

Aprende:

- Un inline muestra una tabla de hijos dentro del padre. Django no anida inlines (ítems dentro de secciones dentro de versiones), por eso los ítems se editan desde la sección.
- Un mixin es una clase pequeña que se suma a otra para reutilizar métodos. Aquí bloquea agregar, cambiar y borrar si la versión está cerrada.
- Se quita la acción `delete_selected` de las versiones: borrar en lote saltaría la regla.
- `TemplateSectionAdmin.has_add_permission` salta el mixin con `super(LockedByVersionMixin, self)`, porque la pantalla "agregar sección" del admin no recibe el objeto padre.

## Paso 4: la API

Archivo completo: `backend/qc_templates/schemas.py`

```python
from datetime import datetime

from ninja import Schema


class TemplateItemOut(Schema):
    id: int
    text: str
    help_text: str
    kind: str
    required: bool
    evidence_required: bool
    order: int
    config: dict


class TemplateSectionOut(Schema):
    id: int
    title: str
    order: int
    items: list[TemplateItemOut]


class TemplateVersionOut(Schema):
    id: int
    template_id: int
    number: int
    published_at: datetime | None
    sections: list[TemplateSectionOut]


class TemplateOut(Schema):
    id: int
    name: str
    description: str
    current_version: int | None

    @staticmethod
    def resolve_current_version(obj):
        return next((v.number for v in obj.versions.all() if v.status == "published"), None)
```

Archivo completo: `backend/qc_templates/api.py`

```python
from ninja import Router

from common.errors import ApiError

from . import services
from .schemas import TemplateOut, TemplateVersionOut

router = Router(tags=["templates"])


@router.get("", response=list[TemplateOut])
def list_templates(request):
    return services.active_templates()


@router.get("/{template_id}/current", response=TemplateVersionOut)
def current_version(request, template_id: int):
    version = services.published_version(template_id)
    if version is None:
        raise ApiError(404, "TEMPLATE_NOT_FOUND", "This template has no published version.")
    return version
```

Aprende:

- Un `Schema` puede recibir un objeto de Django: lee sus atributos por nombre. `sections` es una relación y Ninja la recorre sola.
- `resolve_<campo>` calcula un campo que el modelo no tiene.
- `{template_id}` en la ruta llega como argumento `template_id: int`. Si no es número, responde 422.

En `backend/config/api.py` agrega el import junto a los otros y el router debajo de `/auth`:

```python
from qc_templates.api import router as templates_router
```

```python
api.add_router("/templates", templates_router)
```

## Paso 5: una ayuda de prueba y las pruebas

Archivo completo: `backend/qc_templates/testing.py`

```python
from . import services
from .models import Template


def published_template(user, items: int = 3, name: str = "Synthetic QC", **fields) -> Template:
    """A template whose version 1 is published with `items` synthetic checks."""
    template = Template.objects.create(name=name)
    draft = services.get_or_create_draft(template)
    for number in range(1, items + 1):
        services.add_item(draft, "General", f"Synthetic check {number}", **fields)
    services.publish(draft, user)
    return template
```

Archivo completo: `backend/qc_templates/tests/test_templates.py`

```python
from django.test import TestCase

from accounts.roles import DESIGNER, REVIEWER
from audit.models import Event
from common.errors import ApiError
from common.testing import make_user
from qc_templates import services
from qc_templates.models import Template, TemplateItem
from qc_templates.testing import published_template


class TemplateServiceTests(TestCase):
    def setUp(self):
        self.reviewer = make_user("revisor1", REVIEWER)

    def test_publish_leaves_one_published_version(self):  # CA-01
        template = published_template(self.reviewer)
        services.publish(services.get_or_create_draft(template), self.reviewer)
        statuses = dict(template.versions.values_list("number", "status"))
        self.assertEqual(statuses, {1: "retired", 2: "published"})

    def test_published_items_are_locked(self):  # CA-02
        template = published_template(self.reviewer)
        item = TemplateItem.objects.filter(section__version__template=template).first()
        with self.assertRaises(ApiError) as caught:
            services.update_item(item, text="Changed")
        self.assertEqual(caught.exception.code, "TEMPLATE_VERSION_LOCKED")

    def test_empty_version_cannot_be_published(self):  # CA-04
        draft = services.get_or_create_draft(Template.objects.create(name="Empty"))
        with self.assertRaises(ApiError) as caught:
            services.publish(draft, self.reviewer)
        self.assertEqual(caught.exception.code, "TEMPLATE_VERSION_EMPTY")

    def test_publish_records_event(self):  # CA-05
        template = published_template(self.reviewer)
        version = template.versions.get()
        self.assertTrue(Event.objects.filter(action="published", entity_id=version.id).exists())

    def test_new_draft_copies_the_published_items(self):
        template = published_template(self.reviewer, items=3)
        draft = services.get_or_create_draft(template)
        self.assertEqual(draft.number, 2)
        self.assertEqual(TemplateItem.objects.filter(section__version=draft).count(), 3)


class TemplateApiTests(TestCase):
    def test_current_version_has_sections_and_items(self):
        template = published_template(make_user("revisor1", REVIEWER), items=2)
        self.client.force_login(make_user("persona1", DESIGNER))
        response = self.client.get(f"/api/templates/{template.id}/current")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.json()["sections"][0]["items"]), 2)
        listing = self.client.get("/api/templates").json()
        self.assertEqual(listing[0]["current_version"], 1)
```

```cmd
python manage.py test qc_templates
```

## Paso 6: cargar la plantilla desde un CSV

Aprende: la lista real de pruebas (PEN-03) la arma el revisor de QC, seguramente en Excel. Escribirla ítem por ítem en el admin es lento y fácil de equivocar. Un comando de `manage.py` la lee de un archivo y la agrega al borrador. Publicar sigue siendo un paso aparte en el admin: alguien revisa el borrador antes.

El formato está en `docs/plantillas/plantilla-qc.csv`. Una fila por prueba:

```text
section;text;help_text;kind;required;evidence_required
Sección 1;Prueba de ejemplo 1;Ayuda opcional para el diseñador;check;sí;no
Sección 1;Prueba de ejemplo 2;;file;sí;sí
Sección 2;Prueba de ejemplo 3;;link;no;no
```

- `kind`: `check`, `text`, `number`, `file` o `link`. Vacío es `check`.
- `required` y `evidence_required`: `sí` o `no` (también valen `si`, `x`, `1`, `yes`, `true`; vacío es `no`).
- Se acepta `;` o `,` como separador: Excel en español guarda con `;`.

```cmd
mkdir qc_templates\management\commands
type nul > qc_templates\management\__init__.py
type nul > qc_templates\management\commands\__init__.py
```

Archivo completo: `backend/qc_templates/management/commands/import_template.py`

```python
import csv
import io
from pathlib import Path

from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from qc_templates import services
from qc_templates.models import Template, TemplateItem

COLUMNS = {"section", "text", "help_text", "kind", "required", "evidence_required"}
YES = {"sí", "si", "x", "1", "yes", "true"}
NO = {"", "no", "0", "false"}


def to_bool(value: str, line: int, column: str) -> bool:
    value = (value or "").strip().lower()
    if value in YES:
        return True
    if value in NO:
        return False
    raise CommandError(f"Line {line}: '{column}' must be sí or no, not '{value}'.")


def read_rows(path: Path) -> list[dict]:
    """Every check in the file, validated before touching the database."""
    try:
        text = path.read_text(encoding="utf-8-sig")
    except UnicodeDecodeError:
        raise CommandError("Save the file as 'CSV UTF-8' in Excel and try again.") from None
    header = text.split("\n", 1)[0]
    delimiter = ";" if header.count(";") > header.count(",") else ","
    reader = csv.DictReader(io.StringIO(text, newline=""), delimiter=delimiter)
    missing = COLUMNS - set(reader.fieldnames or [])
    if missing:
        raise CommandError(f"Missing columns: {', '.join(sorted(missing))}.")
    rows = []
    for line, row in enumerate(reader, start=2):
        section, check = (row["section"] or "").strip(), (row["text"] or "").strip()
        kind = (row["kind"] or "").strip().lower() or TemplateItem.Kind.CHECK
        if not section or not check:
            raise CommandError(f"Line {line}: 'section' and 'text' are required.")
        if len(section) > 200 or len(check) > 300:
            raise CommandError(f"Line {line}: section up to 200 characters, text up to 300.")
        if kind not in TemplateItem.Kind.values:
            raise CommandError(f"Line {line}: kind '{kind}' must be one of {', '.join(TemplateItem.Kind.values)}.")
        rows.append(
            {
                "section_title": section,
                "text": check,
                "help_text": (row["help_text"] or "").strip(),
                "kind": kind,
                "required": to_bool(row["required"], line, "required"),
                "evidence_required": to_bool(row["evidence_required"], line, "evidence_required"),
            }
        )
    return rows


class Command(BaseCommand):
    help = "Adds the checks of a CSV file to a template's draft. Publishing stays in the admin."

    def add_arguments(self, parser):
        parser.add_argument("template_name")
        parser.add_argument("csv_path", type=Path)

    def handle(self, template_name, csv_path, **options):
        if not csv_path.exists():
            raise CommandError(f"File not found: {csv_path}")
        rows = read_rows(csv_path)
        with transaction.atomic():
            template, created = Template.objects.get_or_create(name=template_name)
            draft = services.get_or_create_draft(template)
            for row in rows:
                services.add_item(draft, **row)
        verb = "Created" if created else "Updated"
        self.stdout.write(self.style.SUCCESS(f"{verb} {template} v{draft.number} (draft): {len(rows)} checks."))
```

Aprende:

- Un archivo en `<app>/management/commands/` se vuelve un comando: `python manage.py import_template`. `add_arguments` declara lo que recibe y `handle` hace el trabajo.
- `CommandError` termina el comando con el mensaje en rojo y sin traza.
- Primero se valida todo el archivo y recién después se escribe, dentro de `transaction.atomic()`: si la fila 40 tiene un error, no queda una plantilla a medias.
- `utf-8-sig` acepta el archivo con o sin la marca invisible (BOM) que Excel pone al inicio.
- `services.add_item(draft, **row)` reutiliza la regla del capítulo: si la versión no fuera borrador, fallaría con `TEMPLATE_VERSION_LOCKED`.

Archivo completo: `backend/qc_templates/tests/test_import.py`

```python
import io
import shutil
import tempfile
from pathlib import Path

from django.core.management import CommandError, call_command
from django.test import TestCase

from qc_templates.models import Template, TemplateItem

GOOD = (
    "section;text;help_text;kind;required;evidence_required\n"
    "Section A;Synthetic check 1;;check;sí;no\n"
    "Section A;Synthetic check 2;Synthetic help;file;si;x\n"
    "Section B;Synthetic check 3;;link;no;\n"
)


class ImportTemplateTests(TestCase):
    def csv_file(self, text: str) -> Path:
        folder = tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, folder, ignore_errors=True)
        path = Path(folder) / "template.csv"
        path.write_text(text, encoding="utf-8-sig")
        return path

    def test_imports_checks_into_a_draft(self):
        call_command("import_template", "QC general", self.csv_file(GOOD), stdout=io.StringIO())
        draft = Template.objects.get(name="QC general").versions.get()
        self.assertEqual(draft.status, "draft")
        items = TemplateItem.objects.filter(section__version=draft)
        self.assertEqual(items.count(), 3)
        self.assertEqual(draft.sections.count(), 2)
        second = items.get(text="Synthetic check 2")
        self.assertEqual((second.kind, second.required, second.evidence_required), ("file", True, True))

    def test_commas_work_too(self):
        text = "section,text,help_text,kind,required,evidence_required\nSection A,Synthetic check 1,,,no,no\n"
        call_command("import_template", "QC general", self.csv_file(text), stdout=io.StringIO())
        self.assertEqual(TemplateItem.objects.get().kind, "check")

    def test_bad_row_imports_nothing(self):
        text = GOOD + "Section B;Synthetic check 4;;video;sí;no\n"
        with self.assertRaisesMessage(CommandError, "Line 5"):
            call_command("import_template", "QC general", self.csv_file(text), stdout=io.StringIO())
        self.assertFalse(Template.objects.exists())
```

```cmd
python manage.py test qc_templates
```

Comprueba con la planilla de ejemplo:

```cmd
python manage.py import_template "QC práctica" ..\docs\plantillas\plantilla-qc.csv
```

En `/admin` → Template versions aparece `QC práctica v1 (draft)` con tres ítems en dos secciones. Bórrala cuando termines de mirarla: primero la versión borrador y después la plantilla, porque una plantilla con versiones no se puede borrar (`PROTECT`). Cuando el revisor de QC entregue la lista real, se importa igual, se revisa el borrador en el admin y se publica.

## Opcional: que el revisor edite plantillas

RQ-01 dice que el revisor define la plantilla, y SPEC-01 se la asigna al superusuario. Mientras se decide, para darle acceso al revisor desde `/admin`:

1. Groups → `Reviewer` → permisos: todos los de `qc_templates` (add, change, delete y view de las cuatro tablas).
2. Users → la cuenta del revisor → marcar `Staff status`.

Anota la decisión en SPEC-01 y SPEC-02.

## Terminado cuando

- [ ] Creaste en `/admin` una plantilla de práctica, la publicaste y viste que v1 queda en sólo lectura.
- [ ] `GET /api/templates` y `/api/templates/{id}/current` responden en `/api/docs`.
- [ ] Pruebas en verde.
- [ ] `import_template` cargó la planilla de ejemplo como borrador.
- [ ] SPEC-02 y PEN-05 actualizados, bitácora y commit.
- [ ] PEN-03: el contenido real de la plantilla lo entrega el revisor de QC en el formato de `docs/plantillas/plantilla-qc.csv` y se carga con `import_template` o en el admin, nunca en el código.
