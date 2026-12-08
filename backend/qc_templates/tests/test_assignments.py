from unittest.mock import patch
from types import SimpleNamespace

from django.test import TestCase

from accounts.roles import DESIGNER, REVIEWER
from common.testing import make_user
from jobs.testing import SHEET_ID, make_sheet
from qc_templates.assignments import resolve
from qc_templates.models import TemplateAssignment
from qc_templates.testing import published_template


class TemplateAssignmentTests(TestCase):
    def setUp(self):
        make_sheet()
        self.reviewer = make_user("reviewer1", REVIEWER)
        self.designer = make_user("persona1", DESIGNER)
        self.general = published_template(self.reviewer, name="General")
        self.sheet = published_template(self.reviewer, name="Sheet")
        self.project = published_template(self.reviewer, name="Project")

    def test_reviewer_assigns_and_specific_scope_wins(self):
        self.client.force_login(self.reviewer)
        path = "/api/templates/assignments"
        for template, sheet, project in [(self.general, "", ""), (self.sheet, SHEET_ID, ""),
                                          (self.project, SHEET_ID, "KMV-TEST-0001")]:
            response = self.client.post(path, {"template_id": template.id, "sheet_id": sheet,
                                               "project_reference": project}, content_type="application/json")
            self.assertEqual(response.status_code, 200)
        self.assertEqual(resolve(SHEET_ID, "kmv-test-0001"), self.project)
        self.assertEqual(resolve(SHEET_ID, "other"), self.sheet)
        self.assertEqual(resolve("other-sheet", "other"), self.general)
        self.assertEqual(self.client.get(path).status_code, 200)
        self.client.force_login(self.designer)
        self.assertEqual(self.client.get(path).status_code, 403)
        self.assertEqual(self.client.post(path, {"template_id": self.general.id}, content_type="application/json").status_code, 403)

    @patch("qc_templates.api.get_job")
    def test_designer_sees_assigned_template_for_authorized_job(self, get_job):
        get_job.return_value = SimpleNamespace(project="KMV-TEST-0001")
        TemplateAssignment.objects.create(template=self.general)
        self.client.force_login(self.designer)
        response = self.client.get(f"/api/templates/assignment-for-job?sheet_id={SHEET_ID}&row_id=1")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["template"]["id"], self.general.id)
        get_job.assert_called_once()

    def test_invalid_or_unpublished_scopes_do_not_assign(self):
        self.client.force_login(self.reviewer)
        response = self.client.post("/api/templates/assignments", {"template_id": self.general.id,
                                    "project_reference": "KMV-TEST-0001"}, content_type="application/json")
        self.assertEqual(response.status_code, 400)
        self.assertFalse(TemplateAssignment.objects.exists())
