import type { Checklist, ChecklistItem, Page, TemplateSummary, TemplateVersion } from '../../api/types'
import { useQuery } from '../../api/useQuery'
import { useApiAction } from '../../api/useApiAction'

export function useChecklist(path: string, onExpired: () => void) {
  return useQuery<Checklist>(path, onExpired, true)
}

export function useAssignedTemplate(sheetId: string, rowId: string, onExpired: () => void) {
  const query = new URLSearchParams({ sheet_id: sheetId, row_id: rowId })
  return useQuery<{ template: TemplateSummary | null }>('/templates/assignment-for-job?' + query, onExpired)
}

export function usePublishedTemplates(onExpired: () => void) {
  return useQuery<TemplateSummary[]>('/templates', onExpired)
}

export function usePublishedVersion(id: number, onExpired: () => void) {
  return useQuery<TemplateVersion>('/templates/' + id + '/current', onExpired)
}

export function useChecklistEvents(path: string, page: number, onExpired: () => void) {
  return useQuery<Page<{ id: number; actor: string; action: string; occurred_at: string; data: { comments?: string } }>>(
    path + '/history/page?page=' + page, onExpired,
  )
}

export function useChecklistSignals(path: string, onExpired: () => void) {
  return useQuery<{
    alerts: { kind: string; item_ids: number[] }[]
    sample_item_ids: number[]
    verified_items: number
  }>(path + '/signals', onExpired)
}

export function useChecklistAction(onExpired: () => void, onSaved: () => void) {
  const { run, pending, error } = useApiAction(onExpired, onSaved)
  return {
    pending, error,
    start: (sheet_id: string, row_id: string) =>
      run('/checklists', 'POST', { sheet_id, row_id }),
    mark: (itemPath: string, status: ChecklistItem['status'], fields: object = {}) =>
      run(itemPath, 'PATCH', { status, ...fields }),
    verify: (itemPath: string) => run(itemPath + '/verify', 'POST'),
    addTask: (path: string, fields: object) => run(path + '/items', 'POST', fields),
    reorder: (path: string, item_ids: number[]) => run(path + '/items/reorder', 'POST', { item_ids }),
    submit: (path: string) => run(path + '/submit', 'POST'),
    decide: (path: string, decision: string, comments: FormDataEntryValue | null) =>
      run(path + '/review', 'POST', { decision, comments }),
    attach: (itemPath: string, payload: FormData) => run(itemPath + '/evidence', 'POST', payload),
    withdraw: (path: string, id: number, reason: FormDataEntryValue | null) =>
      run(path + '/evidence/' + id + '/withdraw', 'POST', { reason }),
  }
}
