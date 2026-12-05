import { keepPreviousData, useQuery } from '@tanstack/react-query'

import { api, pageQuery } from '../../api/client'
import { seg } from '../../api/shared'
import type { Job, JobFilters, JobPage } from '../../api/types'

// FA-13 keys: ['jobs', ...] for lists and ['job', sheetId, rowId] for one row. The previous page stays
// on screen while the next one loads, so the table does not jump (SPEC-07 CA-05).
export function useJobPage(filters: JobFilters, page: number, enabled = true) {
  return useQuery({
    queryKey: ['jobs', 'page', filters, page],
    queryFn: ({ signal }) => api.get<JobPage>('/api/jobs/page', pageQuery(page, { ...filters }), signal),
    placeholderData: keepPreviousData,
    enabled,
  })
}

export function useJob(sheetId: string, rowId: string) {
  return useQuery({
    queryKey: ['job', sheetId, rowId],
    queryFn: ({ signal }) => api.get<Job>(`/api/jobs/${seg(sheetId)}/${seg(rowId)}`, undefined, signal),
  })
}
