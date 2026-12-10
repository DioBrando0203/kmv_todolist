from unittest.mock import Mock, patch

from django.test import SimpleTestCase, override_settings

from jobs.smartsheet import client
from jobs.smartsheet.cells import cell_date, cell_people


def fake_response(data, status=200):
    return Mock(status_code=status, json=lambda: data)


@override_settings(SMARTSHEET_ACCESS_TOKEN="test-token", SMARTSHEET_API_URL="https://api.test/2.0")
class ClientTests(SimpleTestCase):
    @patch("jobs.smartsheet.client.httpx.Client.get")
    def test_asks_only_for_configured_columns(self, http_get):  # CA-06
        http_get.return_value = fake_response({"rows": [{"id": 1}], "totalRowCount": 1})
        self.assertEqual(client.get_rows("1001", ["11", "15"]), [{"id": 1}])
        params = http_get.call_args.kwargs["params"]
        self.assertEqual(params["columnIds"], "11,15")
        self.assertEqual(params["include"], "objectValue")

    @patch("jobs.smartsheet.client.httpx.Client.get")
    def test_reads_every_page(self, http_get):
        http_get.side_effect = [
            fake_response({"rows": [{"id": 1}], "totalRowCount": 2}),
            fake_response({"rows": [{"id": 2}], "totalRowCount": 2}),
        ]
        self.assertEqual(len(client.get_rows("1001", ["11"])), 2)

    @patch("jobs.smartsheet.client.httpx.Client.get")
    def test_single_row_is_requested_without_fetching_the_sheet(self, http_get):
        http_get.return_value = fake_response({"rows": [{"id": 1}], "totalRowCount": 1000})
        self.assertEqual(client.get_rows("1001", ["11"], row_id="1"), [{"id": 1}])
        self.assertEqual(http_get.call_count, 1)
        self.assertEqual(http_get.call_args.kwargs["params"]["rowIds"], "1")

    @patch("jobs.smartsheet.client.time.sleep")
    @patch("jobs.smartsheet.client.httpx.Client.get")
    def test_retries_server_errors_then_fails(self, http_get, sleep):
        http_get.return_value = fake_response({}, status=503)
        with self.assertLogs("jobs.smartsheet.client", "WARNING") as logs, self.assertRaises(client.SmartsheetError):
            client.get_rows("1001", ["11"])
        self.assertEqual(http_get.call_count, 3)
        self.assertIn("HTTP 503", logs.output[0])
        self.assertNotIn("test-token", logs.output[0])  # CA-06: never in logs

    @patch("jobs.smartsheet.client.httpx.put")
    def test_update_status_sends_only_the_target_cell(self, http_put):
        http_put.return_value = fake_response({})
        client.update_status("1001", "2", "13", "2. Design Needs QC")
        self.assertEqual(http_put.call_count, 1)
        self.assertEqual(http_put.call_args.kwargs["json"], [{"id": 2, "cells": [{"columnId": 13, "value": "2. Design Needs QC"}]}])

    @override_settings(SMARTSHEET_ACCESS_TOKEN="")
    def test_missing_token(self):
        with self.assertLogs("jobs.smartsheet.client", "ERROR"), self.assertRaises(client.SmartsheetError):
            client.get_columns("1001")


class CellTests(SimpleTestCase):
    def test_multi_contact_gives_lowercase_emails(self):
        cell = {"objectValue": {"objectType": "MULTI_CONTACT", "values": [
            {"objectType": "CONTACT", "email": "Persona1@Example.com", "name": "Persona Uno"},
            {"objectType": "CONTACT", "email": "persona2@example.com", "name": "Persona Dos"},
        ]}}
        emails = [person["email"] for person in cell_people(cell)]
        self.assertEqual(emails, ["persona1@example.com", "persona2@example.com"])

    def test_text_names_are_split_by_comma(self):
        names = [person["name"] for person in cell_people({"value": "Persona Uno, Persona Dos"})]
        self.assertEqual(names, ["Persona Uno", "Persona Dos"])

    def test_picklist_names(self):
        cell = {"objectValue": {"objectType": "MULTI_PICKLIST", "values": ["Persona Uno"]}}
        self.assertEqual(cell_people(cell), [{"email": "", "name": "Persona Uno"}])

    def test_date(self):
        self.assertEqual(str(cell_date({"value": "2026-12-10"})), "2026-12-10")
        self.assertIsNone(cell_date({"value": "not a date"}))
