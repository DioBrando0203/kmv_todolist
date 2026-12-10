from ninja import Query, Router

from common.pagination import PageMetadata, PageQuery, page_of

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


class InboxPageOut(PageMetadata):
    items: list[InboxItemOut]


@inbox_router.get("/inbox/page", response=InboxPageOut)
def review_inbox_page(request, query: Query[PageQuery]):
    return page_of(review.inbox(request.user), query)


@inbox_router.get("/in-progress/page", response=InboxPageOut)
def review_in_progress_page(request, query: Query[PageQuery]):
    return page_of(review.in_progress(request.user), query)


@proposals_router.get("", response=list[ProposalOut])
def list_proposals(request):
    return review.pending_proposals(request.user)


@proposals_router.post("/{proposal_id}/promote", response=ProposalOut)
def promote_proposal(request, proposal_id: int):
    return review.decide_proposal(request.user, proposal_id, accept=True)


@proposals_router.post("/{proposal_id}/reject", response=ProposalOut)
def reject_proposal(request, proposal_id: int):
    return review.decide_proposal(request.user, proposal_id, accept=False)
