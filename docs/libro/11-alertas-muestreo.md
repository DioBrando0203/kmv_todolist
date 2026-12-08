# 11 Historial, alertas y muestreo para el revisor (SPEC-05 parte 2)

Objetivo: mostrar el historial de un checklist en hora de Lima y darle al revisor señales de que las pruebas se hicieron de verdad: marcado demasiado rápido, evidencia de último minuto y verificación al azar.

## Spec primero

Lee SPEC-05 y RQ-11. Criterios: CA-01 (10 ítems en 60 segundos generan alerta) y CA-04 (un ítem verificado muestra quién y cuándo). Los umbrales son DA-06: quedan en `settings.py` para cambiarlos sin tocar la lógica.

## La idea de la ventana deslizante

```text
marcas de un diseñador en el tiempo (cada · es un ítem marcado)

  ·    ·         ·  · ·· ·· ·· · ·            ·
  |----|---------|-----------------|-----------|
  0    1        10         11 min            15

ventana de 2 minutos que avanza: si en algún momento contiene 10 o más marcas,
esas marcas forman una "ráfaga" → alerta "rapid_marking" con sus ítems.
Ventanas que se pisan se juntan en una sola ráfaga.
```

## Paso 1: configuración

Al final de `backend/config/settings.py`:

```python
# QC reviewer signals (SPEC-05, DA-06)
QC_RAPID_MARK_COUNT = 10
QC_RAPID_MARK_SECONDS = 120
QC_LATE_EVIDENCE_COUNT = 5
QC_LATE_EVIDENCE_SECONDS = 60
QC_SAMPLE_SIZE = 3
```

## Paso 2: detectar ráfagas

Es lógica pura (no toca la base), así que se prueba sin base y sirve para cualquier tipo de evento.

Agrega al final de `backend/audit/services.py`:

```python


def find_bursts(points: list[tuple], count: int, seconds: int) -> list[dict]:
    """Groups of `count` or more (moment, id) points inside `seconds`. Points sorted by moment."""
    bursts: list[dict] = []
    start = 0
    for end in range(len(points)):
        while (points[end][0] - points[start][0]).total_seconds() > seconds:
            start += 1
        if end - start + 1 < count:
            continue
        if bursts and start <= bursts[-1]["end"]:
            bursts[-1]["end"] = end
        else:
            bursts.append({"start": start, "end": end})
    return [
        {
            "starts_at": points[burst["start"]][0],
            "ends_at": points[burst["end"]][0],
            "item_ids": sorted({point[1] for point in points[burst["start"] : burst["end"] + 1]}),
        }
        for burst in bursts
    ]
```

Aprende: dos índices (`start` y `end`) recorren la lista una sola vez. `end` avanza siempre; `start` avanza mientras la ventana dure más de `seconds`. Es el patrón "ventana deslizante".

## Paso 3: las ayudas del revisor

Archivo completo: `backend/checklists/review_aids.py`

