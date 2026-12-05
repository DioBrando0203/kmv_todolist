import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { api, pageQuery } from '../../api/client'
import { seg } from '../../api/shared'
import type { InboxItem, Page, Proposal } from '../../api/types'

// FA-13 keys: ['review', 'inbox', page] and ['review', 'proposals']. Reviewer only (SPEC-04).
export function useInbox(page: number) {
  return useQuery({
    queryKey: ['review', 'inbox', page],
    queryFn: ({ signal }) => api.get<Page<InboxItem>>('/api/review/inbox/page', pageQuery(page), signal),
    placeholderData: keepPreviousData,
    staleTime: 0,
  })
}

export function useProposals() {
  return useQuery({
    queryKey: ['review', 'proposals'],
    queryFn: ({ signal }) => api.get<Proposal[]>('/api/proposals', undefined, signal),
    staleTime: 0,
  })
}

/** Promote adds the task to the template draft; reject closes the proposal. */
export function useResolveProposal() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ id, action }: { id: number; action: 'promote' | 'reject' }) =>
      api.post<Proposal>(`/api/proposals/${seg(id)}/${action}`),
    onSuccess: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: ['review', 'proposals'] }),
        client.invalidateQueries({ queryKey: ['templates'] }),
      ]),
  })
}
