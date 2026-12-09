from typing import Annotated

from ninja import Field, Query, Router, Schema

from common.pagination import PageMetadata, PageQuery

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


class OverviewOut(Schema):
    sheets: list[SheetOut]
    users: list[UserOut]


class PanelOut(OverviewOut):
    links: list[LinkOut]


class LinkPage(PageMetadata):
    items: list[LinkOut]


class ScanOut(Schema):
    unavailable: list[str]


class ConfirmIn(Schema):
    user_id: int


class ChangeIn(Schema):
    user_id: int | None


@router.get("", response=PanelOut)
def panel(request):
    return source_sheets.panel(request.user)


@router.get("/overview", response=OverviewOut)
def overview(request):
    return source_sheets.panel(request.user, include_links=False)


@router.get("/{sheet_id}/links/page", response=LinkPage)
def links(request, sheet_id: str, query: Query[PageQuery]):
    return source_sheets.link_page(request.user, sheet_id, query)


@router.post("/scan", response=ScanOut)
def scan(request):
    return source_sheets.scan(request.user)


@router.post("/links/{link_id}/confirm", response=LinkOut)
def confirm(request, link_id: int, payload: ConfirmIn):
    return source_sheets.confirm(request.user, link_id, payload.user_id)


@router.post("/links/{link_id}/change", response=LinkOut)
def change_assignee(request, link_id: int, payload: ChangeIn):
    return source_sheets.change_assignee(request.user, link_id, payload.user_id)


class CatalogQuery(PageQuery):
    search: str = Field(default="", max_length=120)


class CatalogSheet(Schema):
    sheet_id: str
    name: str
    configured: bool


class CatalogPage(PageMetadata):
    items: list[CatalogSheet]


ColumnId = Annotated[str, Field(pattern=r"^[0-9]{1,32}$")]
OptionalColumnId = Annotated[str, Field(pattern=r"^[0-9]{0,32}$")]


class MappingIn(Schema):
    name: str = Field(min_length=1, max_length=120)
    is_enabled: bool = True
    project_column_id: ColumnId
    title_column_id: ColumnId
    status_column_id: ColumnId
    date_column_id: OptionalColumnId = ""
    assignee_column_ids: list[ColumnId] = Field(min_length=1, max_length=20)


class MappingOut(SheetOut):
    project_column_id: str
    title_column_id: str
    status_column_id: str
    date_column_id: str
    assignee_column_ids: list[str]


class ColumnOut(Schema):
    id: str
    title: str
    kind: str


class ConfigurationOut(Schema):
    sheet_id: str
    name: str
    columns: list[ColumnOut]
    configuration: MappingOut | None


@router.get("/catalog", response=CatalogPage)
def catalog(request, query: Query[CatalogQuery]):
    return source_sheets.discover(request.user, query)


@router.get("/catalog/{sheet_id}", response=ConfigurationOut)
def sheet_configuration(request, sheet_id: str):
    return source_sheets.configuration(request.user, sheet_id)


@router.put("/catalog/{sheet_id}", response=MappingOut)
def configure_sheet(request, sheet_id: str, payload: MappingIn):
    return source_sheets.configure(request.user, sheet_id, payload.model_dump())


class WorkloadRow(Schema):
    sheet_id: str
    sheet_name: str
    user_id: int
    assignee: str
    pending: int


class WorkloadPage(PageMetadata):
    items: list[WorkloadRow]
    unavailable_sheets: list[str]


@router.get("/workload", response=WorkloadPage)
def workload(request, query: Query[PageQuery]):
    return source_sheets.pending_workload(request.user, query)
