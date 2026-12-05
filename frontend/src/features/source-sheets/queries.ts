import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { api, pageQuery } from '../../api/client'
import { overviewKey, seg } from '../../api/shared'
import type { AssigneeLink, CatalogSheet, Page, SheetConfiguration, SheetMapping, WorkloadRow } from '../../api/types'

// Superuser panel of SPEC-08. FA-13 keys live under ['source-sheets', ...]; saving a sheet or a link
// also refreshes the jobs, because what Django reads from Smartsheet changes.
const BASE = '/api/source-sheets'

function useRefreshSources() {
  const client = useQueryClient()
  return () =>
    Promise.all([
      client.invalidateQueries({ queryKey: ['source-sheets'] }),
      client.invalidateQueries({ queryKey: overviewKey }),
      client.invalidateQueries({ queryKey: ['jobs'] }),
    ])
}

export function useLinks(sheetId: string, page: number) {
  return useQuery({
    queryKey: ['source-sheets', 'links', sheetId, page],
    queryFn: ({ signal }) => api.get<Page<AssigneeLink>>(`${BASE}/${seg(sheetId)}/links/page`, pageQuery(page), signal),
    enabled: sheetId !== '',
    placeholderData: keepPreviousData,
  })
}

export function useConfirmLink() {
  const refresh = useRefreshSources()
  return useMutation({
    mutationFn: ({ linkId, userId }: { linkId: number; userId: number }) =>
      api.post<AssigneeLink>(`${BASE}/links/${seg(linkId)}/confirm`, { user_id: userId }),
    onSuccess: refresh,
  })
}

export function useScan() {
  const refresh = useRefreshSources()
  return useMutation({
    mutationFn: () => api.post<{ unavailable: string[] }>(`${BASE}/scan`),
    onSuccess: refresh,
  })
}

export function useCatalog(search: string, page: number) {
  return useQuery({
    queryKey: ['source-sheets', 'catalog', search, page],
    queryFn: ({ signal }) => api.get<Page<CatalogSheet>>(`${BASE}/catalog`, pageQuery(page, { search }), signal),
    placeholderData: keepPreviousData,
  })
}

export function useSheetConfiguration(sheetId: string) {
  return useQuery({
    queryKey: ['source-sheets', 'catalog', 'sheet', sheetId],
    queryFn: ({ signal }) => api.get<SheetConfiguration>(`${BASE}/catalog/${seg(sheetId)}`, undefined, signal),
  })
}

export function useSaveMapping(sheetId: string) {
  const refresh = useRefreshSources()
  return useMutation({
    mutationFn: (mapping: SheetMapping) => api.put(`${BASE}/catalog/${seg(sheetId)}`, mapping),
    onSuccess: refresh,
  })
}

export function useWorkload(page: number) {
  return useQuery({
    queryKey: ['source-sheets', 'workload', page],
    queryFn: ({ signal }) =>
      api.get<Page<WorkloadRow> & { unavailable_sheets: string[] }>(`${BASE}/workload`, pageQuery(page), signal),
    placeholderData: keepPreviousData,
  })
}
