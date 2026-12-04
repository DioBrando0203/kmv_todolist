from django.db import migrations
from django.utils import timezone


def seed_trial_template(apps, schema_editor):
    database = schema_editor.connection.alias
    Template = apps.get_model("qc_templates", "Template")
    Version = apps.get_model("qc_templates", "TemplateVersion")
    Section = apps.get_model("qc_templates", "TemplateSection")
    Item = apps.get_model("qc_templates", "TemplateItem")

    template, created = Template.objects.using(database).get_or_create(
        name="Prueba QC - Cotas y captura",
        defaults={"description": "Plantilla de prueba para el flujo de control de calidad."},
    )
    if not created:
        return

    version = Version.objects.using(database).create(
        template=template, number=1, status="published", published_at=timezone.now()
    )
    section = Section.objects.using(database).create(version=version, title="Revisión del plano", order=1)
    Item.objects.using(database).bulk_create([
        Item(section=section, text="Verificar cotas", kind="check", required=True, order=1),
        Item(
            section=section, text="Adjuntar captura del plano", kind="file", required=True,
            evidence_required=True, order=2,
        ),
    ])


class Migration(migrations.Migration):
    dependencies = [("qc_templates", "0001_initial")]
    operations = [migrations.RunPython(seed_trial_template, migrations.RunPython.noop)]
