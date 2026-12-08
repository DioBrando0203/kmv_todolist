import type { Job, JobList, PageMetadata } from '../../api/types'
import { useQuery } from '../../api/useQuery'

export function useJob(path: string, onExpired: () => void) {
  return useQuery<Job>(path, onExpired, true)
}

export function useJobPage(filters: string, page: number, onExpired: () => void) {
  const params = new URLSearchParams(filters)
  params.set('page', String(page))
  params.set('page_size', '20')
  return useQuery<JobList & PageMetadata>('/jobs/page?' + params, onExpired, true)
}
