import { History, Lock } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'

import { hasRole, useMe } from '../../api/session'
import type { Checklist } from '../../api/types'
import { checklists } from '../../i18n/es/checklists'
import { checklistPagePath } from '../../lib/paths'
import { Card } from '../../ui/Card'
import { Notice } from '../../ui/Notice'
import { ProgressBar } from '../../ui/ProgressBar'
import { SegmentedControl } from '../../ui/SegmentedControl'
import styles from './Checklist.module.css'
import { DesignerPanel } from './DesignerPanel'
import { StatusBadge } from './QcBadge'
import { ReviewPanel } from './ReviewPanel'
import { SignalsCard } from './SignalsCard'
import { TaskRow } from './TaskRow'

// The checklist itself, shared by the job detail (RT-04) and the checklist page (RT-05): state and
// progress on top, tasks grouped by section, then the owner or reviewer actions (GUIA_FRONTEND).
type View = 'all' | 'pending' | 'resolved'

// FA-08: the task filter lives in ?items= so a reload or a shared link keeps it (RT-05).
function toView(value: string | null): View {
  return value === 'pending' || value === 'resolved' ? value : 'all'
}

interface WorkspaceProps {
  checklist: Checklist
  /** Link to the history tab; hidden when the workspace is already inside RT-05/RT-06. */
  showHistoryLink?: boolean
}

export function ChecklistWorkspace({ checklist, showHistoryLink = false }: WorkspaceProps) {
  const me = useMe()
  const [params, setParams] = useSearchParams()
  const view = toView(params.get('items'))
  const setView = (next: View) =>
    setParams(
      (current) => {
        const updated = new URLSearchParams(current)
        if (next === 'all') updated.delete('items')
        else updated.set('items', next)
        return updated
      },
      { replace: true, preventScrollReset: true },
    )
  const isOwner = me.id === checklist.owner_id
  const editable = isOwner && (checklist.status === 'in_progress' || checklist.status === 'returned')
  const canReview = !isOwner && hasRole(me, 'reviewer') && checklist.status === 'submitted'
  const resolved = checklist.items.filter((item) => item.status !== 'pending')
  const sections = [...new Set(checklist.items.map((item) => item.section_title))]
  // Changes whenever a task or its evidence changes, so an old "cannot submit" error goes away.
  const stamp = checklist.items.map((item) => `${item.id}:${item.status}:${item.evidence.length}`).join()
  const visible = checklist.items.filter((item) =>
    view === 'all' ? true : view === 'pending' ? item.status === 'pending' : item.status !== 'pending',
  )
  const locked = checklists.locked[checklist.status]
  const t = checklists.view

  return (
    <div className={styles.workspace}>
      <Card
        title={checklists.title}
        titleId={`checklist-${checklist.id}`}
        extra={<StatusBadge status={checklist.status} />}
      >
        <ProgressBar
          value={checklist.progress}
          label={checklists.progressLabel}
          text={checklists.resolved(resolved.length, checklist.items.length)}
          complete={checklist.progress >= 100}
        />
        <p className={styles.owner}>
          {checklists.ownedBy(checklist.owner_name)}
          {checklist.review_round > 1 && ` · ${checklists.round(checklist.review_round)}`}
          {showHistoryLink && (
            <Link to={checklistPagePath(checklist.id, 'history')} className={styles.historyLink}>
              <History aria-hidden="true" />
              {checklists.history.title}
            </Link>
          )}
        </p>
        {locked && !canReview && (
          <Notice tone={checklist.status === 'approved' ? 'success' : 'info'}>
            <span className={styles.lockedText}>
              <Lock aria-hidden="true" />
              {locked}
            </span>
          </Notice>
        )}
      </Card>
      {canReview && <SignalsCard checklistId={checklist.id} items={checklist.items} />}
      <SegmentedControl
        name={`view-${checklist.id}`}
        legend={t.legend}
        value={view}
        onChange={(value) => setView(toView(value))}
        options={[
          { value: 'all', label: t.all, count: checklist.items.length },
          { value: 'pending', label: t.pending, count: checklist.items.length - resolved.length },
          { value: 'resolved', label: t.resolved, count: resolved.length },
        ]}
      />
      {visible.length === 0 && <p className={styles.help}>{checklists.noTasksInView}</p>}
      {sections.map((section) => {
        const tasks = visible.filter((item) => item.section_title === section)
        if (tasks.length === 0) return null
        return (
          <section key={section} className={styles.section} aria-label={section}>
            <h3 className={styles.sectionTitle}>{section}</h3>
            <ul className={styles.tasks}>
              {tasks.map((item) => (
                <TaskRow key={item.id} item={item} checklistId={checklist.id} editable={editable} canVerify={canReview} />
              ))}
            </ul>
          </section>
        )
      })}
      {editable && <DesignerPanel checklistId={checklist.id} sections={sections} stamp={stamp} />}
      {canReview && <ReviewPanel checklistId={checklist.id} />}
    </div>
  )
}
