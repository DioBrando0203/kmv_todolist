from .models import SourceSheet

SHEET_ID = "1001"
PROJECT, TITLE, STATUS, DATE, DESIGNERS, NAMES = "11", "12", "13", "14", "15", "16"


def make_sheet(**changes) -> SourceSheet:
    fields = {
        "sheet_id": SHEET_ID,
        "name": "Synthetic sheet",
        "project_column_id": PROJECT,
        "title_column_id": TITLE,
        "status_column_id": STATUS,
        "date_column_id": DATE,
        "assignee_column_ids": [DESIGNERS, NAMES],
    }
    fields.update(changes)
    return SourceSheet.objects.create(**fields)


def contact(username: str) -> dict:
    return {"objectType": "CONTACT", "email": f"{username}@example.com", "name": username.title()}


def make_row(row_id, project="KMV-TEST-0001", contacts=(), names="", status="DESIGN IN PROGRESS", day="2026-12-10"):
    """A Smartsheet row with synthetic data (DJ-12)."""
    people = {"objectType": "MULTI_CONTACT", "values": [contact(username) for username in contacts]}
    return {
        "id": row_id,
        "cells": [
            {"columnId": int(PROJECT), "value": project},
            {"columnId": int(TITLE), "value": f"Synthetic job {row_id}"},
            {"columnId": int(STATUS), "value": status},
            {"columnId": int(DATE), "value": day},
            {"columnId": int(DESIGNERS), "objectValue": people},
            {"columnId": int(NAMES), "value": names},
        ],
    }
