from .models import Job


def qc_summaries(sheet_ids: set[str], row_ids: set[str]) -> dict:
    """Local QC state by (sheet_id, row_id). Chapter 09 adds the checklist data."""
    jobs = Job.objects.filter(source_sheet_id__in=sheet_ids, source_row_id__in=row_ids)
    return {
        (job.source_sheet_id, job.source_row_id): {
            "job_id": job.id,
            "checklist_id": None,
            "status": None,
            "progress": 0,
        }
        for job in jobs
    }
