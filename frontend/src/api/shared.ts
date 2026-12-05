import { useQuery } from '@tanstack/react-query'

import { api } from './client'
import type { SourceOverview } from './types'

// Queries used by more than one feature (FA-22): the configured sheets and the eligible accounts.
// Superuser only; the jobs filters use it for the sheet and assignee lists.
export const overviewKey = ['source-sheets', 'overview'] as const

export function useSourceOverview(enabled = true) {
  return useQuery({
    queryKey: overviewKey,
    queryFn: ({ signal }) => api.get<SourceOverview>('/api/source-sheets/overview', undefined, signal),
    enabled,
    staleTime: 5 * 60_000,
  })
}

/** Path segment for a Smartsheet ID or any other value: always a string, always encoded (FA-17). */
export function seg(value: string | number): string {
  return encodeURIComponent(String(value))
}
