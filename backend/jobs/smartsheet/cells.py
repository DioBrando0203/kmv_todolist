from datetime import date


def cells_by_column(row: dict) -> dict[str, dict]:
    return {str(cell.get("columnId")): cell for cell in row.get("cells", [])}


def cell_text(cell: dict | None) -> str:
    if not cell:
        return ""
    value = cell.get("displayValue")
    if value is None:
        value = cell.get("value")
    return "" if value is None else str(value).strip()


def cell_date(cell: dict | None) -> date | None:
    value = (cell or {}).get("value")
    if not value:
        return None
    try:
        return date.fromisoformat(str(value)[:10])
    except ValueError:
        return None


def cell_people(cell: dict | None) -> list[dict]:
    """People in a cell as [{"email", "name"}]: contacts, multi-contacts, picklists or text."""
    if not cell:
        return []
    obj = cell.get("objectValue")
    kind = obj.get("objectType") if isinstance(obj, dict) else None
    if kind == "CONTACT":
        return [_contact(obj)]
    if kind == "MULTI_CONTACT":
        return [_contact(value) for value in obj.get("values", [])]
    if kind == "MULTI_PICKLIST":
        return [_named(value) for value in obj.get("values", []) if str(value).strip()]
    return [_named(part) for part in cell_text(cell).split(",") if part.strip()]


def _contact(value: dict) -> dict:
    return {"email": (value.get("email") or "").strip().lower(), "name": (value.get("name") or "").strip()}


def _named(value) -> dict:
    return {"email": "", "name": str(value).strip()}
