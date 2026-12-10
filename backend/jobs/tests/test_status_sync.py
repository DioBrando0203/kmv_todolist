from unittest.mock import patch

from django.core.cache import cache
from django.test import TestCase

from common.errors import ApiError
from jobs.models import Job
from jobs.status_sync import DESIGN, NEEDS_QC, sync_status
from jobs.smartsheet.client import SmartsheetError
from jobs.testing import SHEET_ID, make_row, make_sheet


class StatusSyncTests(TestCase):
    def setUp(self):
        cache.clear()
        self.sheet = make_sheet()
        self.job = Job.objects.create(source_sheet_id=SHEET_ID, source_row_id="1")

    @patch("jobs.status_sync.client.update_status")
    @patch("jobs.status_sync.client.get_rows")
    def test_send_checks_and_confirms_the_remote_value(self, get_rows, update):
        get_rows.side_effect = [[make_row(1, status=DESIGN)], [make_row(1, status=NEEDS_QC)]]
        sync_status(self.job, DESIGN, NEEDS_QC)
        update.assert_called_once_with(SHEET_ID, "1", self.sheet.status_column_id, NEEDS_QC)

    @patch("jobs.status_sync.client.update_status")
    @patch("jobs.status_sync.client.get_rows")
    def test_ambiguous_write_is_verified_before_success(self, get_rows, update):
        get_rows.side_effect = [[make_row(1, status=DESIGN)], [make_row(1, status=NEEDS_QC)]]
        update.side_effect = SmartsheetError("timeout")
        sync_status(self.job, DESIGN, NEEDS_QC)
        update.assert_called_once()

    @patch("jobs.status_sync.client.update_status")
    @patch("jobs.status_sync.client.get_rows")
    def test_failed_confirmation_or_conflicting_status_never_succeeds(self, get_rows, update):
        get_rows.side_effect = [[make_row(1, status=DESIGN)], [make_row(1, status=DESIGN)]]
        with self.assertRaises(ApiError) as failure:
            sync_status(self.job, DESIGN, NEEDS_QC)
        self.assertEqual(failure.exception.code, "SOURCE_STATUS_UNCONFIRMED")
        update.reset_mock()
        get_rows.side_effect = [[make_row(1, status="Other")]]
        with self.assertRaises(ApiError) as conflict:
            sync_status(self.job, DESIGN, NEEDS_QC)
        self.assertEqual(conflict.exception.code, "SOURCE_STATUS_CONFLICT")
        update.assert_not_called()

    @patch("jobs.status_sync.client.update_status")
    @patch("jobs.status_sync.client.get_rows")
    def test_return_updates_design_status_and_invalidates_cache(self, get_rows, update):
        key = f"smartsheet:{self.sheet.sheet_id}:{self.sheet.updated_at.timestamp()}"
        cache.set(key, ["stale"])
        get_rows.side_effect = [[make_row(1, status=NEEDS_QC)], [make_row(1, status=DESIGN)]]
        sync_status(self.job, NEEDS_QC, DESIGN)
        update.assert_called_once_with(SHEET_ID, "1", self.sheet.status_column_id, DESIGN)
        self.assertIsNone(cache.get(key))

    @patch("jobs.status_sync.client.update_status")
    @patch("jobs.status_sync.client.get_rows")
    def test_retry_after_confirmed_remote_write_does_not_write_again(self, get_rows, update):
        get_rows.return_value = [make_row(1, status=NEEDS_QC)]
        sync_status(self.job, DESIGN, NEEDS_QC)
        update.assert_not_called()

    @patch("jobs.status_sync.client.update_status")
    @patch("jobs.status_sync.client.get_rows")
    def test_disabled_sheet_never_writes(self, get_rows, update):
        self.sheet.is_enabled = False
        self.sheet.save()
        with self.assertRaises(ApiError) as failure:
            sync_status(self.job, DESIGN, NEEDS_QC)
        self.assertEqual(failure.exception.code, "SOURCE_STATUS_UNAVAILABLE")
        get_rows.assert_not_called()
        update.assert_not_called()
