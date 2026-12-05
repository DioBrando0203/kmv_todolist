import type { InboxItem, Page } from '../../api/types'
import { useApiAction } from '../../api/useApiAction'
import { useQuery } from '../../api/useQuery'

export function useReviewInbox(page: number, onExpired: () => void) {
  return useQuery<Page<InboxItem>>('/review/inbox/page?page=' + page, onExpired)
}

export interface Proposal {
  id: number
  text: string
  section_title: string
  proposed_by: string
}

export function useProposals(onExpired: () => void) {
  return useQuery<Proposal[]>('/proposals', onExpired, true)
}


export function useProposalActions(onExpired: () => void, onSaved: () => void) {
  const { run, pending, error } = useApiAction(onExpired, onSaved)
  return { pending, error, decide: (id: number, accept: boolean) =>
    run('/proposals/' + id + (accept ? '/promote' : '/reject'), 'POST') }
}
