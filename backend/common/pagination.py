from django.core.paginator import Paginator
from ninja import Field, Schema


class PageQuery(Schema):
    page: int = Field(default=1, ge=1)
    page_size: int = Field(default=20, ge=1, le=100)


class PageMetadata(Schema):
    page: int
    page_size: int
    total: int
    total_pages: int


def page_of(rows, query):
    paginator = Paginator(rows, query.page_size)
    page = paginator.get_page(query.page)
    return {
        "items": list(page),
        "page": page.number,
        "page_size": query.page_size,
        "total": paginator.count,
        "total_pages": paginator.num_pages,
    }
