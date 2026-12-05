import { useRouteSession } from '../../api/sessionContext'
import { ReviewInbox } from './ReviewInbox'

export default function InboxPage() {
  const { onExpired } = useRouteSession()
  return <ReviewInbox onExpired={onExpired} />
}
