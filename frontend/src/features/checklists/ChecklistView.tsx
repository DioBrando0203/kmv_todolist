// ============================================================================
//  ChecklistView  ·  Checklist de un trabajo
//  - Arriba, el estado y el avance; luego las tareas por sección: casilla para
//    tachar, comentario y archivo.
//  - El diseñador agrega tareas y envía; el revisor de QC responde, verifica y decide.
// ============================================================================
import { ArrowDown, ArrowUp } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { routes } from '../../lib/routes'
import type { Session } from '../../api/types'
import { QueryState } from '../../ui/QueryState'
import { Badge } from '../../ui/badge'
import { Button } from '../../ui/button'
import { BackLink } from '../../ui/BackLink'
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '../../ui/card'
import { Progress } from '../../ui/progress'
import { checklistText, qcLabels } from '../../i18n/es/checklists'
import { useChecklist, useChecklistAction } from './queries'
import { DesignerActions, ReviewerActions } from './ChecklistActions'
import { TaskCard } from './TaskCard'
import { ReviewSignals } from './ReviewSignals'
import { ChecklistHistory } from './ChecklistHistory'

const statusBadge: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  in_progress: 'outline', submitted: 'secondary', returned: 'destructive', approved: 'default',
}

export function ChecklistView({ id, session, onExpired, review = false }: {
  id: number
  session: Session
  onExpired: () => void
  review?: boolean
}) {
  const [params] = useSearchParams()
  const path = '/checklists/' + id
  const { result, retry } = useChecklist(path, onExpired)
  const action = useChecklistAction(onExpired, retry)
  const checklist = result?.data
  if (!checklist) return <QueryState error={result?.error} retry={retry} />
  const isOwner = session.id === checklist.owner_id
  const editable = !review && isOwner && ['in_progress', 'returned'].includes(checklist.status)
  const isReviewer = review && !isOwner && session.roles.includes('reviewer')
  const canComment = isReviewer && ['in_progress', 'returned', 'submitted'].includes(checklist.status)
  const canReview = isReviewer && checklist.status === 'submitted'
  const resolved = checklist.items.filter((item) => item.status !== 'pending').length
  const items = checklist.items
  function move(index: number, offset: number) {
    const ids = items.map((item) => item.id)
    const other = index + offset
    ;[ids[index], ids[other]] = [ids[other], ids[index]]
    void action.reorder(path, ids)
  }
  const props = { path, onExpired, onSaved: retry }

  return <div className="space-y-6">
    {review && <BackLink to={params.get('from') === 'progress' ? routes.review + '?view=progress' : routes.review} label={checklistText.backToReview} />}
    <Card>
      <CardHeader>
        <CardTitle><h2 className="text-lg font-semibold">
          {review ? checklist.title || checklistText.title : checklistText.title}
        </h2></CardTitle>
        <CardAction><Badge variant={statusBadge[checklist.status] ?? 'outline'}>
          {qcLabels[checklist.status] ?? checklist.status}
        </Badge></CardAction>
      </CardHeader>
      <CardContent className="space-y-2">
        <p aria-live="polite" className="text-sm text-muted-foreground">
          <strong className="font-semibold text-foreground">{checklistText.resolvedCount(resolved, checklist.items.length)}</strong>
          {' '}{checklistText.resolved}{review && ' · ' + checklist.owner_name}
        </p>
        <Progress value={checklist.progress} aria-label={checklistText.progress} />
      </CardContent>
    </Card>
    {canReview && <ReviewSignals key={checklist.items.map((item) => item.verified_by_name ?? '').join('|')}
      path={path} items={checklist.items} onExpired={onExpired} />}
    {checklist.general_comment && <section className="space-y-2">
      <h3 className="font-semibold">{checklistText.generalComment}</h3>
      <p className="whitespace-pre-wrap text-sm">{checklist.general_comment}</p>
    </section>}
    <Card className="gap-0 py-0">
      <ul className="divide-y">{items.map((item, index) => <li key={item.id}>
        <TaskCard item={item} ownerId={checklist.owner_id} editable={editable} canComment={canComment} canVerify={canReview} {...props} />
        {editable && <div className="flex justify-end gap-1 px-4 pb-2">
          <Button size="icon" variant="ghost" aria-label={checklistText.moveUp + ': ' + item.text} disabled={action.pending || index === 0} onClick={() => move(index, -1)}><ArrowUp aria-hidden /></Button>
          <Button size="icon" variant="ghost" aria-label={checklistText.moveDown + ': ' + item.text} disabled={action.pending || index === items.length - 1} onClick={() => move(index, 1)}><ArrowDown aria-hidden /></Button>
        </div>}
      </li>)}</ul>
    </Card>
    {action.error && <p role="alert" className="text-destructive">{action.error}</p>}
    {editable && <DesignerActions {...props} />}
    {canReview && <ReviewerActions {...props} />}
    <ChecklistHistory path={path} status={checklist.status} onExpired={onExpired} />
  </div>
}
