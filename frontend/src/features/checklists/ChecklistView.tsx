// ============================================================================
//  ChecklistView  ·  Checklist de un trabajo
//  - Arriba, el estado y el avance; luego las tareas por sección: casilla para
//    tachar, comentario y archivo.
//  - El diseñador agrega tareas y envía; el revisor de QC responde, verifica y decide.
// ============================================================================
import { Link } from 'react-router'
import { routes } from '../../lib/routes'
import type { Session } from '../../api/types'
import { QueryState } from '../../ui/QueryState'
import { Badge } from '../../ui/badge'
import { Button } from '../../ui/button'
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '../../ui/card'
import { Progress } from '../../ui/progress'
import { checklistText, qcLabels } from '../../i18n/es/checklists'
import { useChecklist } from './queries'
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
  const path = '/checklists/' + id
  const { result, retry } = useChecklist(path, onExpired)
  const checklist = result?.data
  if (!checklist) return <QueryState error={result?.error} retry={retry} />
  const isOwner = session.id === checklist.owner_id
  const editable = !review && isOwner && ['in_progress', 'returned'].includes(checklist.status)
  const canReview = review && !isOwner && session.roles.includes('reviewer') && checklist.status === 'submitted'
  const resolved = checklist.items.filter((item) => item.status !== 'pending').length
  const sections = [...new Set(checklist.items.map((item) => item.section_title))]
  const props = { path, onExpired, onSaved: retry }

  return <div className="space-y-6">
    {review && <Button asChild variant="ghost" size="sm" className="-ml-2">
      <Link to={routes.review}>{checklistText.backToReview}</Link>
    </Button>}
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
    {sections.map((section) => <section key={section} className="space-y-2">
      <h3 className="px-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">{section}</h3>
      <Card className="gap-0 py-0">
        <ul className="divide-y">{checklist.items.filter((item) => item.section_title === section).map((item) =>
          <TaskCard key={item.id} item={item} ownerId={checklist.owner_id} editable={editable} canVerify={canReview} {...props} />)}
        </ul>
      </Card>
    </section>)}
    {editable && <DesignerActions {...props} />}
    {canReview && <ReviewerActions {...props} />}
    <ChecklistHistory path={path} status={checklist.status} onExpired={onExpired} />
  </div>
}
