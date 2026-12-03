from django.db import transaction

from .models import Event


def record_event(actor, entity, entity_id, action, data=None, checklist_id=None) -> Event:
    """Append a history entry inside the same transaction as the change (DJ-07)."""
    if not transaction.get_connection().in_atomic_block:
        raise RuntimeError("record_event() must be called inside transaction.atomic().")
    return Event.objects.create(
        actor=actor,
        entity=entity,
        entity_id=entity_id,
        action=action,
        data=data or {},
        checklist_id=checklist_id,
    )


def checklist_events(checklist_id: int):
    return Event.objects.filter(checklist_id=checklist_id).select_related("actor")
