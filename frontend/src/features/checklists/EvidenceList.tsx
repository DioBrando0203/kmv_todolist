// ============================================================================
//  EvidenceList  ·  Comentarios y archivos de una tarea
//  - Sin botón de guardar: el comentario se guarda al pulsar Enter o al salir
//    del campo, y el archivo apenas se elige. Aparecen en la lista al instante.
//  - El revisor de QC responde con el mismo campo desde que se inicia el checklist; lo suyo sale en rojo y con «Respuesta del revisor:» (PEN-18).
// ============================================================================
import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Paperclip } from 'lucide-react'
import { cn } from '../../lib/utils'
import { checklistText } from '../../i18n/es/checklists'
import type { Evidence } from '../../api/types'
import { Button } from '../../ui/button'
import { Input } from '../../ui/input'
import { useChecklistAction } from './queries'

function safeLink(value: string) {
  try {
    const url = new URL(value)
    return ['https:', 'http:'].includes(url.protocol) ? url.href : undefined
  } catch {
    return undefined
  }
}

const linkStyle = 'inline-flex items-center gap-1 font-medium underline underline-offset-4'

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
  const [draft, setDraft] = useState('')
  // Lo que se está guardando se muestra hasta que la lista del servidor lo traiga.
  const [sending, setSending] = useState<{ text: string; after: number } | null>(null)
  const [uploading, setUploading] = useState('')
  const shown = entries.filter((entry) => !entry.is_withdrawn)
  const firstImage = shown.find((entry) => entry.is_image)
  const pendingText = sending && shown.length <= sending.after ? sending.text : ''

  async function send(event?: FormEvent) {
    event?.preventDefault()
    const text = draft.trim()
    if (!text || action.pending) return
    const payload = new FormData()
    payload.set('kind', 'note')
    payload.set('note', text)
    setDraft('')
    setSending({ text, after: shown.length })
    if (!(await action.attach(itemPath, payload))) {
      setDraft(text)
      setSending(null)
    }
  }

  async function uploadFile(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return
    const payload = new FormData()
    payload.set('kind', 'file')
    payload.set('file', file)
    input.value = ''
    setUploading(file.name)
    await action.attach(itemPath, payload)
    setUploading('')
  }

  if (!canWrite && !shown.length) return null
  const pendingStyle = 'rounded-md bg-muted px-3 py-2 text-muted-foreground'
  return <div className="space-y-2 text-sm">
    {(shown.length > 0 || pendingText || uploading) && <ul className="space-y-1.5">
      {shown.map((entry) => {
        const link = safeLink(entry.url)
        const fromReviewer = entry.uploaded_by_id !== ownerId
        return <li key={entry.id} className={cn('space-x-1 rounded-md px-3 py-2 break-words',
          fromReviewer ? 'bg-reply-surface text-reply' : 'bg-muted')}>
          {fromReviewer && <strong className="font-semibold">{checklistText.reviewerReply}</strong>}
          {entry.note && <span className="whitespace-pre-wrap">{entry.note}</span>}
          {link && <a className={linkStyle} href={link} target="_blank" rel="noreferrer">{checklistText.openLink}</a>}
          {entry.id === firstImage?.id && <img
            className="mt-2 max-h-80 max-w-full rounded-md object-contain" loading="lazy"
            src={'/api' + path + '/evidence/' + entry.id + '/preview'} alt={checklistText.imagePreview} />}
          {entry.has_file && <a className={linkStyle} href={'/api' + path + '/evidence/' + entry.id + '/file'}>
            {checklistText.download}{entry.file_name && ': ' + entry.file_name}</a>}
        </li>
      })}
      {pendingText && <li className={pendingStyle}>{pendingText} · {checklistText.saving}</li>}
      {uploading && <li className={pendingStyle}>{checklistText.uploading} {uploading}</li>}
    </ul>}
    {canWrite && <form onSubmit={(event) => void send(event)} className="flex items-center gap-2">
      <Input value={draft} onChange={(event) => setDraft(event.target.value)} onBlur={() => void send()}
        aria-label={reply ? checklistText.replyLabel : checklistText.commentLabel}
        placeholder={reply ? checklistText.reply : checklistText.comment} />
      <Button asChild variant="outline" className="cursor-pointer focus-within:ring-3 focus-within:ring-ring/50">
        <label>
          <Paperclip aria-hidden />
          <span className="hidden sm:inline">{checklistText.attachShort}</span>
          <input className="sr-only" type="file" aria-label={checklistText.attachFile}
            onChange={(event) => void uploadFile(event)} disabled={action.pending} />
        </label>
      </Button>
    </form>}
    {action.error && <p role="alert" className="text-destructive">{action.error}</p>}
  </div>
}
