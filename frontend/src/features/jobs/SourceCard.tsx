import { Check, Copy } from 'lucide-react'
import { useState } from 'react'

import type { Job } from '../../api/types'
import { common } from '../../i18n/es/common'
import { jobs } from '../../i18n/es/jobs'
import { formatCalendarDate } from '../../lib/dates'
import { Avatar } from '../../ui/Avatar'
import { Badge } from '../../ui/Badge'
import { Button } from '../../ui/Button'
import { Card, DataList } from '../../ui/Card'
import { Tag } from '../../ui/Tag'
import styles from './JobDetailPage.module.css'

// Smartsheet data of the row, read only (ADR-13). Superusers see which assignees still need a
// linked account; the IDs can be copied to find the row in Smartsheet.
export function SourceCard({ job, showUnlinked }: { job: Job; showUnlinked: boolean }) {
  const t = jobs.detail
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    await navigator.clipboard.writeText(`${job.sheet_id}/${job.row_id}`)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }

  const assignees = job.assignees.length ? (
    <ul className={styles.people}>
      {job.assignees.map((person, index) => {
        const name = person.name || person.email || '?'
        return (
          <li key={`${index}-${name}`} className={styles.person}>
            <Avatar name={name} size={24} dashed={person.user_id === null} />
            <span>{name}</span>
            {showUnlinked && person.user_id === null && <Badge tone="warning">{t.unlinked}</Badge>}
          </li>
        )
      })}
    </ul>
  ) : (
    t.noAssignees
  )

  return (
    <Card title={t.smartsheetCard} titleId="source-card" extra={<Tag>{t.readOnly}</Tag>}>
      <DataList
        items={[
          { term: t.project, value: job.project || common.noValue },
          { term: t.sheet, value: job.sheet_name },
          { term: t.status, value: job.status ? <Tag>{job.status}</Tag> : common.noValue },
          { term: t.date, value: formatCalendarDate(job.job_date) ?? jobs.noDate },
          { term: t.assignees, value: assignees },
          {
            term: t.ids,
            value: (
              <span className={styles.ids}>
                <span className={styles.mono}>
                  {t.sheetId(job.sheet_id)} · {t.rowId(job.row_id)}
                </span>
                <Button
                  size="sm"
                  variant="quiet"
                  icon={copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
                  onClick={copy}
                  aria-label={t.copyIds}
                  title={t.copyIds}
                >
                  {copied ? common.copied : common.copy}
                </Button>
              </span>
            ),
          },
        ]}
      />
    </Card>
  )
}
