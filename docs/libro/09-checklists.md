# 09 El checklist de cada trabajo (checklists, SPEC-03)

Objetivo: iniciar el checklist de un trabajo copiando la plantilla publicada, marcar ítems, agregar ítems propios y subir evidencia, todo con historial.

## Spec primero

Lee SPEC-03, MD-09 a MD-12, MD-16 y MD-19. Criterios: CA-01 `NA_REASON_REQUIRED`, CA-02 `EVIDENCE_REQUIRED`, CA-03 `CHECKLIST_LOCKED`, CA-04 ítem agregado con autor, CA-05 eventos, CA-06 avance del 80 %. También SPEC-02 CA-03, SPEC-01 CA-02 y SPEC-06 CA-05.

Decisiones provisionales (capítulo 00): DA-03 (inicia un diseñador asignado), DA-09 (un checklist por fila, su dueño es quien lo inicia). Un cambio de nombre: MD-11 dice `verified_by_reviewer`; usamos `verified_by` (quién verificó) y `verified_at`, como pide SPEC-05 CA-04. Anótalo en MD-11.

## Las piezas

```text
Smartsheet fila 9001 ──(sheet_id, row_id)──► jobs.Job ──1:1──► Checklist (owner, status)
                                                                 │
                         TemplateVersion v2 ──copia al iniciar──►├── ChecklistItem (origin=template)
                                                                 ├── ChecklistItem (origin=added, added_by)
                                                                 │      └── ItemProposal (cap. 10)
                                                                 │      └── Evidence (file | link | note)
                                                                 └── Review por ronda (cap. 10)
```

Quién puede qué:

```text
                         ver   marcar/agregar/evidencia   enviar   revisar
dueño (diseñador)         sí   sí, si in_progress|returned   sí       no
otro diseñador            404  no                            no       no
revisor de QC             sí   no                            no       sí, si no es suyo
superusuario              sí   no                            no       sólo si es revisor
```

## Paso 1: la app, configuración y archivos

```cmd
python manage.py startapp checklists
del checklists\views.py
del checklists\tests.py
mkdir checklists\tests
type nul > checklists\tests\__init__.py
```

En `backend/config/settings.py`, agrega `'checklists',` en `INSTALLED_APPS` y al final:

```python
# Evidence files (DA-05): outside the repository, never served as public static files
MEDIA_ROOT = Path(os.environ.get("MEDIA_ROOT", BASE_DIR / "media"))
EVIDENCE_MAX_BYTES = 20 * 1024 * 1024
```

En `.gitignore` (raíz) agrega una línea para que la evidencia nunca entre a git:

```text
backend/media/
```

## Paso 2: los modelos

Archivo completo: `backend/checklists/models.py`

