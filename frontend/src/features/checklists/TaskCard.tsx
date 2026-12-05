import { checklistText } from '../../i18n/es/checklists'
import { useState, type FormEvent } from 'react'
import type { ChecklistItem } from '../../api/types'
import { EvidenceList } from './EvidenceList'
import { useChecklistAction } from './queries'

export function TaskCard({ item, path, editable, canVerify, onExpired, onSaved }: {
  item: ChecklistItem
  path: string
  editable: boolean
  canVerify: boolean
  onExpired: () => void
  onSaved: () => void
}) {
  const [form, setForm] = useState<'value' | 'reason' | null>(null)
  const action = useChecklistAction(onExpired, onSaved)
  const itemPath = path + '/items/' + item.id
  const done = item.status === 'done'
  const metadata = [item.status === 'not_applicable' && checklistText.notApplicable, item.required && checklistText.required,
    item.evidence_required && checklistText.requiresEvidence, item.origin === 'added' && checklistText.added].filter(Boolean)
  const hasValue = ['number', 'text', 'link'].includes(item.kind)

  function mark(status: ChecklistItem['status'], fields: { value?: unknown; na_reason?: string } = {}) {
    void action.mark(itemPath, status, fields, () => {
      setForm(null)
      onSaved()
    })
  }

  function toggle() {
    if (done) mark('pending')
    else if (hasValue) setForm('value')
    else mark('done')
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    if (form === 'reason') {
      mark('not_applicable', { na_reason: String(data.get('reason') ?? '') })
    } else {
      const value = data.get('value')
      mark('done', { value: item.kind === 'number' ? Number(value) : value })
    }
  }

  return <li className="qc-task checklist-task" data-status={item.status} id={'qc-task-' + item.id} tabIndex={-1}>
    <label className="checklist-row">
      <input type="checkbox" checked={done} disabled={!editable || action.pending}
        onChange={toggle} aria-describedby={metadata.length ? 'qc-task-meta-' + item.id : undefined} />
      <span className="checklist-task-title">{item.text}</span>
    </label>
    <div className="checklist-task-content">
      {metadata.length > 0 && <p id={'qc-task-meta-' + item.id} className="checklist-task-meta muted">
        {metadata.join(' · ')}
      </p>}
      {item.help_text && <p className="muted">{item.help_text}</p>}
      {item.na_reason && <p>{checklistText.reasonPrefix} {item.na_reason}</p>}
      {(typeof item.value === 'string' || typeof item.value === 'number') && <p>{checklistText.valuePrefix} {item.value}</p>}
      {item.verified_by_name && <p className="muted">{checklistText.verifiedBy} {item.verified_by_name}</p>}
      {editable && form && <form className="qc-form" onSubmit={save}>
        {form === 'reason' ? <label>{checklistText.reason}<input name="reason" defaultValue={item.na_reason} required autoFocus /></label> :
          <label>{checklistText.value}
            <input name="value" type={item.kind === 'text' ? 'text' : item.kind === 'link' ? 'url' : 'number'}
              step={item.kind === 'number' ? 'any' : undefined}
              defaultValue={typeof item.value === 'string' || typeof item.value === 'number' ? item.value : ''} required autoFocus />
          </label>}
        <div className="actions">
          <button disabled={action.pending}>{form === 'reason' ? checklistText.confirmReason : checklistText.finishTask}</button>
          <button type="button" onClick={() => setForm(null)} disabled={action.pending}>{checklistText.cancel}</button>
        </div>
      </form>}
      <EvidenceList entries={item.evidence} path={path} itemPath={itemPath} editable={editable} quickFile={item.kind === 'file'} onExpired={onExpired} onSaved={onSaved} />
      {editable && !form && <details className="checklist-options">
        <summary>{checklistText.options}</summary>
        <div className="checklist-task-actions">
          {done && hasValue && <button type="button" disabled={action.pending} onClick={() => setForm('value')}>{checklistText.editValue}</button>}
          {item.status === 'not_applicable' ?
            <button type="button" disabled={action.pending} onClick={() => mark('pending')}>{checklistText.markPending}</button> :
            <button type="button" disabled={action.pending} onClick={() => setForm('reason')}>{checklistText.notApplicable}</button>}
        </div>
      </details>}
      {canVerify && !item.verified_by_name && <button disabled={action.pending}
        onClick={() => void action.verify(itemPath)}>{checklistText.verify}</button>}
      {action.error && <p role="alert" className="notice error">{action.error}</p>}
    </div>
  </li>
}
