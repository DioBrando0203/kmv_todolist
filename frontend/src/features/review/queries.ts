import type { InboxItem, Page } from '../../api/types'
import { useQuery } from '../../api/useQuery'

export function useReviewInbox(page: number, onExpired: () => void, inProgress = false) {
  const path = inProgress ? '/review/in-progress/page?page=' : '/review/inbox/page?page='
  return useQuery<Page<InboxItem>>(path + page, onExpired)
}