```python
from django.conf import settings
from django.db import models

from qc_templates.models import TemplateItem

USER = settings.AUTH_USER_MODEL


class Checklist(models.Model):
    """QC checklist of one job, copied from a published template version (MD-09, ADR-09)."""

    class Status(models.TextChoices):
        IN_PROGRESS = "in_progress"
        SUBMITTED = "submitted"
        RETURNED = "returned"
        APPROVED = "approved"

    EDITABLE = (Status.IN_PROGRESS, Status.RETURNED)

    job = models.OneToOneField("jobs.Job", on_delete=models.PROTECT, related_name="checklist")
    template_version = models.ForeignKey(
        "qc_templates.TemplateVersion", on_delete=models.PROTECT, related_name="checklists"
    )
    owner = models.ForeignKey(USER, on_delete=models.PROTECT, related_name="checklists")
    status = models.CharField(max_length=16, choices=Status.choices, default=Status.IN_PROGRESS)
    submitted_at = models.DateTimeField(null=True, blank=True)
    reviewed_at = models.DateTimeField(null=True, blank=True)
    reviewer = models.ForeignKey(
        USER, on_delete=models.PROTECT, null=True, blank=True, related_name="reviewed_checklists"
    )
    review_round = models.PositiveIntegerField(default=1)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.job} ({self.status})"

    @property
    def is_editable(self) -> bool:
        return self.status in self.EDITABLE


class ChecklistItem(models.Model):
    """One check: a copy of a template item or one added by the designer (MD-11)."""

    class Origin(models.TextChoices):
        TEMPLATE = "template"
        ADDED = "added"

    class Status(models.TextChoices):
        PENDING = "pending"
        DONE = "done"
        NOT_APPLICABLE = "not_applicable"

    checklist = models.ForeignKey(Checklist, on_delete=models.CASCADE, related_name="items")
    section_title = models.CharField(max_length=200)
    text = models.CharField(max_length=300)
    help_text = models.TextField(blank=True)
    kind = models.CharField(max_length=16, choices=TemplateItem.Kind.choices, default=TemplateItem.Kind.CHECK)
    required = models.BooleanField(default=True)
    evidence_required = models.BooleanField(default=False)
    order = models.PositiveIntegerField(default=0)
    config = models.JSONField(default=dict, blank=True)
    origin = models.CharField(max_length=16, choices=Origin.choices, default=Origin.TEMPLATE)
    source_item = models.ForeignKey(
        TemplateItem, on_delete=models.PROTECT, null=True, blank=True, related_name="+"
    )
    added_by = models.ForeignKey(USER, on_delete=models.PROTECT, null=True, blank=True, related_name="+")
    status = models.CharField(max_length=16, choices=Status.choices, default=Status.PENDING)
    value = models.JSONField(null=True, blank=True)
    na_reason = models.TextField(blank=True)
    done_at = models.DateTimeField(null=True, blank=True)
    done_by = models.ForeignKey(USER, on_delete=models.PROTECT, null=True, blank=True, related_name="+")
    verified_by = models.ForeignKey(USER, on_delete=models.PROTECT, null=True, blank=True, related_name="+")
    verified_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["order", "id"]

    def __str__(self):
        return self.text


class Evidence(models.Model):
    """Proof attached to an item. Never deleted: withdrawn with a reason (MD-12)."""

    class Kind(models.TextChoices):
        FILE = "file"
        LINK = "link"
        NOTE = "note"

    item = models.ForeignKey(ChecklistItem, on_delete=models.CASCADE, related_name="evidence")
    kind = models.CharField(max_length=8, choices=Kind.choices)
    file = models.FileField(upload_to="evidence/%Y/%m/", blank=True)
    url = models.URLField(max_length=500, blank=True)
    note = models.TextField(blank=True)
    uploaded_by = models.ForeignKey(USER, on_delete=models.PROTECT, related_name="+")
    uploaded_at = models.DateTimeField(auto_now_add=True)
    is_withdrawn = models.BooleanField(default=False)
    withdrawn_reason = models.TextField(blank=True)
    withdrawn_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["uploaded_at", "id"]

    def __str__(self):
        return f"{self.kind} evidence for item {self.item_id}"


class Review(models.Model):
    """The reviewer's decision for one round (MD-13)."""

    class Decision(models.TextChoices):
        APPROVED = "approved"
        RETURNED = "returned"

    checklist = models.ForeignKey(Checklist, on_delete=models.PROTECT, related_name="reviews")
    reviewer = models.ForeignKey(USER, on_delete=models.PROTECT, related_name="+")
    round = models.PositiveIntegerField()
    decision = models.CharField(max_length=16, choices=Decision.choices)
    comments = models.TextField(blank=True)
    decided_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["round"]
        constraints = [models.UniqueConstraint(fields=["checklist", "round"], name="one_review_per_round")]

    def __str__(self):
        return f"Round {self.round}: {self.decision}"


class ItemProposal(models.Model):
    """An added item the designer suggests for the general template (MD-14)."""

    class Status(models.TextChoices):
        PENDING = "pending"
        ACCEPTED = "accepted"
        REJECTED = "rejected"

    checklist_item = models.OneToOneField(ChecklistItem, on_delete=models.PROTECT, related_name="proposal")
    proposed_by = models.ForeignKey(USER, on_delete=models.PROTECT, related_name="+")
    status = models.CharField(max_length=16, choices=Status.choices, default=Status.PENDING)
    target_template = models.ForeignKey(
        "qc_templates.Template", on_delete=models.PROTECT, related_name="proposals"
    )
    decided_by = models.ForeignKey(USER, on_delete=models.PROTECT, null=True, blank=True, related_name="+")
    decided_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Proposal {self.id} ({self.status})"
```

Aprende:

- `OneToOneField` es una `ForeignKey` única: un `Job` tiene como máximo un checklist (DA-09). Desde el trabajo se llega con `job.checklist`.
- `"jobs.Job"` entre comillas: referencia por nombre, sin importar el módulo. Evita imports circulares.
- `Review` e `ItemProposal` se usan en el capítulo 10, pero se crean ahora para tener una sola migración.
- `FileField` guarda en la base sólo la ruta; el archivo va a `MEDIA_ROOT/evidence/2026/12/`.

```cmd
python manage.py makemigrations checklists
python manage.py sqlmigrate checklists 0001
python manage.py migrate
```

## Paso 3: permisos en un solo lugar

Archivo completo: `backend/checklists/permissions.py`

