import json
from io import BytesIO
from unittest.mock import patch
from urllib.error import URLError
from urllib.parse import parse_qs, urlsplit

from django.contrib.auth.models import Group
from django.test import TestCase, override_settings
from django.urls import reverse

from accounts.models import SmartsheetAssigneeAlias, User


def sheet_mapping(sheet_id):
    return {
        "sheet_id": sheet_id,
        "project_column": "201",
        "title_column": "202",
        "date_column": "203",
        "status_column": "204",
        "assignee_columns": [
            {"id": "205", "kind": "contact"},
            {"id": "206", "kind": "text"},
        ],
    }


def contact(email, name):
    return {"objectType": "CONTACT", "name": name, "email": email}


def sheet_row(row_id, project="KMV-TEST-0001", contact_value=None, name=None):
    return {
        "id": row_id,
        "cells": [
            {"columnId": 201, "value": project, "objectValue": project},
            {"columnId": 202, "value": "Synthetic design"},
            {"columnId": 203, "value": "2026-12-18", "displayValue": "12/18/26"},
            {"columnId": 204, "value": "In progress"},
            {"columnId": 205, "objectValue": contact_value},
            {"columnId": 206, "value": name},
        ],
    }


def sheet_response(sheet_id, rows, total=None, omitted_column=None):
    return BytesIO(
        json.dumps(
            {
                "id": sheet_id,
                "name": "Synthetic source",
                "columns": [
                    {"id": column_id}
                    for column_id in range(201, 207)
                    if column_id != omitted_column
                ],
                "rows": rows,
                "totalRowCount": len(rows) if total is None else total,
            }
        ).encode()
    )


