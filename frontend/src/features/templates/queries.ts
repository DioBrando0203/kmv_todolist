import { request } from '../../api/client'
import { useApiAction } from '../../api/useApiAction'
import { useQuery } from '../../api/useQuery'
import type { TemplateSummary, TemplateVersion } from '../../api/types'

export function useTemplates(onExpired: () => void) {
  return useQuery<TemplateSummary[]>('/templates', onExpired, true)
}

export function useDraft(id: number, onExpired: () => void) {
  return useQuery<TemplateVersion>('/templates/drafts/' + id, onExpired, true)
}

export function openTemplateDraft(id: number) {
  return request<TemplateVersion>('/templates/' + id + '/draft', { method: 'POST' })
}


export function useTemplateActions(onExpired: () => void, onSaved: () => void) {
  const { run, pending, error } = useApiAction(onExpired, onSaved)
  return {
    pending, error,
    create: (fields: object, onSuccess: () => void) => run('/templates', 'POST', fields, onSuccess),
    publish: (id: number) => run('/templates/drafts/' + id + '/publish', 'POST'),
    saveTask: (path: string, id: number | undefined, fields: object, onSuccess: () => void) =>
      run(id ? path + '/items/' + id : path + '/items', id ? 'PATCH' : 'POST', fields, onSuccess),
  }
}
