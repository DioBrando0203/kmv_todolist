import type { InboxItem, Page } from '../../api/types'
import { useQuery } from '../../api/useQuery'

export function useReviewInbox(page: number, onExpired: () => void) {
  return useQuery<Page<InboxItem>>('/review/inbox/page?page=' + page, onExpired)
}