```python
from accounts.roles import is_reviewer
from common.errors import ApiError

from .models import Checklist


def can_view(user, checklist: Checklist) -> bool:
    """Owner, QC reviewers and superusers. Anyone else gets 404 (SPEC-01 CA-02)."""
    return checklist.owner_id == user.id or user.is_superuser or is_reviewer(user)


def visible_checklist(user, checklist_id: int, for_update: bool = False) -> Checklist:
    queryset = Checklist.objects.select_related("job", "template_version")
    if for_update:
        queryset = queryset.select_for_update(of=("self",))
    checklist = queryset.filter(pk=checklist_id).first()
    if checklist is None or not can_view(user, checklist):
        raise ApiError(404, "CHECKLIST_NOT_FOUND", "Checklist not found.")
    return checklist


def ensure_editable(checklist: Checklist) -> None:
    if not checklist.is_editable:
        raise ApiError(409, "CHECKLIST_LOCKED", "This checklist cannot change now.", {"status": checklist.status})


def own_checklist(user, checklist_id: int) -> Checklist:
    """The owner's checklist, locked until the transaction ends and still editable."""
    checklist = visible_checklist(user, checklist_id, for_update=True)
    if checklist.owner_id != user.id:
        raise ApiError(403, "NOT_CHECKLIST_OWNER", "Only the designer who owns it can change it.")
    ensure_editable(checklist)
    return checklist


def ensure_reviewer(user) -> None:
    if not is_reviewer(user):
        raise ApiError(403, "REVIEWER_ONLY", "Only QC reviewers can do this.")
```

Aprende: `select_for_update(of=("self",))` bloquea la fila del checklist mientras dura la transacción. Si el diseñador marca un ítem justo cuando el revisor aprueba, uno espera al otro y nadie edita un checklist ya aprobado.

## Paso 4: las reglas

Archivo completo: `backend/checklists/services.py`

