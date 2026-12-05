import { useRouteSession } from '../../api/sessionContext'
import { UserPanel } from './UserPanel'

export default function UsersPage() {
  const { onExpired } = useRouteSession()
  return <UserPanel onExpired={onExpired} />
}
