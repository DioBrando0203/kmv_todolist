import csv
import io
from pathlib import Path

from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from qc_templates import services
from qc_templates.models import Template, TemplateItem

COLUMNS = {"section", "text", "help_text", "kind", "required", "evidence_required"}
YES = {"sí", "si", "x", "1", "yes", "true"}
NO = {"", "no", "0", "false"}


def to_bool(value: str, line: int, column: str) -> bool:
    value = (value or "").strip().lower()
    if value in YES:
        return True
    if value in NO:
        return False
    raise CommandError(f"Line {line}: '{column}' must be sí or no, not '{value}'.")


def read_rows(path: Path) -> list[dict]:
    """Every check in the file, validated before touching the database."""
    try:
        text = path.read_text(encoding="utf-8-sig")
    except UnicodeDecodeError:
        raise CommandError("Save the file as 'CSV UTF-8' in Excel and try again.") from None
    header = text.split("\n", 1)[0]
    delimiter = ";" if header.count(";") > header.count(",") else ","
    reader = csv.DictReader(io.StringIO(text, newline=""), delimiter=delimiter)
    missing = COLUMNS - set(reader.fieldnames or [])
    if missing:
        raise CommandError(f"Missing columns: {', '.join(sorted(missing))}.")
    rows = []
    for line, row in enumerate(reader, start=2):
        section, check = (row["section"] or "").strip(), (row["text"] or "").strip()
        kind = (row["kind"] or "").strip().lower() or TemplateItem.Kind.CHECK
        if not section or not check:
            raise CommandError(f"Line {line}: 'section' and 'text' are required.")
        if len(section) > 200 or len(check) > 300:
            raise CommandError(f"Line {line}: section up to 200 characters, text up to 300.")
        if kind not in TemplateItem.Kind.values:
            raise CommandError(f"Line {line}: kind '{kind}' must be one of {', '.join(TemplateItem.Kind.values)}.")
        rows.append(
            {
                "section_title": section,
                "text": check,
                "help_text": (row["help_text"] or "").strip(),
                "kind": kind,
                "required": to_bool(row["required"], line, "required"),
                "evidence_required": to_bool(row["evidence_required"], line, "evidence_required"),
            }
        )
    return rows


class Command(BaseCommand):
    help = "Adds the checks of a CSV file to a template's draft. Publishing stays in the admin."

    def add_arguments(self, parser):
        parser.add_argument("template_name")
        parser.add_argument("csv_path", type=Path)

    def handle(self, template_name, csv_path, **options):
        if not csv_path.exists():
            raise CommandError(f"File not found: {csv_path}")
        rows = read_rows(csv_path)
        with transaction.atomic():
            template, created = Template.objects.get_or_create(name=template_name)
            draft = services.get_or_create_draft(template)
            for row in rows:
                services.add_item(draft, **row)
        verb = "Created" if created else "Updated"
        self.stdout.write(self.style.SUCCESS(f"{verb} {template} v{draft.number} (draft): {len(rows)} checks."))
