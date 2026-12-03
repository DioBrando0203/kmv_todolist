import { useState, type FormEvent } from 'react'
import type { ChecklistItem } from '../../api/types'
import { EvidenceList } from './EvidenceList'
import { useChecklistAction } from './useChecklistAction'

const statusLabels = { pending: 'Pendiente', done: 'Completada', not_applicable: 'No aplica' }

export function TaskCard({ item, path, editable, canVerify, onExpired, onSaved }: {
  item: ChecklistItem
  path: string
  editable: boolean
  canVerify: boolean
  onExpired: () => void
  onSaved: () => void
}) {
  const [status, setStatus] = useState(item.status)
  const action = useChecklistAction(onExpired, onSaved)
  const itemPath = path + '/items/' + item.id
  const hasValue = item.kind === 'number' || item.kind === 'text' || item.kind === 'link'

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const rawValue = data.get('value')
    void action.run(itemPath, 'PATCH', {
      status,
      na_reason: data.get('reason') ?? '',
      value: rawValue !== null && item.kind === 'number' ? Number(rawValue) : rawValue,
    })
  }

  return <article className="qc-task" id={'qc-task-' + item.id} tabIndex={-1}>
    <div className="qc-heading"><h3>{item.text}</h3><span className="status">{statusLabels[item.status]}</span></div>
    {item.help_text && <p className="muted">{item.help_text}</p>}
    {(item.required || item.evidence_required) && <p className="muted">
      {[item.required && 'Obligatoria', item.evidence_required && 'Requiere evidencia'].filter(Boolean).join(' · ')}
    </p>}
    {!editable && item.na_reason && <p>Motivo: {item.na_reason}</p>}
    {!editable && (typeof item.value === 'string' || typeof item.value === 'number') && <p>Valor: {item.value}</p>}
    {item.verified_by_name && <p className="muted">Verificada por {item.verified_by_name}</p>}
    {editable && <form className="qc-form" onSubmit={save}>
      <label>Estado de la tarea<select value={status} onChange={(event) => setStatus(event.target.value as ChecklistItem['status'])}>
        <option value="pending">Pendiente</option><option value="done">Completada</option><option value="not_applicable">No aplica</option>
      </select></label>
      {status === 'not_applicable' && <label>Motivo<input name="reason" defaultValue={item.na_reason} required /></label>}
      {status === 'done' && hasValue && <label>Valor
        <input name="value" type={item.kind === 'text' ? 'text' : item.kind === 'link' ? 'url' : 'number'}
          step={item.kind === 'number' ? 'any' : undefined}
          defaultValue={typeof item.value === 'string' || typeof item.value === 'number' ? item.value : ''} required />
      </label>}
      <button disabled={action.pending}>Guardar tarea</button>
    </form>}
    <EvidenceList entries={item.evidence} path={path} itemPath={itemPath} editable={editable} onExpired={onExpired} onSaved={onSaved} />
    {canVerify && !item.verified_by_name && <button disabled={action.pending}
      onClick={() => void action.run(itemPath + '/verify', 'POST')}>Marcar verificada</button>}
    {action.error && <p role="alert" className="notice error">{action.error}</p>}
  </article>
}
