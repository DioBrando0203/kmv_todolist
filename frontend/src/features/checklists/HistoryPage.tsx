import { useState } from 'react'

import { checklists } from '../../i18n/es/checklists'
import { formatLimaDateTime } from '../../lib/dates'
import { usePageTitle } from '../../lib/usePageTitle'
import { ErrorNotice } from '../../ui/ErrorNotice'
import { PageStack } from '../../ui/Layout'
import { Pagination } from '../../ui/Pagination'
import { SkeletonBlock, SkeletonRows } from '../../ui/Skeleton'
import base from './Checklist.module.css'
import styles from './History.module.css'
import { ChecklistHeader } from './ChecklistHeader'
import { useChecklistId } from './params'
import { useChecklist, useHistory } from './queries'

// RT-06: who did what and when, newest first. The history is never edited (ADR-10, SPEC-05).
export default function HistoryPage() {
  const id = useChecklistId()
  const checklist = useChecklist(id)
  const [page, setPage] = useState(1)
  const history = useHistory(id, page)
  const t = checklists.history
  usePageTitle(`${t.title} · ${checklist.data?.title || checklists.title}`)

  if (checklist.isPending) return <SkeletonBlock height={160} />
  if (checklist.isError) return <ErrorNotice error={checklist.error} onRetry={() => checklist.refetch()} />
  return (
    <PageStack>
      <ChecklistHeader checklist={checklist.data} />
      {history.isPending ? (
        <SkeletonRows rows={5} label={checklists.loading} />
      ) : history.isError ? (
        <ErrorNotice error={history.error} onRetry={() => history.refetch()} />
      ) : history.data.items.length === 0 ? (
        <p className={base.help}>{t.empty}</p>
      ) : (
        <div>
          <ol className={styles.timeline}>
            {history.data.items.map((event) => (
              <li key={event.id} className={styles.event}>
                <p>
                  <strong>{event.actor}</strong> · {t.actions[event.action] ?? event.action}
                </p>
                <time className={`${base.help} tabular`} dateTime={event.occurred_at}>
                  {formatLimaDateTime(event.occurred_at)}
                </time>
                {event.data.comments && <p className={styles.comment}>{event.data.comments}</p>}
              </li>
            ))}
          </ol>
          <Pagination data={history.data} onPage={setPage} />
        </div>
      )}
    </PageStack>
  )
}
