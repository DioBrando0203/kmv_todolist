import { TriangleAlert } from 'lucide-react'

import type { ChecklistItem } from '../../api/types'
import { checklists } from '../../i18n/es/checklists'
import { Button } from '../../ui/Button'
import { Card } from '../../ui/Card'
import { ErrorNotice } from '../../ui/ErrorNotice'
import { Toolbar } from '../../ui/Layout'
import { SkeletonBlock } from '../../ui/Skeleton'
import base from './Checklist.module.css'
import styles from './Review.module.css'
import { useSignals } from './queries'

// Review aids (SPEC-05): verified tasks, alerts (rapid marking, late evidence) and a suggested sample.
// A sample button moves the focus to its task.
function focusTask(id: number) {
  const task = document.getElementById(`item-${id}`)
  task?.scrollIntoView({ block: 'center' })
  task?.focus({ preventScroll: true })
}

export function SignalsCard({ checklistId, items }: { checklistId: number; items: ChecklistItem[] }) {
  const t = checklists.review
  const signals = useSignals(checklistId, true)
  if (signals.isPending) return <SkeletonBlock height={120} />
  if (signals.isError) return <ErrorNotice error={signals.error} onRetry={() => signals.refetch()} />
  const { alerts, verified_items: verified, sample_item_ids: sample } = signals.data
  return (
    <Card title={t.signals} titleId={`signals-${checklistId}`}>
      <p className={base.help}>{t.verified(verified)}</p>
      {alerts.length > 0 && (
        <ul className={styles.alerts}>
          {alerts.map((alert, index) => (
            <li key={index} className={styles.alert}>
              <TriangleAlert aria-hidden="true" />
              {t.alerts[alert.kind] ?? alert.kind} · {t.alertTasks(alert.item_ids.length)}
            </li>
          ))}
        </ul>
      )}
      {sample.length > 0 && (
        <div className={styles.sample}>
          <p className={styles.legend}>{checklists.task.sample}</p>
          <Toolbar>
            {sample.map((id) => (
              <Button key={id} size="sm" variant="quiet" onClick={() => focusTask(id)}>
                {items.find((item) => item.id === id)?.text ?? `#${id}`}
              </Button>
            ))}
          </Toolbar>
        </div>
      )}
    </Card>
  )
}
