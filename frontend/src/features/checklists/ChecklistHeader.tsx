import { ArrowLeft } from 'lucide-react'
import { Link, NavLink } from 'react-router'

import { useMe } from '../../api/session'
import type { Checklist } from '../../api/types'
import { checklists } from '../../i18n/es/checklists'
import { checklistPagePath, jobPath } from '../../lib/paths'
import { PageHeader } from '../../ui/PageHeader'
import styles from './History.module.css'

// Header shared by RT-05 and RT-06: back link, title and the Checklist / Historial tabs.
// A reviewer who is not the owner goes back to the inbox; everyone else to the job.
export function ChecklistHeader({ checklist }: { checklist: Checklist }) {
  const me = useMe()
  const fromInbox = me.id !== checklist.owner_id && me.roles.includes('reviewer')
  const back = fromInbox
    ? { to: '/review', text: checklists.backToReview }
    : { to: jobPath(checklist), text: checklists.backToJob }
  return (
    <>
      <PageHeader
        title={checklist.title || checklists.title}
        eyebrow={checklists.title}
        meta={checklists.ownedBy(checklist.owner_name)}
        back={
          <Link to={back.to}>
            <ArrowLeft aria-hidden="true" />
            {back.text}
          </Link>
        }
      />
      <nav className={styles.tabs} aria-label={checklists.tabs.label}>
        <NavLink to={checklistPagePath(checklist.id)} end className={styles.tab}>
          {checklists.tabs.checklist}
        </NavLink>
        <NavLink to={checklistPagePath(checklist.id, 'history')} className={styles.tab}>
          {checklists.tabs.history}
        </NavLink>
      </nav>
    </>
  )
}
