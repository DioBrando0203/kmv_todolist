import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { api } from '../../api/client'
import { seg } from '../../api/shared'
import type { TemplateSummary, TemplateTask, TemplateVersion } from '../../api/types'

// FA-13 keys: ['templates'] and ['templates', 'draft', versionId]. Reviewer only (SPEC-02).
export const draftKey = (versionId: number) => ['templates', 'draft', versionId] as const

export function useTemplates() {
  return useQuery({
    queryKey: ['templates'],
    queryFn: ({ signal }) => api.get<TemplateSummary[]>('/api/templates', undefined, signal),
    staleTime: 0,
  })
}

export function useCreateTemplate() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (body: { name: string; description: string }) => api.post<TemplateSummary>('/api/templates', body),
    onSuccess: () => client.invalidateQueries({ queryKey: ['templates'] }),
  })
}

/** Opens (or creates) the draft of a template; the screen then navigates to RT-16. */
export function useOpenDraft() {
  return useMutation({
    mutationFn: (templateId: number) => api.post<TemplateVersion>(`/api/templates/${seg(templateId)}/draft`),
  })
}

export function useDraft(versionId: number) {
  return useQuery({
    queryKey: draftKey(versionId),
    queryFn: ({ signal }) => api.get<TemplateVersion>(`/api/templates/drafts/${seg(versionId)}`, undefined, signal),
    staleTime: 0,
  })
}

export type TaskFields = Omit<TemplateTask, 'id'> & { section_title?: string }

/** Add a task (no id) or save an existing one (with id). */
export function useSaveTask(versionId: number) {
  const client = useQueryClient()
  const base = `/api/templates/drafts/${seg(versionId)}/items`
  return useMutation({
    mutationFn: ({ id, fields }: { id?: number; fields: TaskFields }) =>
      id === undefined ? api.post(base, fields) : api.patch(`${base}/${seg(id)}`, fields),
    onSuccess: () => client.invalidateQueries({ queryKey: draftKey(versionId) }),
  })
}

export function usePublishDraft(versionId: number) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: () => api.post<TemplateVersion>(`/api/templates/drafts/${seg(versionId)}/publish`),
    // The published version is no longer a draft: asking for it again would answer 409.
    onSuccess: () =>
      client.invalidateQueries({ queryKey: ['templates'], predicate: (query) => query.queryKey[1] !== 'draft' }),
  })
}
