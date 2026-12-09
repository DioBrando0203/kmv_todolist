import { useQueryClient } from '@tanstack/react-query'
import { request } from '../../api/client'
import { refreshResources } from '../../api/invalidations'
import { useQuery } from '../../api/useQuery'
import type { AssigneeLink, CatalogSheet, Page, SheetConfiguration, SheetMapping, SourceSheetPanel } from '../../api/types'

export function useSourceOverview(onExpired: () => void) {
  return useQuery<SourceSheetPanel>('/source-sheets/overview', onExpired, true)
}

export function useSheetLinks(id: string, page: number, onExpired: () => void) {
  return useQuery<Page<AssigneeLink>>('/source-sheets/' + encodeURIComponent(id) + '/links/page?page=' + page, onExpired)
}

export function useSheetCatalog(search: string, page: number, onExpired: () => void) {
  const query = new URLSearchParams({ search, page: String(page) })
  return useQuery<Page<CatalogSheet>>('/source-sheets/catalog?' + query, onExpired)
}

export function useSheetMapping(id: string, onExpired: () => void) {
  const path = '/source-sheets/catalog/' + encodeURIComponent(id)
  const cache = useQueryClient()
  const query = useQuery<SheetConfiguration>(path, onExpired)
  async function save(payload: SheetMapping) {
    await request(path, { method: 'PUT', body: JSON.stringify(payload) })
    void refreshResources(cache, ['/source-sheets', '/jobs'])
  }
  return { ...query, save }
}

export function usePendingWorkload(page: number, onExpired: () => void) {
  return useQuery<Page<{
    sheet_id: string; sheet_name: string; user_id: number; assignee: string; pending: number
  }> & { unavailable_sheets: string[] }>('/source-sheets/workload?page=' + page, onExpired)
}

export function useScanAssignees() {
  const cache = useQueryClient()
  return async () => {
    const result = await request<{ unavailable: string[] }>('/source-sheets/scan', { method: 'POST' })
    void refreshResources(cache, ['/source-sheets'])
    return result
  }
}

export function useConfirmAssignee() {
  const cache = useQueryClient()
  return async (linkId: number, userId: number | null, confirmed: boolean) => {
    await request('/source-sheets/links/' + linkId + (confirmed ? '/change' : '/confirm'), {
      method: 'POST', body: JSON.stringify({ user_id: userId }),
    })
    void refreshResources(cache, ['/source-sheets', '/jobs'])
  }
}