```python
import random
from datetime import timedelta

from django.conf import settings
from django.db import transaction
from django.utils import timezone

from audit.models import Event
from audit.services import find_bursts, record_event
from common.errors import ApiError

from .models import Checklist
from .permissions import ensure_reviewer, visible_checklist


def signals(user, checklist_id: int) -> dict:
    """What the reviewer sees next to the checklist (SPEC-05 points 3 to 6)."""
    ensure_reviewer(user)
    checklist = visible_checklist(user, checklist_id)
    marks = list(
        Event.objects.filter(checklist_id=checklist.id, action="item_marked", actor_id=checklist.owner_id)
        .values_list("occurred_at", "entity_id")
    )
    alerts = [
        {"kind": "rapid_marking", **burst}
        for burst in find_bursts(marks, settings.QC_RAPID_MARK_COUNT, settings.QC_RAPID_MARK_SECONDS)
    ]
    late = _late_evidence(checklist)
    if late:
        alerts.append(late)
    items = list(checklist.items.prefetch_related("evidence"))
    return {
        "alerts": alerts,
        "first_marked_at": marks[0][0] if marks else None,
        "last_marked_at": marks[-1][0] if marks else None,
        "verified_items": sum(1 for item in items if item.verified_at),
        "sample_item_ids": _sample(items),
    }


def _late_evidence(checklist: Checklist) -> dict | None:
    """Many items got evidence in the last minute before submitting (SPEC-05 point 4)."""
    submitted = Event.objects.filter(checklist_id=checklist.id, action="submitted").last()
    if submitted is None:
        return None
    window_start = submitted.occurred_at - timedelta(seconds=settings.QC_LATE_EVIDENCE_SECONDS)
    uploads = Event.objects.filter(
        checklist_id=checklist.id,
        action="evidence_added",
        occurred_at__range=(window_start, submitted.occurred_at),
    )
    item_ids = sorted({event.data.get("item_id") for event in uploads})
    if len(item_ids) < settings.QC_LATE_EVIDENCE_COUNT:
        return None
    return {"kind": "late_evidence", "starts_at": window_start, "ends_at": submitted.occurred_at, "item_ids": item_ids}


def _sample(items) -> list[int]:
    """Random items with current evidence, not verified yet, to check in person (SPEC-05 point 5)."""
    candidates = [
        item.id
        for item in items
        if not item.verified_at and any(not evidence.is_withdrawn for evidence in item.evidence.all())
    ]
    return sorted(random.sample(candidates, min(settings.QC_SAMPLE_SIZE, len(candidates))))


@transaction.atomic
def verify_item(user, checklist_id: int, item_id: int):
    """The reviewer confirms in person that an item was really done (CA-04)."""
    ensure_reviewer(user)
    checklist = visible_checklist(user, checklist_id, for_update=True)
    if checklist.owner_id == user.id:
        raise ApiError(403, "SELF_REVIEW_FORBIDDEN", "Nobody can verify their own checklist (RQ-09).")
    if checklist.status != Checklist.Status.SUBMITTED:
        raise ApiError(409, "CHECKLIST_NOT_SUBMITTED", "Items are verified while the checklist is in review.")
    item = checklist.items.filter(pk=item_id).first()
    if item is None:
        raise ApiError(404, "ITEM_NOT_FOUND", "Item not found in this checklist.")
    item.verified_by = user
    item.verified_at = timezone.now()
    item.save()
    record_event(user, Event.Entity.CHECKLIST_ITEM, item.id, "verified", {}, checklist.id)
    return item
```

Aprende:

- `values_list("occurred_at", "entity_id")` trae sólo dos columnas como tuplas, justo lo que espera `find_bursts`.
- `.last()` usa el orden del modelo (`occurred_at`): es el último envío.
- `occurred_at__range=(a, b)` es un `BETWEEN` en SQL.
- Las alertas informan y no bloquean el envío (SPEC-05 punto 3).

## Paso 4: schemas, con la hora de Lima

Aprende: la base guarda UTC. `timezone.localtime()` convierte a `TIME_ZONE` (Lima). El JSON sale como `2026-12-02T18:39:00-05:00`.

En `backend/checklists/schemas.py`, agrega arriba, junto a los otros imports:

```python
from django.utils import timezone
```

Agrega al final de `backend/checklists/schemas.py`:

```python
class EventOut(Schema):
    id: int
    occurred_at: datetime
    actor: str
    entity: str
    entity_id: int
    action: str
    data: dict

    @staticmethod
    def resolve_occurred_at(obj):
        return timezone.localtime(obj.occurred_at)

    @staticmethod
    def resolve_actor(obj):
        return obj.actor.username


class AlertOut(Schema):
    kind: str
    starts_at: datetime
    ends_at: datetime
    item_ids: list[int]


class SignalsOut(Schema):
    alerts: list[AlertOut]
    first_marked_at: datetime | None
    last_marked_at: datetime | None
    verified_items: int
    sample_item_ids: list[int]
```

## Paso 5: rutas

Archivo completo: `backend/checklists/history_api.py`

```python
from ninja import Router

from audit.services import checklist_events

from . import review_aids
from .permissions import visible_checklist
from .schemas import EventOut, ItemOut, SignalsOut

router = Router(tags=["history"])


@router.get("/{checklist_id}/history", response=list[EventOut])
def checklist_history(request, checklist_id: int):
    visible_checklist(request.user, checklist_id)
    return checklist_events(checklist_id)


@router.get("/{checklist_id}/signals", response=SignalsOut)
def checklist_signals(request, checklist_id: int):
    return review_aids.signals(request.user, checklist_id)


@router.post("/{checklist_id}/items/{item_id}/verify", response=ItemOut)
def verify_item(request, checklist_id: int, item_id: int):
    return review_aids.verify_item(request.user, checklist_id, item_id)
```

La versión final de la API, con todos los routers del libro:

Archivo completo: `backend/config/api.py`

