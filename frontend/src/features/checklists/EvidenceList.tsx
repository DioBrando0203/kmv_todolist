import { checklistText } from '../../i18n/es/checklists'
import { useState, type ChangeEvent, type FormEvent } from 'react'
import type { Evidence } from '../../api/types'
import { useChecklistAction } from './queries'

function safeLink(value: string) {
  try {
    const url = new URL(value)
    return ['https:', 'http:'].includes(url.protocol) ? url.href : undefined
  } catch {
    return undefined
  }
}

export function EvidenceList({ entries, path, itemPath, editable, quickFile, onExpired, onSaved }: {
  entries: Evidence[]
  path: string
  itemPath: string
  editable: boolean
  quickFile: boolean
  onExpired: () => void
  onSaved: () => void
}) {
  const [kind, setKind] = useState('note')
  const action = useChecklistAction(onExpired, onSaved)

  function attach(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    void action.attach(itemPath, new FormData(form), () => {
      form.reset()
      setKind('note')
      onSaved()
    })
  }

  function uploadFile(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return
    const payload = new FormData()
    payload.set('kind', 'file')
    payload.set('file', file)
    input.value = ''
    void action.attach(itemPath, payload)
  }

  function withdraw(event: FormEvent<HTMLFormElement>, entryId: number) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    void action.withdraw(path, entryId, data.get('reason'))
  }

  if (!editable && !entries.length) return null
  const count = entries.filter((entry) => !entry.is_withdrawn).length
  return <div className="checklist-evidence">
    {editable && quickFile && <label className="checklist-upload">
      <input className="sr-only" type="file" onChange={uploadFile} disabled={action.pending} />
      <span>{action.pending ? checklistText.uploading : checklistText.attachFile}</span>
    </label>}
    <details className="qc-evidence">
      <summary>{count || !editable || quickFile ? checklistText.evidenceCount(count) : checklistText.addEvidence}</summary>
      {entries.map((entry) => {
        const link = safeLink(entry.url)
        return <div key={entry.id} className="qc-entry">
          {entry.is_withdrawn && <p className="muted">{checklistText.withdrawn} {entry.withdrawn_reason}</p>}
          {entry.note && <p>{entry.note}</p>}
          {link && <a href={link} target="_blank" rel="noreferrer">{checklistText.openLink}</a>}
          {entry.has_file && <a href={'/api' + path + '/evidence/' + entry.id + '/file'}>{checklistText.download}</a>}
          {editable && !entry.is_withdrawn && <details>
            <summary>{checklistText.withdraw}</summary>
            <form className="qc-form" onSubmit={(event) => withdraw(event, entry.id)}>
              <label>{checklistText.reason}<input name="reason" required /></label>
              <button disabled={action.pending}>{checklistText.confirmWithdraw}</button>
            </form>
          </details>}
        </div>
      })}
      {editable && <form className="qc-form" onSubmit={attach}>
        <label>{checklistText.evidenceKind}
          <select name="kind" value={kind} onChange={(event) => setKind(event.target.value)}>
            <option value="note">{checklistText.note}</option><option value="file">{checklistText.photoOrFile}</option><option value="link">{checklistText.link}</option>
          </select>
        </label>
        {kind === 'file' && <label>{checklistText.fileLimit}<input name="file" type="file" required /></label>}
        {kind === 'link' && <label>{checklistText.link}<input name="url" type="url" required /></label>}
        <label>{checklistText.note}<textarea name="note" required={kind === 'note'} /></label>
        <button disabled={action.pending}>{checklistText.attachEvidence}</button>
      </form>}
    </details>
    {action.error && <p role="alert" className="notice error">{action.error}</p>}
  </div>
}
