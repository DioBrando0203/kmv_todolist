from django.db.models import Count, Q

from .models import Job


def qc_summaries(sheet_ids: set[str], row_ids: set[str]) -> dict:
    """Local QC state by (sheet_id, row_id): checklist, status and progress (SPEC-06 point 5)."""
    jobs = (
        Job.objects.filter(source_sheet_id__in=sheet_ids, source_row_id__in=row_ids)
        .select_related("checklist")
        .annotate(
            total=Count("checklist__items"),
            resolved=Count("checklist__items", filter=~Q(checklist__items__status="pending")),
        )
    )
    summaries = {}
    for job in jobs:
        checklist = getattr(job, "checklist", None)
        summaries[(job.source_sheet_id, job.source_row_id)] = {
            "job_id": job.id,
            "checklist_id": checklist.id if checklist else None,
            "status": checklist.status if checklist else None,
            "progress": round(100 * job.resolved / job.total) if job.total else 0,
        }
    return summaries
