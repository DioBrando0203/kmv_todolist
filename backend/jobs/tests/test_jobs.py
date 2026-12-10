from unittest.mock import patch

from django.contrib.auth.models import Group
from django.core.cache import cache
from django.test import TestCase
from django.utils import timezone

from accounts.roles import DESIGNER, REVIEWER
from checklists import services as checklist_services
from checklists.models import Checklist
from common.testing import make_user
from jobs.models import AssigneeLink
from jobs.smartsheet.client import SmartsheetError
from jobs.testing import SHEET_ID, make_row, make_sheet
from qc_templates.testing import published_template

ROWS = [
    make_row(1, contacts=["persona1"]),
    make_row(2, project="KMV-TEST-0002", contacts=["persona1", "persona2"], day="2026-12-20"),
    make_row(3, contacts=["persona2"], names="Persona Tres", day="2027-01-05"),
]


class JobApiTests(TestCase):
    def setUp(self):
        cache.clear()
        make_sheet()
        self.designer = make_user("persona1", DESIGNER)
        self.other = make_user("persona2", DESIGNER)
        self.admin = make_user("admin1", superuser=True)
        patcher = patch("jobs.smartsheet.client.get_rows", return_value=ROWS)
        self.get_rows = patcher.start()
        self.addCleanup(patcher.stop)

    def jobs(self, user, query=""):
        self.client.force_login(user)
        return self.client.get(f"/api/jobs{query}").json()

    def row_ids(self, user, query=""):
        return [job["row_id"] for job in self.jobs(user, query)["jobs"]]

    def test_designer_sees_only_linked_jobs(self):  # CA-02
        self.assertEqual(self.row_ids(self.designer), ["1", "2"])

    def test_row_with_two_contacts_appears_for_both(self):  # CA-03
        self.assertEqual(self.row_ids(self.other), ["2", "3"])

    def test_same_person_in_two_columns_counts_once(self):  # CA-03
        AssigneeLink.objects.create(
            name="persona uno", user=self.designer, confirmed_by=self.admin, confirmed_at=timezone.now()
        )
        self.get_rows.return_value = [make_row(4, contacts=["persona1"], names="Persona  Uno")]
        job = self.jobs(self.designer)["jobs"][0]
        self.assertEqual(len(job["assignees"]), 1)

    def test_unlinked_name_gives_no_access(self):  # CA-04
        job = {job["row_id"]: job for job in self.jobs(self.admin)["jobs"]}["3"]
        unresolved = [person["name"] for person in job["assignees"] if person["user_id"] is None]
        self.assertEqual(unresolved, ["Persona Tres"])

    def test_submitted_job_remains_visible_when_source_needs_qc(self):
        template = published_template(self.admin)
        from qc_templates.models import TemplateAssignment
        TemplateAssignment.objects.create(template=template)
        checklist = checklist_services.start_checklist(self.designer, SHEET_ID, "2", template.id)
        Checklist.objects.filter(pk=checklist.pk).update(status=Checklist.Status.SUBMITTED)
        cache.clear()
        self.get_rows.return_value = [make_row(2, project="KMV-TEST-0002", contacts=["persona1"], status="2. Design Needs QC")]
        self.assertEqual(self.row_ids(self.designer, "?qc=sent"), ["2"])
        self.client.force_login(self.designer)
        self.assertEqual(self.client.get(f"/api/jobs/{SHEET_ID}/2").status_code, 200)

    def test_designer_views_by_checklist_state(self):  # SPEC-06 CA-09
        template = published_template(self.admin)
        from qc_templates.models import TemplateAssignment
        TemplateAssignment.objects.create(template=template)
        checklist = checklist_services.start_checklist(self.designer, SHEET_ID, "2", template.id)
        self.assertEqual(self.row_ids(self.designer, "?qc=open"), ["1", "2"])
        Checklist.objects.filter(pk=checklist.pk).update(status=Checklist.Status.SUBMITTED)
        self.assertEqual(self.row_ids(self.designer, "?qc=open"), ["1"])
        self.assertEqual(self.row_ids(self.designer, "?qc=sent"), ["2"])
        Checklist.objects.filter(pk=checklist.pk).update(status=Checklist.Status.RETURNED)
        self.assertEqual(self.row_ids(self.designer, "?qc=returned"), ["2"])
        self.assertEqual(self.row_ids(self.designer, "?qc=sent"), [])
        self.assertEqual(self.row_ids(self.designer), ["1", "2"])

    def test_superuser_filters(self):  # CA-01
        self.assertEqual(self.row_ids(self.admin, "?project=0002"), ["2"])
        query = f"?assignee={self.other.id}&date_from=2026-12-01&date_to=2026-12-31"
        self.assertEqual(self.row_ids(self.admin, query), ["2"])

    def test_project_search_matches_title_and_tracking_with_permissions(self):
        self.assertEqual(self.row_ids(self.admin, '?project=synthetic%20JOB%202'), ['2'])
        self.assertEqual(self.row_ids(self.designer, '?project=0002'), ['2'])
        self.assertEqual(self.row_ids(self.designer, '?project=synthetic%20job%203'), [])

    def test_staff_can_filter_all_pending_jobs(self):
        staff = make_user("staff1")
        staff.is_staff = True
        staff.save(update_fields=["is_staff"])
        self.assertEqual(self.row_ids(staff, "?project=0002"), ["2"])
        self.assertEqual(self.client.get("/api/auth/me").json()["roles"], ["admin"])

    def test_reviewer_can_only_see_assigned_projects(self):
        self.designer.groups.add(Group.objects.get(name=REVIEWER))
        self.assertEqual(self.row_ids(self.designer), ["1", "2"])
        self.assertEqual(self.client.get(f"/api/jobs/{SHEET_ID}/3").status_code, 404)
        self.assertEqual(self.client.get("/api/review/inbox").status_code, 200)

    def test_detail_of_another_designer_job_is_404(self):  # CA-02
        self.client.force_login(self.designer)
        response = self.client.get(f"/api/jobs/{SHEET_ID}/3")
        self.assertEqual(response.status_code, 404)
        self.assertEqual(response.json()["code"], "JOB_NOT_FOUND")

    def test_detail_shows_source_sheet(self):  # CA-01
        self.client.force_login(self.designer)
        response = self.client.get(f"/api/jobs/{SHEET_ID}/1")
        self.assertEqual(response.json()["sheet_name"], "Synthetic sheet")

    def test_cold_detail_only_requests_one_row(self):
        self.client.force_login(self.designer)
        self.assertEqual(self.client.get(f"/api/jobs/{SHEET_ID}/1").status_code, 200)
        self.assertEqual(self.get_rows.call_args.kwargs["row_id"], "1")

    def test_smartsheet_failure_is_reported(self):  # CA-07
        self.get_rows.side_effect = SmartsheetError("down")
        data = self.jobs(self.designer)
        self.assertEqual(data["jobs"], [])
        self.assertEqual(data["unavailable_sheets"], ["Synthetic sheet"])

    def test_only_design_process_jobs_are_visible(self):
        self.get_rows.return_value = [
            make_row(1, contacts=["persona1"], status=" 2. design process "),
            make_row(2, contacts=["persona1"], status="DESIGN COMPLETED"),
            make_row(3, contacts=["persona1"], status=""),
        ]
        self.assertEqual(self.row_ids(self.designer), ["1"])
        self.assertEqual(self.row_ids(self.admin, "?status=DESIGN%20COMPLETED"), [])
        self.assertEqual(self.client.get(f"/api/jobs/{SHEET_ID}/2").status_code, 404)

    def test_inactive_rows_skip_assignee_resolution(self):
        self.get_rows.return_value = [
            make_row(1, contacts=["persona1"], status="2. Design Process"),
            make_row(2, contacts=["persona1"], status="COMPLETE"),
        ]
        from jobs.services import to_job_row

        with patch("jobs.services.to_job_row", wraps=to_job_row) as convert:
            self.assertEqual(self.row_ids(self.designer), ["1"])
        self.assertEqual(convert.call_count, 1)

    def test_rows_are_cached(self):
        self.jobs(self.designer)
        self.jobs(self.other)
        self.assertEqual(self.get_rows.call_count, 1)