```python
from django.conf import settings
from django.db import transaction
from django.utils import timezone

from audit.models import Event
from audit.services import record_event
from common.errors import ApiError
from jobs.models import Job
from jobs.services import get_job
from qc_templates.models import TemplateVersion

from .models import Checklist, ChecklistItem, Evidence, ItemProposal
from .permissions import own_checklist, visible_checklist

ITEM = Event.Entity.CHECKLIST_ITEM
EVIDENCE = Event.Entity.EVIDENCE
Status = ChecklistItem.Status


def load_checklist(checklist_id: int) -> Checklist:
    return (
        Checklist.objects.select_related("job", "template_version", "owner")
        .prefetch_related("items__evidence", "items__verified_by")
        .get(pk=checklist_id)
    )


def get_checklist(user, checklist_id: int) -> Checklist:
    visible_checklist(user, checklist_id)
    return load_checklist(checklist_id)


def progress(checklist: Checklist) -> int:
    """Resolved items (done + not applicable) over total, as a percentage (SPEC-03 point 8)."""
    items = list(checklist.items.all())
    if not items:
        return 0
    resolved = sum(1 for item in items if item.status != Status.PENDING)
    return round(100 * resolved / len(items))


def start_checklist(user, sheet_id: str, row_id: str, template_id: int) -> Checklist:
    """DA-03 (provisional): a designer assigned to the row in Smartsheet starts it."""
    job_row = get_job(user, sheet_id, row_id)
    if user.id not in job_row.user_ids:
        raise ApiError(403, "NOT_ASSIGNED", "Only a designer assigned to this job can start it.")
    version = TemplateVersion.objects.filter(
        template_id=template_id, template__is_active=True, status=TemplateVersion.Status.PUBLISHED
    ).first()
    if version is None:
        raise ApiError(409, "NO_PUBLISHED_TEMPLATE", "This template has no published version.")
    with transaction.atomic():
        job, _ = Job.objects.get_or_create(
            source_sheet_id=sheet_id,
            source_row_id=row_id,
            defaults={"project_reference": job_row.project, "title": job_row.title},
        )
        if Checklist.objects.filter(job=job).exists():
            raise ApiError(409, "CHECKLIST_EXISTS", "This job already has a checklist.")
        checklist = Checklist.objects.create(job=job, template_version=version, owner=user)
        _copy_template(version, checklist)
        data = {"template_version": version.number}
        record_event(user, Event.Entity.CHECKLIST, checklist.id, "created", data, checklist.id)
    return checklist


def _copy_template(version: TemplateVersion, checklist: Checklist) -> None:
    """Snapshot: later template versions never change this checklist (ADR-09)."""
    ChecklistItem.objects.bulk_create(
        ChecklistItem(
            checklist=checklist,
            section_title=section.title,
            text=item.text,
            help_text=item.help_text,
            kind=item.kind,
            required=item.required,
            evidence_required=item.evidence_required,
            order=section.order * 1000 + item.order,
            config=item.config,
            source_item=item,
        )
        for section in version.sections.prefetch_related("items")
        for item in section.items.all()
    )


def _item(checklist: Checklist, item_id: int) -> ChecklistItem:
    item = checklist.items.filter(pk=item_id).first()
    if item is None:
        raise ApiError(404, "ITEM_NOT_FOUND", "Item not found in this checklist.")
    return item


@transaction.atomic
def mark_item(user, checklist_id: int, item_id: int, status: str, value=None, na_reason: str = ""):
    checklist = own_checklist(user, checklist_id)
    item = _item(checklist, item_id)
    na_reason = na_reason.strip()
    if status == Status.NOT_APPLICABLE and not na_reason:
        raise ApiError(400, "NA_REASON_REQUIRED", "Explain why this item does not apply.")
    has_evidence = item.evidence.filter(is_withdrawn=False).exists()
    if status == Status.DONE and item.evidence_required and not has_evidence:
        raise ApiError(400, "EVIDENCE_REQUIRED", "Add evidence before marking this item as done.")
    before = item.status
    item.status = status
    item.value = value if status == Status.DONE else None
    item.na_reason = na_reason if status == Status.NOT_APPLICABLE else ""
    item.done_at = None if status == Status.PENDING else timezone.now()
    item.done_by = None if status == Status.PENDING else user
    item.save()
    record_event(user, ITEM, item.id, "item_marked", {"before": before, "after": status}, checklist.id)
    return item


@transaction.atomic
def add_item(user, checklist_id: int, section_title: str, text: str, required=False, propose=False):
    checklist = own_checklist(user, checklist_id)
    last = checklist.items.order_by("-order").first()
    item = ChecklistItem.objects.create(
        checklist=checklist,
        section_title=section_title.strip(),
        text=text.strip(),
        required=required,
        order=last.order + 1 if last else 1,
        origin=ChecklistItem.Origin.ADDED,
        added_by=user,
    )
    record_event(user, ITEM, item.id, "item_added", {"text": item.text}, checklist.id)
    if propose:
        template = checklist.template_version.template
        proposal = ItemProposal.objects.create(checklist_item=item, proposed_by=user, target_template=template)
        record_event(user, Event.Entity.PROPOSAL, proposal.id, "proposed", {"text": item.text}, checklist.id)
    return item


@transaction.atomic
def add_evidence(user, checklist_id: int, item_id: int, kind: str, url="", note="", file=None):
    checklist = own_checklist(user, checklist_id)
    item = _item(checklist, item_id)
    fields = _evidence_fields(kind, url.strip(), note.strip(), file)
    evidence = Evidence.objects.create(item=item, kind=kind, uploaded_by=user, **fields)
    data = {"item_id": item.id, "kind": kind}
    record_event(user, EVIDENCE, evidence.id, "evidence_added", data, checklist.id)
    return evidence


def _evidence_fields(kind: str, url: str, note: str, file) -> dict:
    if kind == Evidence.Kind.FILE:
        if file is None:
            raise ApiError(400, "EVIDENCE_FILE_REQUIRED", "Attach a file.")
        if file.size > settings.EVIDENCE_MAX_BYTES:
            details = {"max_bytes": settings.EVIDENCE_MAX_BYTES}
            raise ApiError(400, "EVIDENCE_FILE_TOO_LARGE", "The file is too large.", details)
        return {"file": file, "note": note}
    if kind == Evidence.Kind.LINK:
        if not url.startswith(("https://", "http://")):
            raise ApiError(400, "EVIDENCE_URL_REQUIRED", "Write a link that starts with https://")
        return {"url": url, "note": note}
    if kind == Evidence.Kind.NOTE and note:
        return {"note": note}
    raise ApiError(400, "EVIDENCE_INVALID", "Choose file, link or note and fill it in.")


@transaction.atomic
def withdraw_evidence(user, checklist_id: int, evidence_id: int, reason: str) -> Evidence:
    checklist = own_checklist(user, checklist_id)
    evidence = Evidence.objects.filter(pk=evidence_id, item__checklist=checklist, is_withdrawn=False).first()
    if evidence is None:
        raise ApiError(404, "EVIDENCE_NOT_FOUND", "Evidence not found.")
    if not reason.strip():
        raise ApiError(400, "WITHDRAW_REASON_REQUIRED", "Explain why you withdraw this evidence.")
    evidence.is_withdrawn = True
    evidence.withdrawn_reason = reason.strip()
    evidence.withdrawn_at = timezone.now()
    evidence.save()
    data = {"item_id": evidence.item_id, "reason": evidence.withdrawn_reason}
    record_event(user, EVIDENCE, evidence.id, "evidence_withdrawn", data, checklist.id)
    return evidence


def evidence_file(user, checklist_id: int, evidence_id: int) -> Evidence:
    checklist = visible_checklist(user, checklist_id)
    evidence = Evidence.objects.filter(pk=evidence_id, item__checklist=checklist).exclude(file="").first()
    if evidence is None:
        raise ApiError(404, "EVIDENCE_NOT_FOUND", "Evidence file not found.")
    return evidence
```

