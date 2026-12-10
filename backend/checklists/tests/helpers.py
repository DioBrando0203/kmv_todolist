import shutil
import tempfile
from unittest.mock import patch

from django.core.cache import cache
from django.test import override_settings

from accounts.roles import DESIGNER, REVIEWER
from checklists import services
from common.errors import ApiError
from common.testing import make_user
from jobs.testing import SHEET_ID, make_row, make_sheet
from qc_templates.testing import published_template
from qc_templates.models import TemplateAssignment


class ChecklistTestMixin:
    """Synthetic designer, reviewer, published template and Smartsheet row (DJ-12)."""

    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        cls.media = tempfile.mkdtemp()
        cls.media_override = override_settings(MEDIA_ROOT=cls.media)
        cls.media_override.enable()

    @classmethod
    def tearDownClass(cls):
        cls.media_override.disable()
        shutil.rmtree(cls.media, ignore_errors=True)
        super().tearDownClass()

    def setUp(self):
        cache.clear()
        make_sheet()
        self.designer = make_user("persona1", DESIGNER)
        self.reviewer = make_user("revisor1", REVIEWER)
        self.template = published_template(self.reviewer, items=3)
        TemplateAssignment.objects.create(template=self.template)
        patcher = patch("jobs.smartsheet.client.get_rows", return_value=[make_row(1, contacts=["persona1"])])
        patcher.start()
        self.addCleanup(patcher.stop)
        status_patcher = patch('checklists.review.sync_status')
        self.sync_status = status_patcher.start()
        self.addCleanup(status_patcher.stop)

    def start(self, user=None, template=None):
        template = template or self.template
        TemplateAssignment.objects.update_or_create(sheet_id='', project_reference='', defaults={'template': template})
        return services.start_checklist(user or self.designer, SHEET_ID, "1", template.id)

    def assertApiError(self, code, function, *args, **kwargs):
        with self.assertRaises(ApiError) as caught:
            function(*args, **kwargs)
        self.assertEqual(caught.exception.code, code)
        return caught.exception
