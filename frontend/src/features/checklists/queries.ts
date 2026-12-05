import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'

import { api, pageQuery } from '../../api/client'
import { seg } from '../../api/shared'
import type { Checklist, HistoryEvent, Page, Signals, TemplateSummary, TemplateVersion } from '../../api/types'

// FA-13 keys: ['checklist', id] and its children (history, signals). Every write waits for Django
// and then refreshes the checklist, the job lists and the QC inbox (FA-16).
export const checklistKey = (id: number) => ['checklist', id] as const

export function checklistPath(id: number, rest = ''): string {
  return `/api/checklists/${seg(id)}${rest}`
}

export function useChecklist(id: number) {
  return useQuery({
    queryKey: checklistKey(id),
    queryFn: ({ signal }) => api.get<Checklist>(checklistPath(id), undefined, signal),
    staleTime: 0,
  })
}

export function refreshAfterWrite(client: QueryClient, id?: number) {
  return Promise.all([
    id === undefined ? undefined : client.invalidateQueries({ queryKey: checklistKey(id) }),
    client.invalidateQueries({ queryKey: ['jobs'] }),
    client.invalidateQueries({ queryKey: ['job'] }),
    client.invalidateQueries({ queryKey: ['review'] }),
  ])
}

/** A write on one checklist; each control keeps its own pending state and error (FA-16). */
export function useChecklistWrite<V>(id: number, write: (vars: V) => Promise<unknown>) {
  const client = useQueryClient()
  return useMutation({ mutationFn: write, onSuccess: () => refreshAfterWrite(client, id) })
}

export function useHistory(id: number, page: number) {
  return useQuery({
    queryKey: [...checklistKey(id), 'history', page],
    queryFn: ({ signal }) => api.get<Page<HistoryEvent>>(checklistPath(id, '/history/page'), pageQuery(page), signal),
    staleTime: 0,
  })
}

export function useSignals(id: number, enabled: boolean) {
  return useQuery({
    queryKey: [...checklistKey(id), 'signals'],
    queryFn: ({ signal }) => api.get<Signals>(checklistPath(id, '/signals'), undefined, signal),
    enabled,
    staleTime: 0,
  })
}

export function usePublishedTemplates() {
  return useQuery({
    queryKey: ['templates'],
    queryFn: ({ signal }) => api.get<TemplateSummary[]>('/api/templates', undefined, signal),
    select: (templates) => templates.filter((template) => template.current_version !== null),
  })
}

export function useCurrentVersion(templateId: number) {
  return useQuery({
    queryKey: ['templates', templateId, 'current'],
    queryFn: ({ signal }) => api.get<TemplateVersion>(`/api/templates/${seg(templateId)}/current`, undefined, signal),
  })
}

export function useStartChecklist() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (body: { sheet_id: string; row_id: string; template_id: number }) =>
      api.post<Checklist>('/api/checklists', body),
    onSuccess: () => refreshAfterWrite(client),
  })
}