Aprende:

- Cada función que cambia algo lleva `@transaction.atomic` y termina con `record_event`. Si una regla falla con `ApiError` a mitad de camino, no queda nada a medias (MD-19).
- `start_checklist` llama primero a Smartsheet (fuera de la transacción) y después abre la transacción corta. Una llamada HTTP dentro de una transacción la mantendría abierta segundos.
- `bulk_create` inserta todos los ítems en una sola consulta.
- Un ítem `done` con evidencia obligatoria se revisa al marcarlo y otra vez al enviar (capítulo 10), por si después se retiró la evidencia.

## Paso 5: el QC en el listado de trabajos

Ahora que existe `Checklist`, `jobs/qc.py` puede mostrar su estado y avance. Lo consulta por el nombre de la relación (`checklist`), sin importar `checklists` (capítulo 00).

Archivo completo: `backend/jobs/qc.py`

```python
from django.db.models import Count, Q

from .models import Job


def qc_summaries(sheet_ids: set[str], row_ids: set[str]) -> dict:
    """Local QC state by (sheet_id, row_id): checklist, status and progress (SPEC-06 point 5)."""
    jobs = (
        Job.objects.filter(source_sheet_id__in=sheet_ids, source_row_id__in=row_ids)
        .select_related("checklist")
        .annotate(
            total=Count("checklist__items"),
            resolved=Count("checklist__items", filter=~Q(checklist__items__status="pending")),
        )
    )
    summaries = {}
    for job in jobs:
        checklist = getattr(job, "checklist", None)
        summaries[(job.source_sheet_id, job.source_row_id)] = {
            "job_id": job.id,
            "checklist_id": checklist.id if checklist else None,
            "status": checklist.status if checklist else None,
            "progress": round(100 * job.resolved / job.total) if job.total else 0,
        }
    return summaries
```

Aprende: `annotate(Count(...))` hace que PostgreSQL cuente los ítems de cada checklist en la misma consulta. `~Q(...)` es un NOT.

## Paso 6: schemas y rutas

Archivo completo: `backend/checklists/schemas.py`

```python
from datetime import datetime
from typing import Any, Literal

from ninja import Field, Schema

from .services import progress


def display_name(user) -> str | None:
    """The name the screens show: full name, or the username if it has none."""
    return (user.get_full_name() or user.username) if user else None


class StartIn(Schema):
    sheet_id: str
    row_id: str
    template_id: int


class MarkIn(Schema):
    status: Literal["pending", "done", "not_applicable"]
    value: Any = None
    na_reason: str = ""


class AddItemIn(Schema):
    section_title: str = Field(min_length=1, max_length=200)
    text: str = Field(min_length=1, max_length=300)
    required: bool = False
    propose: bool = False


class WithdrawIn(Schema):
    reason: str


class EvidenceOut(Schema):
    id: int
    kind: str
    url: str
    note: str
    has_file: bool
    uploaded_by_id: int
    uploaded_at: datetime
    is_withdrawn: bool
    withdrawn_reason: str

    @staticmethod
    def resolve_has_file(obj):
        return bool(obj.file)


class ItemOut(Schema):
    id: int
    section_title: str
    text: str
    help_text: str
    kind: str
    required: bool
    evidence_required: bool
    order: int
    config: dict
    origin: str
    added_by_id: int | None
    status: str
    value: Any = None
    na_reason: str
    done_at: datetime | None
    done_by_id: int | None
    verified_by_id: int | None
    verified_by_name: str | None
    verified_at: datetime | None
    evidence: list[EvidenceOut]

    @staticmethod
    def resolve_verified_by_name(obj):
        return display_name(obj.verified_by)


class ChecklistOut(Schema):
    id: int
    status: str
    review_round: int
    owner_id: int
    owner_name: str
    reviewer_id: int | None
    submitted_at: datetime | None
    reviewed_at: datetime | None
    template_version: int
    sheet_id: str
    row_id: str
    title: str
    progress: int
    items: list[ItemOut]

    @staticmethod
    def resolve_owner_name(obj):
        return display_name(obj.owner)

    @staticmethod
    def resolve_template_version(obj):
        return obj.template_version.number

    @staticmethod
    def resolve_sheet_id(obj):
        return obj.job.source_sheet_id

    @staticmethod
    def resolve_row_id(obj):
        return obj.job.source_row_id

    @staticmethod
    def resolve_title(obj):
        return obj.job.title

    @staticmethod
    def resolve_progress(obj):
        return progress(obj)
```

