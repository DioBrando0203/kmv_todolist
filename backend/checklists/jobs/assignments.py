from collections import Counter
from dataclasses import dataclass

from django.db.models.functions import Lower, Trim

from accounts.models import SmartsheetAssigneeAlias, User
from smartsheet.rows import Assignee, SourceJob


def normalize(value: str | None) -> str:
    return value.strip().lower() if value else ""


@dataclass(frozen=True)
class ResolvedAssignee:
    name: str | None
    user_id: int | None
    alias_column_id: str | None = None


@dataclass(frozen=True)
class AssignmentLookup:
    contacts: dict[str, User]
    aliases: dict[tuple[str, str, str], User]

    def resolve(self, job: SourceJob, assignee: Assignee) -> User | None:
        if assignee.kind == "contact":
            return self.contacts.get(normalize(assignee.email))
        return self.aliases.get((job.sheet_id, assignee.column_id, normalize(assignee.name)))


def load_assignments(jobs: list[SourceJob]) -> AssignmentLookup:
    emails = set()
    alias_sheets = set()
    for job in jobs:
        for assignee in job.assignees:
            if assignee.kind == "contact" and assignee.email:
                emails.add(normalize(assignee.email))
            if assignee.kind == "text":
                alias_sheets.add(job.sheet_id)

    users = list(
        User.objects.filter(is_active=True)
        .annotate(email_key=Lower(Trim("email")))
        .filter(email_key__in=emails)
    )
    email_counts = Counter(user.email_key for user in users)
    contacts = {user.email_key: user for user in users if email_counts[user.email_key] == 1}
    aliases = {
        (alias.sheet_id, alias.column_id, normalize(alias.source_name)): alias.user
        for alias in SmartsheetAssigneeAlias.objects.filter(
            sheet_id__in=alias_sheets, user__is_active=True
        ).select_related("user")
    }
    return AssignmentLookup(contacts, aliases)


def resolve_assignees(job: SourceJob, lookup: AssignmentLookup) -> list[ResolvedAssignee]:
    unique = {}
    for assignee in job.assignees:
        user = lookup.resolve(job, assignee)
        if user is not None:
            unique[("user", user.pk)] = ResolvedAssignee(
                user.get_full_name() or user.username, user.pk
            )
        else:
            alias_column_id = assignee.column_id if assignee.kind == "text" else None
            key = (assignee.kind, alias_column_id, normalize(assignee.email or assignee.name))
            unique.setdefault(key, ResolvedAssignee(assignee.name, None, alias_column_id))
    return list(unique.values())
