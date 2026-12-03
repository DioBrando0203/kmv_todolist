# 10 Envío y revisión de QC (SPEC-04)

Objetivo: enviar el checklist a QC sólo si está completo, que el revisor lo apruebe o lo devuelva, y que los ítems propuestos lleguen a un borrador de la plantilla.

## Spec primero

Lee SPEC-04, MD-13, MD-14, MD-16 a MD-18 y RQ-09. Criterios: CA-01 `CHECKLIST_NOT_SUBMITTABLE` con la lista de faltantes, CA-02 `SELF_REVIEW_FORBIDDEN`, CA-03 `REVIEW_COMMENTS_REQUIRED`, CA-04 dos rondas, CA-05 aprobado bloqueado, CA-06 aceptar una propuesta no cambia la versión publicada.

## El flujo

```text
Diseñador                               Revisor de QC
   │ POST /checklists/{id}/submit
   │   ¿obligatorios resueltos? ¿N/A con motivo? ¿evidencia vigente?  (MD-16)
   │   no → 400 CHECKLIST_NOT_SUBMITTABLE + lista
   │   sí → submitted ──────────────────────► GET /review/inbox (más antiguo primero, sin los suyos)
   │                                            POST /checklists/{id}/review
   │                                              ¿es suyo? → 403 SELF_REVIEW_FORBIDDEN (RQ-09)
   │                                              approved → fin, sólo lectura
   │◄───────────── returned (comentarios obligatorios), ronda + 1
   │ corrige y vuelve a enviar
```

## Paso 1: las reglas de revisión

Archivo completo: `backend/checklists/review.py`

```python
from django.db import transaction
from django.utils import timezone

from audit.models import Event
from audit.services import record_event
from common.errors import ApiError
from qc_templates import services as template_services

from .models import Checklist, ChecklistItem, ItemProposal, Review
from .permissions import ensure_reviewer, own_checklist

Status = ChecklistItem.Status


def missing_for_submit(checklist: Checklist) -> list[dict]:
    """Items that block the submission (MD-16)."""
    missing = []
    for item in checklist.items.prefetch_related("evidence"):
        if item.required and item.status == Status.PENDING:
            reason = "pending"
        elif item.status == Status.NOT_APPLICABLE and not item.na_reason:
            reason = "na_reason_missing"
        elif item.status == Status.DONE and item.evidence_required and all(
            evidence.is_withdrawn for evidence in item.evidence.all()
        ):
            reason = "evidence_missing"
        else:
            continue
        missing.append({"item_id": item.id, "text": item.text, "reason": reason})
    return missing


@transaction.atomic
def submit(user, checklist_id: int) -> Checklist:
    checklist = own_checklist(user, checklist_id)
    missing = missing_for_submit(checklist)
    if missing:
        raise ApiError(400, "CHECKLIST_NOT_SUBMITTABLE", "Some items are not ready.", {"items": missing})
    checklist.status = Checklist.Status.SUBMITTED
    checklist.submitted_at = timezone.now()
    checklist.save()
    data = {"round": checklist.review_round}
    record_event(user, Event.Entity.CHECKLIST, checklist.id, "submitted", data, checklist.id)
    return checklist


def inbox(user):
    """Submitted checklists, oldest first, without the reviewer's own (SPEC-04 point 2)."""
    ensure_reviewer(user)
    return (
        Checklist.objects.filter(status=Checklist.Status.SUBMITTED)
        .exclude(owner=user)
        .select_related("job", "owner")
        .order_by("submitted_at")
    )


def _checklist_for_review(user, checklist_id: int) -> Checklist:
    ensure_reviewer(user)
    checklist = Checklist.objects.select_for_update().filter(pk=checklist_id).first()
    if checklist is None:
        raise ApiError(404, "CHECKLIST_NOT_FOUND", "Checklist not found.")
    if checklist.owner_id == user.id:
        raise ApiError(403, "SELF_REVIEW_FORBIDDEN", "Nobody can review their own checklist (RQ-09).")
    if checklist.status != Checklist.Status.SUBMITTED:
        raise ApiError(409, "CHECKLIST_NOT_SUBMITTED", "Only submitted checklists can be reviewed.")
    return checklist


@transaction.atomic
def decide(user, checklist_id: int, decision: str, comments: str = "") -> Review:
    checklist = _checklist_for_review(user, checklist_id)
    comments = comments.strip()
    if decision == Review.Decision.RETURNED and not comments:
        raise ApiError(400, "REVIEW_COMMENTS_REQUIRED", "Write what the designer must fix.")
    review = Review.objects.create(
        checklist=checklist, reviewer=user, round=checklist.review_round, decision=decision, comments=comments
    )
    checklist.reviewer = user
    checklist.reviewed_at = review.decided_at
    if decision == Review.Decision.APPROVED:
        checklist.status = Checklist.Status.APPROVED
    else:
        checklist.status = Checklist.Status.RETURNED
        checklist.review_round += 1
    checklist.save()
    data = {"round": review.round, "comments": comments}
    record_event(user, Event.Entity.REVIEW, review.id, decision, data, checklist.id)
    return review


def pending_proposals(user):
    ensure_reviewer(user)
    return (
        ItemProposal.objects.filter(status=ItemProposal.Status.PENDING)
        .select_related("checklist_item", "proposed_by")
        .order_by("created_at")
    )


@transaction.atomic
def decide_proposal(user, proposal_id: int, accept: bool) -> ItemProposal:
    """Accepting copies the item into the template's draft; publishing stays manual (SPEC-02)."""
    ensure_reviewer(user)
    proposal = (
        ItemProposal.objects.select_for_update(of=("self",))
        .select_related("checklist_item", "target_template")
        .filter(pk=proposal_id, status=ItemProposal.Status.PENDING)
        .first()
    )
    if proposal is None:
        raise ApiError(404, "PROPOSAL_NOT_FOUND", "Proposal not found or already decided.")
    item = proposal.checklist_item
    if accept:
        draft = template_services.get_or_create_draft(proposal.target_template)
        template_services.add_item(
            draft,
            item.section_title,
            item.text,
            required=item.required,
            evidence_required=item.evidence_required,
            help_text=item.help_text,
        )
    proposal.status = ItemProposal.Status.ACCEPTED if accept else ItemProposal.Status.REJECTED
    proposal.decided_by = user
    proposal.decided_at = timezone.now()
    proposal.save()
    data = {"text": item.text}
    record_event(user, Event.Entity.PROPOSAL, proposal.id, proposal.status, data, item.checklist_id)
    return proposal
```