Aprende: `Literal[...]` limita los valores posibles; cualquier otro estado responde 422 antes de llegar al servicio. `Field(min_length=1)` impide textos vacíos.

`owner_name` y `verified_by_name` existen para las pantallas: el revisor tiene que ver quién hizo el trabajo y quién verificó cada ítem (SPEC-04 punto 3, SPEC-05 CA-04), y el frontend no tiene una lista de usuarios para traducir IDs. Por eso `load_checklist` trae `owner` con `select_related` y `items__verified_by` con `prefetch_related`: sin eso, cada ítem haría una consulta más.

Archivo completo: `backend/checklists/api.py`

```python
from django.http import FileResponse
from ninja import File, Form, Router, UploadedFile

from . import services
from .schemas import AddItemIn, ChecklistOut, EvidenceOut, ItemOut, MarkIn, StartIn, WithdrawIn

router = Router(tags=["checklists"])


@router.post("", response={201: ChecklistOut})
def start_checklist(request, payload: StartIn):
    checklist = services.start_checklist(request.user, payload.sheet_id, payload.row_id, payload.template_id)
    return 201, services.load_checklist(checklist.id)


@router.get("/{checklist_id}", response=ChecklistOut)
def checklist_detail(request, checklist_id: int):
    return services.get_checklist(request.user, checklist_id)


@router.patch("/{checklist_id}/items/{item_id}", response=ItemOut)
def mark_item(request, checklist_id: int, item_id: int, payload: MarkIn):
    return services.mark_item(
        request.user, checklist_id, item_id, payload.status, payload.value, payload.na_reason
    )


@router.post("/{checklist_id}/items", response={201: ItemOut})
def add_item(request, checklist_id: int, payload: AddItemIn):
    item = services.add_item(
        request.user, checklist_id, payload.section_title, payload.text, payload.required, payload.propose
    )
    return 201, item


@router.post("/{checklist_id}/items/{item_id}/evidence", response={201: EvidenceOut})
def add_evidence(
    request,
    checklist_id: int,
    item_id: int,
    kind: Form[str],
    url: Form[str] = "",
    note: Form[str] = "",
    file: File[UploadedFile] = None,
):
    evidence = services.add_evidence(request.user, checklist_id, item_id, kind, url, note, file)
    return 201, evidence


@router.post("/{checklist_id}/evidence/{evidence_id}/withdraw", response=EvidenceOut)
def withdraw_evidence(request, checklist_id: int, evidence_id: int, payload: WithdrawIn):
    return services.withdraw_evidence(request.user, checklist_id, evidence_id, payload.reason)


@router.get("/{checklist_id}/evidence/{evidence_id}/file")
def evidence_file(request, checklist_id: int, evidence_id: int):
    evidence = services.evidence_file(request.user, checklist_id, evidence_id)
    return FileResponse(evidence.file.open("rb"), filename=evidence.file.name.rsplit("/", 1)[-1])
```

Aprende:

- La evidencia llega como formulario `multipart` (`Form` y `File`), no como JSON, porque trae un archivo.
- Los archivos no se publican en una URL abierta: se descargan por la API, que antes revisa permisos.
- `PATCH` sirve para cambiar una parte (el estado de un ítem); `POST` para crear.

En `backend/config/api.py` agrega:

```python
from checklists.api import router as checklists_router
```

```python
api.add_router("/checklists", checklists_router)
```

## Paso 7: el admin de sólo lectura

Archivo completo: `backend/checklists/admin.py`

