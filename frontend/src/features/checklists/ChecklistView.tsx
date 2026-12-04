import type { Checklist, Session } from '../../api/types'
import { QueryState } from '../../ui/QueryState'
import { qcLabels } from '../jobs/format'
import { useQuery } from '../jobs/useQuery'
import { DesignerActions, ReviewerActions } from './ChecklistActions'
import { TaskCard } from './TaskCard'
import { ReviewSignals } from './ReviewSignals'
import { ChecklistHistory } from './ChecklistHistory'
import './checklist-layout.css'

export function ChecklistView({ id, session, onExpired, review = false }: {
  id: number
  session: Session
  onExpired: () => void
  review?: boolean
}) {
  const path = '/checklists/' + id
  const { result, retry } = useQuery<Checklist>(path, onExpired, true)
  const checklist = result?.data
  if (!checklist) return <QueryState error={result?.error} retry={retry} />
  const isOwner = session.id === checklist.owner_id
  const editable = !review && isOwner && ['in_progress', 'returned'].includes(checklist.status)
  const canReview = review && !isOwner && session.roles.includes('reviewer') && checklist.status === 'submitted'
  const resolved = checklist.items.filter((item) => item.status !== 'pending').length
  const sections = [...new Set(checklist.items.map((item) => item.section_title))]
  const props = { path, onExpired, onSaved: retry }

  return <div className="qc-stack checklist-workspace">
    {review && <a href="#revision" className="back-link">← Volver a revisión</a>}
    <section className="surface detail-card checklist-overview">
      <div className="qc-heading">
        <h2>{review ? checklist.title || 'Checklist de calidad' : 'Checklist de calidad'}</h2>
        <span className="status">{qcLabels[checklist.status] ?? checklist.status}</span>
      </div>
      <p className="checklist-progress-copy" aria-live="polite"><strong>{resolved} de {checklist.items.length}</strong> tareas resueltas{review && ' · ' + checklist.owner_name}</p>
      <progress max={100} value={checklist.progress} aria-label="Avance del checklist" />
    </section>
    {canReview && <ReviewSignals key={checklist.items.map((item) => item.verified_by_name ?? '').join('|')} path={path} items={checklist.items} onExpired={onExpired} />}
    {sections.map((section) => <section className="surface checklist-section" key={section}>
      <h2>{section}</h2>
      <ul className="checklist-tasks">{checklist.items.filter((item) => item.section_title === section).map((item) =>
        <TaskCard key={item.id} item={item} editable={editable} canVerify={canReview} {...props} />)}</ul>
    </section>)}
    {editable && <DesignerActions {...props} />}
    {canReview && <ReviewerActions {...props} />}
    <ChecklistHistory path={path} status={checklist.status} onExpired={onExpired} />
  </div>
}
