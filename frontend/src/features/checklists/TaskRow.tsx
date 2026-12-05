import { Paperclip, ShieldCheck } from 'lucide-react'
import { useState } from 'react'

import { api } from '../../api/client'
import { seg } from '../../api/shared'
import type { ChecklistItem, ItemStatus } from '../../api/types'
import { checklists } from '../../i18n/es/checklists'
import { common } from '../../i18n/es/common'
import { Badge } from '../../ui/Badge'
import { Button } from '../../ui/Button'
import { Disclosure } from '../../ui/Disclosure'
import { ActionError } from '../../ui/ErrorNotice'
import { Toolbar } from '../../ui/Layout'
import styles from './Checklist.module.css'
import { EvidenceList } from './EvidenceList'
import { checklistPath, useChecklistWrite } from './queries'
import { TaskForm, type MarkBody } from './TaskForm'

// UI-33: one task per row with its checkbox. "No aplica" has its own state and reason (GUIA_FRONTEND).
// Tasks that expect a value open a short form before they count as done.
interface TaskRowProps {
  item: ChecklistItem
  checklistId: number
  editable: boolean
  canVerify: boolean
}

const VALUE_KINDS = ['number', 'text', 'link']

export function TaskRow({ item, checklistId, editable, canVerify }: TaskRowProps) {
  const t = checklists.task
  const [form, setForm] = useState<'value' | 'reason' | null>(null)
  const itemPath = checklistPath(checklistId, `/items/${seg(item.id)}`)
  const mark = useChecklistWrite(checklistId, (body: MarkBody) => api.patch(itemPath, body))
  const verify = useChecklistWrite(checklistId, () => api.post(`${itemPath}/verify`))
  // FA-16: while saving, the row shows the status being sent; if Django refuses, it goes back.
  const status = mark.isPending && mark.variables ? mark.variables.status : item.status
  const done = status === 'done'
  const hasValue = VALUE_KINDS.includes(item.kind)
  const busy = mark.isPending || verify.isPending
  const value = typeof item.value === 'string' || typeof item.value === 'number' ? String(item.value) : ''

  const send = (body: MarkBody) => mark.mutate(body, { onSuccess: () => setForm(null) })
  const toggle = () => {
    if (item.status === 'done') send({ status: 'pending' })
    else if (hasValue) setForm('value')
    else send({ status: 'done' })
  }
  const backTo = (next: ItemStatus) => send({ status: next })

  const meta = [
    item.status === 'not_applicable' && { key: 'na', tone: 'neutral' as const, text: t.notApplicable },
    item.required && { key: 'req', tone: 'neutral' as const, text: t.required },
    item.evidence_required && { key: 'ev', tone: 'neutral' as const, text: t.evidenceRequired, icon: <Paperclip aria-hidden="true" /> },
    item.origin === 'added' && { key: 'add', tone: 'info' as const, text: t.added },
  ].filter((entry) => entry !== false)
  const metaId = meta.length ? `meta-${item.id}` : undefined

  return (
    <li id={`item-${item.id}`} tabIndex={-1} className={styles.task} data-status={status}>
      <div className={styles.taskHead}>
        <input
          id={`check-${item.id}`}
          type="checkbox"
          className={styles.check}
          checked={done}
          disabled={!editable || busy}
          onChange={toggle}
          aria-describedby={metaId}
        />
        <label htmlFor={`check-${item.id}`} className={styles.taskTitle}>
          {item.text}
        </label>
        {busy && (
          <span className={styles.saving} role="status">
            {common.saving}
          </span>
        )}
      </div>
      <div className={styles.taskBody}>
        {metaId && (
          <p id={metaId} className={styles.meta}>
            {meta.map((entry) => (
              <Badge key={entry.key} tone={entry.tone} icon={entry.icon}>
                {entry.text}
              </Badge>
            ))}
          </p>
        )}
        {item.help_text && <p className={styles.help}>{item.help_text}</p>}
        {item.status === 'not_applicable' && item.na_reason && <p>{t.reason(item.na_reason)}</p>}
        {value && <p>{t.value(value)}</p>}
        {item.verified_by_name && (
          <p className={styles.verified}>
            <ShieldCheck aria-hidden="true" />
            {t.verifiedBy(item.verified_by_name)}
          </p>
        )}
        {editable && form && (
          <TaskForm mode={form} item={item} pending={mark.isPending} onSubmit={send} onCancel={() => setForm(null)} />
        )}
        <EvidenceList item={item} checklistId={checklistId} editable={editable} />
        {editable && !form && (
          <Disclosure summary={t.options}>
            <Toolbar>
              {done && hasValue && (
                <Button size="sm" disabled={busy} onClick={() => setForm('value')}>
                  {t.editValue}
                </Button>
              )}
              {item.status === 'not_applicable' ? (
                <Button size="sm" disabled={busy} onClick={() => backTo('pending')}>
                  {t.backToPending}
                </Button>
              ) : (
                <Button size="sm" disabled={busy} onClick={() => setForm('reason')}>
                  {t.markNa}
                </Button>
              )}
            </Toolbar>
          </Disclosure>
        )}
        {canVerify && !item.verified_by_name && (
          <div>
            <Button size="sm" icon={<ShieldCheck aria-hidden="true" />} loading={verify.isPending} onClick={() => verify.mutate(undefined)}>
              {t.verify}
            </Button>
          </div>
        )}
        <ActionError error={mark.error ?? verify.error} />
      </div>
    </li>
  )
}