@override_settings(
    SMARTSHEET_ACCESS_TOKEN="synthetic-source-token",
    SMARTSHEET_SHEETS=json.dumps([sheet_mapping("101"), sheet_mapping("102")]),
)
class JobsApiTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.admin = User.objects.create_superuser(username="admin_test")
        cls.designer = User.objects.create_user(
            username="designer_test", email="persona1@example.com", first_name="Designer One"
        )
        cls.peer = User.objects.create_user(
            username="peer_test", email="persona2@example.com", first_name="Designer Two"
        )
        Group.objects.get(name="Designer").user_set.add(cls.designer, cls.peer)
        cls.unassigned = User.objects.create_user(username="unassigned_test", is_staff=True)

    def setUp(self):
        patcher = patch("smartsheet.client.build_opener")
        self.open_source = patcher.start().return_value.open
        self.addCleanup(patcher.stop)

    def get_source_fixture(self, sheet_id=101):
        first = contact("PERSONA1@example.com", "Designer One")
        second = contact("persona2@example.com", "Designer Two")
        multiple = {"objectType": "MULTI_CONTACT", "values": [first, second, first]}
        return sheet_response(
            sheet_id,
            [
                sheet_row(301, contact_value=multiple, name="Pending confirmation"),
                sheet_row(302, "KMV-TEST-0002", second),
            ],
        )

    def test_requires_session_and_a_browsing_role(self):
        self.assertEqual(self.client.get("/api/jobs").status_code, 401)
        self.client.force_login(self.unassigned)
        denied = self.client.get("/api/jobs")
        self.assertEqual(denied.status_code, 403)
        self.assertEqual(denied.json()["code"], "NO_ROLE")
        Group.objects.get(name="Reviewer").user_set.add(self.unassigned)
        self.assertEqual(self.client.get("/api/jobs").status_code, 403)
        self.open_source.assert_not_called()

    def test_list_filters_and_uses_only_configured_columns(self):
        self.client.force_login(self.admin)
        self.open_source.return_value = self.get_source_fixture()
        response = self.client.get(
            "/api/jobs",
            {
                "sheet_id": "101", "project": "test-0001", "assignee": "designer one",
                "date_from": "2026-12-18", "date_to": "2026-12-18", "status": "in progress",
            },
        )
        self.assertEqual(response.status_code, 200, response.content)
        result = response.json()
        self.assertEqual(result["total"], 1)
        job, = result["items"]
        self.assertEqual(job["id"], "101:301")
        self.assertEqual(job["sheet_name"], "Synthetic source")
        self.assertTrue(job["has_unresolved_assignee"])
        self.assertEqual(job["assignees"][-1]["alias_column_id"], "206")
        self.assertEqual(
            [assignee["user_id"] for assignee in job["assignees"]],
            [self.designer.pk, self.peer.pk, None],
        )
        self.assertNotContains(response, "persona1@example.com")
        request = self.open_source.call_args.args[0]
        query = parse_qs(urlsplit(request.full_url).query)
        self.assertEqual(query["columnIds"], ["201,202,203,204,205,206"])
        self.assertEqual(query["include"], ["objectValue"])
        self.assertEqual(request.method, "GET")

    def test_designer_access_is_consistent_in_list_and_detail(self):
        self.client.force_login(self.designer)
        self.open_source.side_effect = [
            self.get_source_fixture(),
            self.get_source_fixture(),
            self.get_source_fixture(),
        ]
        result = self.client.get("/api/jobs?sheet_id=101").json()
        self.assertEqual([job["id"] for job in result["items"]], ["101:301"])
        self.assertFalse(result["items"][0]["has_unresolved_assignee"])
        detail = self.client.get("/api/jobs/101:301")
        self.assertEqual(detail.status_code, 200)
        self.assertIsNone(detail.json()["checklist"])
        self.assertEqual(self.client.get("/api/jobs/101:302").status_code, 404)
        request = self.open_source.call_args.args[0]
        self.assertEqual(parse_qs(urlsplit(request.full_url).query)["rowIds"], ["302"])

    def test_text_alias_is_scoped_and_email_ambiguity_does_not_grant_access(self):
        self.client.force_login(self.designer)
        row = sheet_row(301, contact_value=contact(self.designer.email, "Designer One"), name="Legacy name")
        User.objects.create_user(username="duplicate_test", email=self.designer.email.upper())
        SmartsheetAssigneeAlias.objects.create(
            sheet_id="102", column_id="206", source_name="Legacy name", user=self.designer
        )
        self.open_source.side_effect = [sheet_response(101, [row]), sheet_response(101, [row])]
        self.assertEqual(self.client.get("/api/jobs/101:301").status_code, 404)
        SmartsheetAssigneeAlias.objects.create(
            sheet_id="101", column_id="206", source_name="LEGACY NAME", user=self.designer
        )
        self.assertEqual(self.client.get("/api/jobs/101:301").status_code, 200)

    def test_only_superusers_manage_aliases(self):
        self.client.force_login(self.unassigned)
        url = reverse("admin:accounts_smartsheetassigneealias_add")
        self.assertEqual(self.client.get(url).status_code, 403)
        self.client.force_login(self.admin)
        self.assertEqual(self.client.get(url).status_code, 200)

    @patch("smartsheet.client.PAGE_SIZE", 1)
    def test_source_pagination_and_response_pagination(self):
        self.client.force_login(self.admin)
        self.open_source.side_effect = [
            sheet_response(101, [sheet_row(301)], total=2),
            sheet_response(101, [sheet_row(302)], total=2),
        ]
        response = self.client.get("/api/jobs?sheet_id=101&limit=1&offset=1").json()
        self.assertEqual(response["total"], 2)
        self.assertEqual(response["items"][0]["id"], "101:302")
        pages = [
            parse_qs(urlsplit(call.args[0].full_url).query)["page"][0]
            for call in self.open_source.call_args_list
        ]
        self.assertEqual(pages, ["1", "2"])

    def test_source_failures_are_reported_without_upstream_details(self):
        self.client.force_login(self.admin)
        self.open_source.side_effect = [
            self.get_source_fixture(),
            URLError("internal source detail"),
            sheet_response(102, [], omitted_column=203),
        ]
        response = self.client.get("/api/jobs")
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.json()["partial"])
        failed = self.client.get("/api/jobs?sheet_id=102")
        self.assertEqual(failed.status_code, 502)
        self.assertEqual(failed.json()["code"], "SMARTSHEET_UNAVAILABLE")
        self.assertNotContains(failed, "internal source detail", status_code=502)
