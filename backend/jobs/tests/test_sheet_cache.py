from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from threading import Barrier, Event
from types import SimpleNamespace
from unittest.mock import patch

from django.core.cache import cache
from django.test import SimpleTestCase, override_settings

from jobs.services import sheet_rows
from jobs.smartsheet.client import SmartsheetError


@override_settings(SMARTSHEET_CACHE_SECONDS=120)
class SheetCacheTests(SimpleTestCase):
    def setUp(self):
        cache.clear()
        self.sheet = SimpleNamespace(
            sheet_id="1001", updated_at=datetime(2026, 1, 1, tzinfo=timezone.utc),
            column_ids=lambda: ["11"],
        )

    def test_concurrent_requests_share_one_fetch(self):
        entered = Event()
        release = Event()
        start = Barrier(3)

        def fetch(*args):
            entered.set()
            self.assertTrue(release.wait(5))
            return [{"id": 1}]

        def read():
            start.wait()
            return sheet_rows(self.sheet)

        with patch("jobs.services.client.get_rows", side_effect=fetch) as get_rows:
            with ThreadPoolExecutor(max_workers=2) as executor:
                futures = [executor.submit(read) for _ in range(2)]
                start.wait()
                self.assertTrue(entered.wait(5))
                release.set()
                self.assertEqual([future.result(timeout=5) for future in futures], [[{"id": 1}]] * 2)
            self.assertEqual(get_rows.call_count, 1)

    def test_failed_fetch_can_be_retried(self):
        with patch("jobs.services.client.get_rows", side_effect=[SmartsheetError("down"), [{"id": 1}]]):
            with self.assertRaises(SmartsheetError):
                sheet_rows(self.sheet)
            self.assertEqual(sheet_rows(self.sheet), [{"id": 1}])
