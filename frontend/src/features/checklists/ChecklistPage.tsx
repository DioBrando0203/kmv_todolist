import { useMatch, useParams } from 'react-router'
import { useRouteSession } from '../../api/sessionContext'
import { numericId } from '../../lib/routes'
import { ChecklistHistory } from './ChecklistHistory'
import { ChecklistView } from './ChecklistView'

export default function ChecklistPage() {
  const { session, onExpired } = useRouteSession()
  const { checklistId } = useParams()
  const review = useMatch('/review/:checklistId') !== null
  const history = useMatch('/checklists/:checklistId/history') !== null
  const id = numericId(checklistId)
  if (!session || !id) throw new Response(null, { status: 404 })
  if (history) return <ChecklistHistory path={'/checklists/' + id} status="" onExpired={onExpired} initialOpen />
  return <ChecklistView key={id} id={id} session={session} onExpired={onExpired} review={review} />
}
