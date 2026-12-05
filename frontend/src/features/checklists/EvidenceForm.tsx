import { Download, ExternalLink } from 'lucide-react'
import { useState, type FormEvent } from 'react'

import { api } from '../../api/client'
import { seg } from '../../api/shared'
import type { Evidence } from '../../api/types'
import { checklists } from '../../i18n/es/checklists'
import { Button } from '../../ui/Button'
import { Disclosure } from '../../ui/Disclosure'
import { ActionError } from '../../ui/ErrorNotice'
import { Field } from '../../ui/Field'
import base from './Checklist.module.css'
import styles from './Evidence.module.css'
import { checklistPath, useChecklistWrite } from './queries'

// One piece of evidence (note, link or file) and the form to add one. Evidence is never deleted:
// it is withdrawn with a reason and stays in the history (ADR-10).
function safeLink(value: string): string | undefined {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : undefined
  } catch {
    return undefined
  }
}

interface EntryProps {
  entry: Evidence
  checklistId: number
  editable: boolean
}

export function EvidenceEntry({ entry, checklistId, editable }: EntryProps) {
  const t = checklists.evidence
  const withdraw = useChecklistWrite(checklistId, (reason: string) =>
    api.post(checklistPath(checklistId, `/evidence/${seg(entry.id)}/withdraw`), { reason }),
  )
  const link = safeLink(entry.url)
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    withdraw.mutate(String(new FormData(event.currentTarget).get('reason') ?? '').trim())
  }
  return (
    <div className={styles.entry} data-withdrawn={entry.is_withdrawn || undefined}>
      {entry.is_withdrawn && <p className={base.help}>{t.withdrawn(entry.withdrawn_reason)}</p>}
      {entry.note && <p>{entry.note}</p>}
      {link && (
        <a href={link} target="_blank" rel="noreferrer" className={styles.entryLink}>
          <ExternalLink aria-hidden="true" />
          {t.open}
        </a>
      )}
      {entry.has_file && (
        <a href={checklistPath(checklistId, `/evidence/${seg(entry.id)}/file`)} className={styles.entryLink}>
          <Download aria-hidden="true" />
          {t.download}
        </a>
      )}
      {editable && !entry.is_withdrawn && (
        <Disclosure summary={t.withdraw}>
          <form className={base.inlineForm} onSubmit={submit}>
            <Field id={`withdraw-${entry.id}`} label={t.withdrawReason}>
              {(control) => <input {...control} name="reason" maxLength={500} required />}
            </Field>
            <div>
              <Button type="submit" size="sm" loading={withdraw.isPending}>
                {t.confirmWithdraw}
              </Button>
            </div>
          </form>
        </Disclosure>
      )}
      <ActionError error={withdraw.error} />
    </div>
  )
}

interface FormProps {
  itemId: number
  pending: boolean
  onSubmit: (body: FormData, form: HTMLFormElement) => void
}

export function EvidenceForm({ itemId, pending, onSubmit }: FormProps) {
  const t = checklists.evidence
  const [kind, setKind] = useState('note')
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    onSubmit(new FormData(form), form)
  }
  return (
    <form className={base.inlineForm} onSubmit={submit}>
      <Field id={`kind-${itemId}`} label={t.kind}>
        {(control) => (
          <select {...control} name="kind" value={kind} onChange={(event) => setKind(event.target.value)}>
            {Object.entries(t.kinds).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        )}
      </Field>
      {kind === 'file' && (
        <Field id={`file-${itemId}`} label={t.file}>
          {(control) => <input {...control} name="file" type="file" required />}
        </Field>
      )}
      {kind === 'link' && (
        <Field id={`url-${itemId}`} label={t.url}>
          {(control) => <input {...control} name="url" type="url" required />}
        </Field>
      )}
      <Field id={`note-${itemId}`} label={t.note}>
        {(control) => <textarea {...control} name="note" required={kind === 'note'} />}
      </Field>
      <div>
        <Button type="submit" size="sm" loading={pending}>
          {t.attach}
        </Button>
      </div>
    </form>
  )
}
