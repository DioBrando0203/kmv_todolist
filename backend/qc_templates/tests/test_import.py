import io
import shutil
import tempfile
from pathlib import Path

from django.core.management import CommandError, call_command
from django.test import TestCase

from qc_templates.models import Template, TemplateItem

GOOD = (
    "section;text;help_text;kind;required;evidence_required\n"
    "Section A;Synthetic check 1;;check;sí;no\n"
    "Section A;Synthetic check 2;Synthetic help;file;si;x\n"
    "Section B;Synthetic check 3;;link;no;\n"
)


class ImportTemplateTests(TestCase):
    def csv_file(self, text: str) -> Path:
        folder = tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, folder, ignore_errors=True)
        path = Path(folder) / "template.csv"
        path.write_text(text, encoding="utf-8-sig")
        return path

    def test_imports_checks_into_a_draft(self):
        call_command("import_template", "QC general", self.csv_file(GOOD), stdout=io.StringIO())
        draft = Template.objects.get(name="QC general").versions.get()
        self.assertEqual(draft.status, "draft")
        items = TemplateItem.objects.filter(section__version=draft)
        self.assertEqual(items.count(), 3)
        self.assertEqual(draft.sections.count(), 2)
        second = items.get(text="Synthetic check 2")
        self.assertEqual((second.kind, second.required, second.evidence_required), ("file", True, True))

    def test_commas_work_too(self):
        text = "section,text,help_text,kind,required,evidence_required\nSection A,Synthetic check 1,,,no,no\n"
        call_command("import_template", "QC general", self.csv_file(text), stdout=io.StringIO())
        self.assertEqual(TemplateItem.objects.get(section__version__template__name="QC general").kind, "check")

    def test_bad_row_imports_nothing(self):
        text = GOOD + "Section B;Synthetic check 4;;video;sí;no\n"
        with self.assertRaisesMessage(CommandError, "Line 5"):
            call_command("import_template", "QC general", self.csv_file(text), stdout=io.StringIO())
        self.assertFalse(Template.objects.filter(name="QC general").exists())