```python
from django.contrib import admin

from .models import Checklist, ChecklistItem, Evidence, ItemProposal, Review


class ReadOnlyAdminMixin:
    """QC records change only through the API rules, also for superusers (MD-18, ADR-10)."""

    def has_add_permission(self, request, obj=None):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False


class ChecklistItemInline(ReadOnlyAdminMixin, admin.TabularInline):
    model = ChecklistItem
    fields = ["order", "section_title", "text", "status", "done_by", "done_at", "verified_by"]


@admin.register(Checklist)
class ChecklistAdmin(ReadOnlyAdminMixin, admin.ModelAdmin):
    list_display = ["job", "owner", "status", "review_round", "submitted_at", "reviewer"]
    list_filter = ["status"]
    inlines = [ChecklistItemInline]


@admin.register(Evidence)
class EvidenceAdmin(ReadOnlyAdminMixin, admin.ModelAdmin):
    list_display = ["item", "kind", "uploaded_by", "uploaded_at", "is_withdrawn"]


@admin.register(Review)
class ReviewAdmin(ReadOnlyAdminMixin, admin.ModelAdmin):
    list_display = ["checklist", "round", "decision", "reviewer", "decided_at"]


@admin.register(ItemProposal)
class ItemProposalAdmin(ReadOnlyAdminMixin, admin.ModelAdmin):
    list_display = ["checklist_item", "proposed_by", "status", "decided_by", "decided_at"]
```

## Paso 8: pruebas

Una base común para las pruebas de este capítulo y de los dos siguientes.

Archivo completo: `backend/checklists/tests/helpers.py`

```python
import shutil
import tempfile
from unittest.mock import patch

from django.core.cache import cache
from django.test import override_settings

from accounts.roles import DESIGNER, REVIEWER
from checklists import services
from common.errors import ApiError
from common.testing import make_user
from jobs.testing import SHEET_ID, make_row, make_sheet
from qc_templates.testing import published_template


class ChecklistTestMixin:
    """Synthetic designer, reviewer, published template and Smartsheet row (DJ-12)."""

    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        cls.media = tempfile.mkdtemp()
        cls.media_override = override_settings(MEDIA_ROOT=cls.media)
        cls.media_override.enable()

    @classmethod
    def tearDownClass(cls):
        cls.media_override.disable()
        shutil.rmtree(cls.media, ignore_errors=True)
        super().tearDownClass()

    def setUp(self):
        cache.clear()
        make_sheet()
        self.designer = make_user("persona1", DESIGNER)
        self.reviewer = make_user("revisor1", REVIEWER)
        self.template = published_template(self.reviewer, items=3)
        patcher = patch("jobs.smartsheet.client.get_rows", return_value=[make_row(1, contacts=["persona1"])])
        patcher.start()
        self.addCleanup(patcher.stop)

    def start(self, user=None, template=None):
        template = template or self.template
        return services.start_checklist(user or self.designer, SHEET_ID, "1", template.id)

    def assertApiError(self, code, function, *args, **kwargs):
        with self.assertRaises(ApiError) as caught:
            function(*args, **kwargs)
        self.assertEqual(caught.exception.code, code)
        return caught.exception
```

Archivo completo: `backend/checklists/tests/test_checklists.py`

