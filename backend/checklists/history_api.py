from ninja import Query, Router

from audit.services import checklist_events
from common.pagination import PageMetadata, PageQuery, page_of

from . import review_aids
from .permissions import visible_checklist
from .schemas import EventOut, ItemOut, SignalsOut

router = Router(tags=["history"])


@router.get("/{checklist_id}/history", response=list[EventOut])
def checklist_history(request, checklist_id: int):
    visible_checklist(request.user, checklist_id)
    return checklist_events(checklist_id)


class HistoryPageOut(PageMetadata):
    items: list[EventOut]


@router.get("/{checklist_id}/history/page", response=HistoryPageOut)
def checklist_history_page(request, checklist_id: int, query: Query[PageQuery]):
    visible_checklist(request.user, checklist_id)
    return page_of(checklist_events(checklist_id).order_by("-occurred_at", "-id"), query)


@router.get("/{checklist_id}/signals", response=SignalsOut)
def checklist_signals(request, checklist_id: int):
    return review_aids.signals(request.user, checklist_id)


@router.post("/{checklist_id}/items/{item_id}/verify", response=ItemOut)
def verify_item(request, checklist_id: int, item_id: int):
    return review_aids.verify_item(request.user, checklist_id, item_id)
