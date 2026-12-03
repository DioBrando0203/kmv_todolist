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
