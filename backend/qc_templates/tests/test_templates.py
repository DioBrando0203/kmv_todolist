from django.test import TestCase

from accounts.roles import DESIGNER, REVIEWER
from audit.models import Event
from common.errors import ApiError
from common.testing import make_user
from qc_templates import services
from qc_templates.models import Template, TemplateItem
from qc_templates.testing import published_template


class TemplateServiceTests(TestCase):
    def setUp(self):
        self.reviewer = make_user("revisor1", REVIEWER)

    def test_publish_leaves_one_published_version(self):  # CA-01
        template = published_template(self.reviewer)
        services.publish(services.get_or_create_draft(template), self.reviewer)
        statuses = dict(template.versions.values_list("number", "status"))
        self.assertEqual(statuses, {1: "retired", 2: "published"})

    def test_published_items_are_locked(self):  # CA-02
        template = published_template(self.reviewer)
        item = TemplateItem.objects.filter(section__version__template=template).first()
        with self.assertRaises(ApiError) as caught:
            services.update_item(item, text="Changed")
        self.assertEqual(caught.exception.code, "TEMPLATE_VERSION_LOCKED")

    def test_empty_version_cannot_be_published(self):  # CA-04
        draft = services.get_or_create_draft(Template.objects.create(name="Empty"))
        with self.assertRaises(ApiError) as caught:
            services.publish(draft, self.reviewer)
        self.assertEqual(caught.exception.code, "TEMPLATE_VERSION_EMPTY")

    def test_publish_records_event(self):  # CA-05
        template = published_template(self.reviewer)
        version = template.versions.get()
        self.assertTrue(Event.objects.filter(action="published", entity_id=version.id).exists())

    def test_new_draft_copies_the_published_items(self):
        template = published_template(self.reviewer, items=3)
        draft = services.get_or_create_draft(template)
        self.assertEqual(draft.number, 2)
        self.assertEqual(TemplateItem.objects.filter(section__version=draft).count(), 3)


class TemplateApiTests(TestCase):
    def test_trial_template_is_available_on_a_fresh_database(self):
        template = services.active_templates().get(name="Prueba QC - Cotas y captura")
        version = services.published_version(template.id)
        self.assertIsNotNone(version)
        self.assertEqual(version.number, 1)
        items = version.sections.get().items
        self.assertEqual(
            list(items.values_list("text", "required", "evidence_required")),
            [("Verificar cotas", True, False), ("Adjuntar captura del plano", True, True)],
        )

    def test_current_version_has_sections_and_items(self):
        template = published_template(make_user("revisor1", REVIEWER), items=2)
        self.client.force_login(make_user("persona1", DESIGNER))
        response = self.client.get(f"/api/templates/{template.id}/current")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.json()["sections"][0]["items"]), 2)
        listing = self.client.get("/api/templates").json()
        self.assertEqual(next(row for row in listing if row["id"] == template.id)["current_version"], 1)
