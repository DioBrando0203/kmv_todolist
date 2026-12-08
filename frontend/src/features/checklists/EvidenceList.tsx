// ============================================================================
//  EvidenceList  ·  Comentarios y archivos de una tarea
//  - El diseñador comenta o adjunta mientras puede editar.
//  - El revisor de QC responde con el mismo campo mientras el checklist está en revisión;
//    lo que no subió el diseñador se muestra resaltado como respuesta de QC (PEN-18).
// ============================================================================
import { checklistText } from '../../i18n/es/checklists'
import type { ChangeEvent, FormEvent } from 'react'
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

export function EvidenceList({ entries, path, itemPath, ownerId, canWrite, reply, onExpired, onSaved }: {
  entries: Evidence[]
  path: string
  itemPath: string
  ownerId: number
  canWrite: boolean
  reply: boolean
  onExpired: () => void
  onSaved: () => void
}) {
  const action = useChecklistAction(onExpired, onSaved)
  const shown = entries.filter((entry) => !entry.is_withdrawn)

  function comment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const payload = new FormData(form)
    payload.set('kind', 'note')
    void action.attach(itemPath, payload, () => {
      form.reset()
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

  if (!canWrite && !shown.length) return null
  const placeholder = reply ? checklistText.reply : checklistText.comment
  return <div className="checklist-evidence">
    {shown.length > 0 && <ul className="checklist-notes">{shown.map((entry) => {
      const link = safeLink(entry.url)
      const fromReviewer = entry.uploaded_by_id !== ownerId
      return <li key={entry.id} className={fromReviewer ? 'checklist-reply' : undefined}>
        {fromReviewer && <strong>{checklistText.reviewerReply} </strong>}
        {entry.note}
        {link && <a href={link} target="_blank" rel="noreferrer">{checklistText.openLink}</a>}
        {entry.has_file && <a href={'/api' + path + '/evidence/' + entry.id + '/file'}>{checklistText.download}</a>}
      </li>
    })}</ul>}
    {canWrite && <form className="checklist-comment" onSubmit={comment}>
      <input className="checklist-comment-input" name="note" required aria-label={placeholder} placeholder={placeholder} />
      <button disabled={action.pending}>{reply ? checklistText.replyAction : checklistText.commentAction}</button>
      <label className="checklist-upload">
        <input className="sr-only" type="file" onChange={uploadFile} disabled={action.pending} />
        <span>{action.pending ? checklistText.uploading : checklistText.attachFile}</span>
      </label>
    </form>}
    {action.error && <p role="alert" className="notice error">{action.error}</p>}
  </div>
}
