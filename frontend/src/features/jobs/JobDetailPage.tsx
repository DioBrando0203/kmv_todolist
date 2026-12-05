import { useParams } from 'react-router'
import { useRouteSession } from '../../api/sessionContext'
import { projectRoute } from '../../lib/routes'
import { JobDetail } from './JobDetail'

export default function JobDetailPage() {
  const { session, onExpired } = useRouteSession()
  const { sheetId, rowId } = useParams()
  if (!session || !sheetId || !rowId) return null
  const path = projectRoute(sheetId, rowId)
  return <JobDetail key={path} session={session} path={path} onExpired={onExpired} />
}
