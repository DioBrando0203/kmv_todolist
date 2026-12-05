import { hasRole } from '../../api/session'
import { useRouteSession } from '../../api/sessionContext'
import { JobList } from './JobList'

export default function JobsPage() {
  const { session, onExpired } = useRouteSession()
  if (!session) return null
  return <JobList canFilter={hasRole(session, 'superuser') || hasRole(session, 'admin')} onExpired={onExpired} />
}
