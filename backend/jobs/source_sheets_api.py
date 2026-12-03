from ninja import Router, Schema

from . import source_sheets

router = Router(tags=["source sheets"])


class SheetOut(Schema):
    sheet_id: str
    name: str
    is_enabled: bool


class UserOut(Schema):
    id: int
    username: str
    full_name: str


class LinkOut(Schema):
    id: int
    name: str
    sheet_id: str
    column_id: str
    user_id: int | None
    confirmed: bool

    @staticmethod
    def resolve_confirmed(obj):
        return obj.user_id is not None and obj.confirmed_at is not None


class PanelOut(Schema):
    sheets: list[SheetOut]
    users: list[UserOut]
    links: list[LinkOut]


class ScanOut(Schema):
    unavailable: list[str]


class ConfirmIn(Schema):
    user_id: int


@router.get("", response=PanelOut)
def panel(request):
    return source_sheets.panel(request.user)


@router.post("/scan", response=ScanOut)
def scan(request):
    return source_sheets.scan(request.user)


@router.post("/links/{link_id}/confirm", response=LinkOut)
def confirm(request, link_id: int, payload: ConfirmIn):
    return source_sheets.confirm(request.user, link_id, payload.user_id)