```python
from django.http import Http404
from ninja import NinjaAPI
from ninja.errors import AuthenticationError, HttpError, ValidationError

from accounts.api import router as auth_router
from accounts.auth import app_auth
from checklists.api import router as checklists_router
from checklists.history_api import router as history_router
from checklists.review_api import inbox_router, proposals_router
from checklists.review_api import router as review_router
from common.errors import ApiError
from jobs.api import router as jobs_router
from qc_templates.api import router as templates_router

api = NinjaAPI(title="KMV To-Do List", version="1", auth=app_auth)

api.add_router("/auth", auth_router)
api.add_router("/templates", templates_router)
api.add_router("/jobs", jobs_router)
api.add_router("/checklists", checklists_router)
api.add_router("/checklists", review_router)
api.add_router("/checklists", history_router)
api.add_router("/review", inbox_router)
api.add_router("/proposals", proposals_router)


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

## Paso 6: pruebas

Archivo completo: `backend/checklists/tests/test_signals.py`

```python
from datetime import UTC, datetime, timedelta

from django.test import SimpleTestCase, TestCase

from audit.services import find_bursts
from checklists import review, review_aids, services
from qc_templates.testing import published_template

from .helpers import ChecklistTestMixin

START = datetime(2026, 12, 2, 15, 0, tzinfo=UTC)


class FindBurstsTests(SimpleTestCase):
    def test_slow_marks_are_not_a_burst(self):
        points = [(START + timedelta(minutes=minute), minute) for minute in range(10)]
        self.assertEqual(find_bursts(points, count=10, seconds=120), [])

    def test_overlapping_windows_become_one_burst(self):
        points = [(START + timedelta(seconds=5 * n), n) for n in range(15)]
        bursts = find_bursts(points, count=10, seconds=120)
        self.assertEqual(len(bursts), 1)
        self.assertEqual(bursts[0]["item_ids"], list(range(15)))


class SignalsTests(ChecklistTestMixin, TestCase):
    def submitted(self, template):
        checklist = self.start(template=template)
        for item in checklist.items.all():
            services.mark_item(self.designer, checklist.id, item.id, "done")
        review.submit(self.designer, checklist.id)
        return checklist

    def test_ten_marks_in_a_minute_raise_an_alert(self):  # CA-01
        checklist = self.submitted(published_template(self.reviewer, items=10, name="Ten checks"))
        alerts = review_aids.signals(self.reviewer, checklist.id)["alerts"]
        self.assertEqual(alerts[0]["kind"], "rapid_marking")
        self.assertEqual(len(alerts[0]["item_ids"]), 10)

    def test_few_marks_raise_no_alert(self):
        checklist = self.submitted(self.template)
        self.assertEqual(review_aids.signals(self.reviewer, checklist.id)["alerts"], [])

    def test_verified_item_shows_who_and_when(self):  # CA-04
        checklist = self.submitted(self.template)
        item = review_aids.verify_item(self.reviewer, checklist.id, checklist.items.first().id)
        self.assertEqual(item.verified_by, self.reviewer)
        self.assertIsNotNone(item.verified_at)
        self.assertEqual(review_aids.signals(self.reviewer, checklist.id)["verified_items"], 1)
        self.client.force_login(self.reviewer)
        items = self.client.get(f"/api/checklists/{checklist.id}").json()["items"]
        shown = next(entry for entry in items if entry["id"] == item.id)
        self.assertEqual(shown["verified_by_name"], "revisor1")

    def test_designer_cannot_see_signals(self):
        checklist = self.submitted(self.template)
        self.assertApiError("REVIEWER_ONLY", review_aids.signals, self.designer, checklist.id)

    def test_history_is_in_lima_time(self):  # SPEC-05 point 2
        checklist = self.start()
        self.client.force_login(self.designer)
        events = self.client.get(f"/api/checklists/{checklist.id}/history").json()
        self.assertEqual(events[0]["action"], "created")
        self.assertTrue(events[0]["occurred_at"].endswith("-05:00"))
```

Ojo: aquí `UTC` viene de `datetime` (Python), no de `django.utils.timezone`. En las pruebas se arman fechas fijas en UTC; en `schemas.py` se usa el `timezone` de Django para convertirlas a hora de Lima.

```cmd
python manage.py test
```

Ahora corre todo: es el último capítulo de backend y nada de lo anterior debe haberse roto.

## Terminado cuando

- [ ] Todas las pruebas del proyecto en verde.
- [ ] En `/api/docs`, como `revisor1`: `GET /api/checklists/{id}/signals` y `POST .../verify` sobre un checklist enviado.
- [ ] SPEC-05 (CA-01 y CA-04), DA-06 con los valores elegidos, PEN-08, bitácora y commit.
- [ ] `python manage.py check`, `makemigrations --check --dry-run` y `test` pasan (definición de terminado de `docs/calidad/patrones-de-solucion.md`).