Aprende:

- `all(...)` sobre una lista vacía es `True`: un ítem sin ninguna evidencia también cuenta como "falta evidencia".
- `submit` reutiliza `own_checklist`, que ya exige dueño y estado editable. Un checklist `approved` no se puede reenviar.
- `exclude(owner=user)` saca de la bandeja los checklists propios, y `_checklist_for_review` lo vuelve a revisar en el backend (DJ-05). Que algo no se muestre no significa que esté prohibido.

## Paso 2: schemas nuevos

Agrega al final de `backend/checklists/schemas.py`:

```python
class ReviewIn(Schema):
    decision: Literal["approved", "returned"]
    comments: str = ""


class ReviewOut(Schema):
    id: int
    round: int
    decision: str
    comments: str
    reviewer_id: int
    decided_at: datetime


class InboxItemOut(Schema):
    id: int
    title: str
    project: str
    owner: str
    submitted_at: datetime | None
    review_round: int

    @staticmethod
    def resolve_title(obj):
        return obj.job.title

    @staticmethod
    def resolve_project(obj):
        return obj.job.project_reference

    @staticmethod
    def resolve_owner(obj):
        return obj.owner.get_full_name() or obj.owner.username


class ProposalOut(Schema):
    id: int
    status: str
    text: str
    section_title: str
    proposed_by: str
    checklist_id: int
    target_template_id: int
    created_at: datetime

    @staticmethod
    def resolve_text(obj):
        return obj.checklist_item.text

    @staticmethod
    def resolve_section_title(obj):
        return obj.checklist_item.section_title

    @staticmethod
    def resolve_proposed_by(obj):
        return obj.proposed_by.username

    @staticmethod
    def resolve_checklist_id(obj):
        return obj.checklist_item.checklist_id
```

No necesitas imports nuevos: `Literal`, `datetime` y `Schema` ya están arriba.

## Paso 3: rutas

Archivo completo: `backend/checklists/review_api.py`

```python
from ninja import Router

from . import review
from .schemas import ChecklistOut, InboxItemOut, ProposalOut, ReviewIn, ReviewOut
from .services import load_checklist

router = Router(tags=["review"])
inbox_router = Router(tags=["review"])
proposals_router = Router(tags=["review"])


@router.post("/{checklist_id}/submit", response=ChecklistOut)
def submit_checklist(request, checklist_id: int):
    review.submit(request.user, checklist_id)
    return load_checklist(checklist_id)


@router.post("/{checklist_id}/review", response=ReviewOut)
def review_checklist(request, checklist_id: int, payload: ReviewIn):
    return review.decide(request.user, checklist_id, payload.decision, payload.comments)


@inbox_router.get("/inbox", response=list[InboxItemOut])
def review_inbox(request):
    return review.inbox(request.user)


@proposals_router.get("", response=list[ProposalOut])
def list_proposals(request):
    return review.pending_proposals(request.user)


@proposals_router.post("/{proposal_id}/promote", response=ProposalOut)
def promote_proposal(request, proposal_id: int):
    return review.decide_proposal(request.user, proposal_id, accept=True)


@proposals_router.post("/{proposal_id}/reject", response=ProposalOut)
def reject_proposal(request, proposal_id: int):
    return review.decide_proposal(request.user, proposal_id, accept=False)
```

Aprende: un archivo de rutas por tema mantiene cada archivo corto (DJ-02). Varios routers pueden montarse con el mismo prefijo `/checklists`.

En `backend/config/api.py` agrega:

```python
from checklists.review_api import inbox_router, proposals_router
from checklists.review_api import router as review_router
```

```python
api.add_router("/checklists", review_router)
api.add_router("/review", inbox_router)
api.add_router("/proposals", proposals_router)
```

## Paso 4: pruebas

Archivo completo: `backend/checklists/tests/test_review.py`

```python
from django.contrib.auth.models import Group
from django.test import TestCase

from accounts.roles import REVIEWER
from checklists import review, services
from checklists.models import ItemProposal, Review
from qc_templates.models import TemplateItem

from .helpers import ChecklistTestMixin


class ReviewTests(ChecklistTestMixin, TestCase):
    def ready_checklist(self):
        checklist = self.start()
        for item in checklist.items.all():
            services.mark_item(self.designer, checklist.id, item.id, "done")
        return checklist

    def test_submit_with_pending_items_lists_them(self):  # CA-01
        checklist = self.start()
        error = self.assertApiError("CHECKLIST_NOT_SUBMITTABLE", review.submit, self.designer, checklist.id)
        self.assertEqual([item["reason"] for item in error.details["items"]], ["pending"] * 3)

    def test_withdrawn_evidence_blocks_submit(self):  # MD-16
        checklist = self.ready_checklist()
        item = checklist.items.first()
        evidence = services.add_evidence(self.designer, checklist.id, item.id, "note", note="Synthetic note")
        item.evidence_required = True
        item.save()
        services.withdraw_evidence(self.designer, checklist.id, evidence.id, "Synthetic: wrong capture")
        error = self.assertApiError("CHECKLIST_NOT_SUBMITTABLE", review.submit, self.designer, checklist.id)
        self.assertEqual(error.details["items"][0]["reason"], "evidence_missing")

    def test_reviewer_cannot_review_own_checklist(self):  # CA-02, DA-07
        self.designer.groups.add(Group.objects.get(name=REVIEWER))
        checklist = self.ready_checklist()
        review.submit(self.designer, checklist.id)
        self.client.force_login(self.designer)
        url = f"/api/checklists/{checklist.id}/review"
        response = self.client.post(url, {"decision": "approved"}, content_type="application/json")
        self.assertEqual(response.status_code, 403)
        self.assertEqual(response.json()["code"], "SELF_REVIEW_FORBIDDEN")
        self.assertEqual(list(review.inbox(self.designer)), [])

    def test_return_needs_comments(self):  # CA-03
        checklist = self.ready_checklist()
        review.submit(self.designer, checklist.id)
        self.assertApiError("REVIEW_COMMENTS_REQUIRED", review.decide, self.reviewer, checklist.id, "returned")

    def test_return_and_resubmit_makes_two_rounds(self):  # CA-04
        checklist = self.ready_checklist()
        review.submit(self.designer, checklist.id)
        review.decide(self.reviewer, checklist.id, "returned", "Synthetic note: rename the layers.")
        review.submit(self.designer, checklist.id)
        review.decide(self.reviewer, checklist.id, "approved")
        rounds = list(Review.objects.filter(checklist=checklist).values_list("round", "decision"))
        self.assertEqual(rounds, [(1, "returned"), (2, "approved")])

    def test_approved_checklist_is_locked(self):  # CA-05
        checklist = self.ready_checklist()
        review.submit(self.designer, checklist.id)
        review.decide(self.reviewer, checklist.id, "approved")
        item = checklist.items.first()
        self.assertApiError("CHECKLIST_LOCKED", services.mark_item, self.designer, checklist.id, item.id, "pending")
        self.assertApiError("CHECKLIST_LOCKED", review.submit, self.designer, checklist.id)

    def test_accepted_proposal_goes_to_a_draft(self):  # CA-06
        checklist = self.start()
        services.add_item(self.designer, checklist.id, "Extra", "Synthetic proposed check", propose=True)
        review.decide_proposal(self.reviewer, ItemProposal.objects.get().id, accept=True)
        published = self.template.versions.get(status="published")
        draft = self.template.versions.get(status="draft")
        self.assertEqual(TemplateItem.objects.filter(section__version=published).count(), 3)
        self.assertTrue(TemplateItem.objects.filter(section__version=draft, text="Synthetic proposed check").exists())

    def test_inbox_shows_submitted_checklists(self):
        checklist = self.ready_checklist()
        review.submit(self.designer, checklist.id)
        self.client.force_login(self.reviewer)
        inbox = self.client.get("/api/review/inbox").json()
        self.assertEqual([entry["id"] for entry in inbox], [checklist.id])
        self.assertEqual(inbox[0]["owner"], "persona1")
```

```cmd
python manage.py test checklists
```

## Terminado cuando

- [ ] Pruebas en verde; CA-01 a CA-06 de SPEC-04 cubiertos.
- [ ] Probaste en `/api/docs`: enviar, ver la bandeja como `revisor1`, devolver con comentario, reenviar y aprobar.
- [ ] DA-07 anotada: una persona con ambos grupos no ve ni revisa lo suyo.
- [ ] SPEC-04, PEN-07, bitácora y commit.