```python
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase

from accounts.roles import DESIGNER
from audit.models import Event
from checklists import services
from common.testing import make_user
from jobs.testing import SHEET_ID
from qc_templates import services as template_services
from qc_templates.models import TemplateItem
from qc_templates.testing import published_template

from .helpers import ChecklistTestMixin


class ChecklistServiceTests(ChecklistTestMixin, TestCase):
    def test_start_copies_published_items(self):
        checklist = self.start()
        self.assertEqual(checklist.items.count(), 3)
        self.assertTrue(Event.objects.filter(checklist_id=checklist.id, action="created").exists())

    def test_designer_not_assigned_cannot_start(self):
        self.assertApiError("JOB_NOT_FOUND", self.start, make_user("persona2", DESIGNER))

    def test_one_checklist_per_job(self):  # DA-09
        self.start()
        self.assertApiError("CHECKLIST_EXISTS", self.start)

    def test_not_applicable_needs_reason(self):  # CA-01
        checklist = self.start()
        item = checklist.items.first()
        self.assertApiError(
            "NA_REASON_REQUIRED", services.mark_item, self.designer, checklist.id, item.id, "not_applicable"
        )

    def test_evidence_required_before_done(self):  # CA-02
        checklist = self.start()
        item = checklist.items.first()
        item.evidence_required = True
        item.save()
        self.assertApiError("EVIDENCE_REQUIRED", services.mark_item, self.designer, checklist.id, item.id, "done")
        services.add_evidence(self.designer, checklist.id, item.id, "link", url="https://example.com/capture")
        marked = services.mark_item(self.designer, checklist.id, item.id, "done")
        self.assertEqual(marked.status, "done")

    def test_submitted_checklist_is_locked(self):  # CA-03
        checklist = self.start()
        checklist.status = "submitted"
        checklist.save()
        item = checklist.items.first()
        self.assertApiError("CHECKLIST_LOCKED", services.mark_item, self.designer, checklist.id, item.id, "done")

    def test_added_item_keeps_author_and_template(self):  # CA-04
        checklist = self.start()
        item = services.add_item(self.designer, checklist.id, "Extra", "Synthetic extra check")
        self.assertEqual((item.origin, item.added_by), ("added", self.designer))
        self.assertEqual(TemplateItem.objects.count(), 3)

    def test_every_change_creates_an_event(self):  # CA-05
        checklist = self.start()
        item = checklist.items.first()
        services.mark_item(self.designer, checklist.id, item.id, "done")
        services.add_item(self.designer, checklist.id, "Extra", "Synthetic extra check")
        services.add_evidence(self.designer, checklist.id, item.id, "note", note="Synthetic note")
        actions = list(Event.objects.filter(checklist_id=checklist.id).values_list("action", flat=True))
        self.assertEqual(actions, ["created", "item_marked", "item_added", "evidence_added"])

    def test_progress_counts_resolved_items(self):  # CA-06
        template = published_template(self.reviewer, items=10, name="Ten checks")
        checklist = self.start(template=template)
        for item in list(checklist.items.all())[:8]:
            services.mark_item(self.designer, checklist.id, item.id, "done")
        self.assertEqual(services.progress(checklist), 80)

    def test_new_template_version_does_not_change_checklist(self):  # SPEC-02 CA-03
        checklist = self.start()
        draft = template_services.get_or_create_draft(self.template)
        template_services.add_item(draft, "General", "Synthetic check 4")
        template_services.publish(draft, self.reviewer)
        self.assertEqual(checklist.items.count(), 3)
        self.assertEqual(checklist.template_version.number, 1)


class ChecklistApiTests(ChecklistTestMixin, TestCase):
    def test_other_designer_gets_404(self):  # SPEC-01 CA-02
        checklist = self.start()
        self.client.force_login(make_user("persona2", DESIGNER))
        self.assertEqual(self.client.get(f"/api/checklists/{checklist.id}").status_code, 404)

    def test_start_upload_and_download_evidence(self):
        self.client.force_login(self.designer)
        body = {"sheet_id": SHEET_ID, "row_id": "1", "template_id": self.template.id}
        created = self.client.post("/api/checklists", body, content_type="application/json")
        self.assertEqual(created.status_code, 201)
        self.assertEqual(created.json()["owner_name"], "persona1")
        checklist_id, item_id = created.json()["id"], created.json()["items"][0]["id"]
        upload = SimpleUploadedFile("capture.png", b"synthetic", content_type="image/png")
        url = f"/api/checklists/{checklist_id}/items/{item_id}/evidence"
        evidence = self.client.post(url, {"kind": "file", "file": upload})
        self.assertEqual(evidence.status_code, 201)
        download = self.client.get(f"/api/checklists/{checklist_id}/evidence/{evidence.json()['id']}/file")
        self.assertEqual(b"".join(download.streaming_content), b"synthetic")
        download.close()

    def test_job_listing_shows_qc_state(self):  # SPEC-06 CA-05
        checklist = self.start()
        self.client.force_login(self.designer)
        job = self.client.get("/api/jobs").json()["jobs"][0]
        self.assertEqual(job["qc"]["checklist_id"], checklist.id)
        self.assertEqual(job["qc"]["status"], "in_progress")
```

Aprende:

- `setUpClass` corre una vez por clase; `setUp`, antes de cada prueba. Aquí los archivos de prueba van a una carpeta temporal que se borra al final.
- `self.assertApiError(código, función, *args)` es una ayuda propia: llama a la función y comprueba el código del error.

```cmd
python manage.py test checklists jobs
```

## Paso 9: recorrerlo a mano en /api/docs

1. Inicia sesión en `/admin` como `persona1`. Necesita `Staff status`, o sólo un superusuario entra al admin. Otra opción es usar `POST /api/auth/login` en el Swagger.
2. `GET /api/jobs` → elige una fila tuya y anota `sheet_id` y `row_id`.
3. `GET /api/templates` → anota el `id` de la plantilla publicada.
4. `POST /api/checklists` con esos tres datos.
5. `PATCH /api/checklists/{id}/items/{item_id}` con `{"status": "done"}`.
6. `GET /api/checklists/{id}/history` llega en el capítulo 11; por ahora mira Events en `/admin`.

## Terminado cuando

- [ ] Pruebas en verde.
- [ ] SPEC-03 (CA-01 a CA-06), SPEC-02 CA-03, SPEC-06 CA-05 y MD-08, MD-11 actualizados.
- [ ] `backend/media/` en `.gitignore`.
- [ ] PEN-06, bitácora y commit.
