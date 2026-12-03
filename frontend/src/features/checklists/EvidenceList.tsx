import { useState, type FormEvent } from 'react'
import type { Evidence } from '../../api/types'
import { useChecklistAction } from './useChecklistAction'

function safeLink(value: string) {
  try {
    const url = new URL(value)
    return ['https:', 'http:'].includes(url.protocol) ? url.href : undefined
  } catch {
    return undefined
  }
}

export function EvidenceList({ entries, path, itemPath, editable, onExpired, onSaved }: {
  entries: Evidence[]
  path: string
  itemPath: string
  editable: boolean
  onExpired: () => void
  onSaved: () => void
}) {
  const [kind, setKind] = useState('note')
  const action = useChecklistAction(onExpired, onSaved)

  function attach(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    void action.run(itemPath + '/evidence', 'POST', new FormData(form), () => {
      form.reset()
      setKind('note')
      onSaved()
    })
  }

  function withdraw(event: FormEvent<HTMLFormElement>, entryId: number) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    void action.run(path + '/evidence/' + entryId + '/withdraw', 'POST', { reason: data.get('reason') })
  }

  if (!editable && !entries.length) return null
  return <details className="qc-evidence">
    <summary>Evidencias ({entries.filter((entry) => !entry.is_withdrawn).length})</summary>
    {entries.map((entry) => {
      const link = safeLink(entry.url)
      return <div key={entry.id} className="qc-entry">
        {entry.is_withdrawn && <p className="muted">Retirada: {entry.withdrawn_reason}</p>}
        {entry.note && <p>{entry.note}</p>}
        {link && <a href={link} target="_blank" rel="noreferrer">Abrir enlace</a>}
        {entry.has_file && <a href={'/api' + path + '/evidence/' + entry.id + '/file'}>Descargar archivo</a>}
        {editable && !entry.is_withdrawn && <details>
          <summary>Retirar evidencia</summary>
          <form className="qc-form" onSubmit={(event) => withdraw(event, entry.id)}>
            <label>Motivo<input name="reason" required /></label>
            <button disabled={action.pending}>Confirmar retiro</button>
          </form>
        </details>}
      </div>
    })}
    {editable && <form className="qc-form" onSubmit={attach}>
      <label>Tipo de evidencia
        <select name="kind" value={kind} onChange={(event) => setKind(event.target.value)}>
          <option value="note">Nota</option><option value="file">Foto o archivo</option><option value="link">Enlace</option>
        </select>
      </label>
      {kind === 'file' && <label>Archivo de hasta 20 MiB<input name="file" type="file" required /></label>}
      {kind === 'link' && <label>Enlace<input name="url" type="url" required /></label>}
      <label>Nota<textarea name="note" required={kind === 'note'} /></label>
      <button disabled={action.pending}>Adjuntar evidencia</button>
    </form>}
    {action.error && <p role="alert" className="notice error">{action.error}</p>}
  </details>
}
