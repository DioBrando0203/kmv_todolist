import { useState, type FormEvent } from 'react'
import { useChecklistAction } from './useChecklistAction'

interface Props {
  path: string
  onExpired: () => void
  onSaved: () => void
}

export function DesignerActions({ path, onExpired, onSaved }: Props) {
  const action = useChecklistAction(onExpired, onSaved)
  function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    void action.run(path + '/items', 'POST', {
      section_title: data.get('section'), text: data.get('task'), required: data.has('required'), propose: data.has('propose'),
    }, () => { form.reset(); onSaved() })
  }

  return <section className="surface detail-card">
    <details>
      <summary>Agregar tarea</summary>
      <form className="qc-form" onSubmit={add}>
        <label>Sección<input name="section" maxLength={200} required /></label>
        <label>Tarea<input name="task" maxLength={300} required /></label>
        <label className="user-checkbox"><input type="checkbox" name="required" /> Obligatoria</label>
        <label className="user-checkbox"><input type="checkbox" name="propose" /> Proponer para la plantilla</label>
        <button disabled={action.pending}>Agregar tarea</button>
      </form>
    </details>
    <div className="actions"><button className="primary" disabled={action.pending}
      onClick={() => void action.run(path + '/submit', 'POST')}>Enviar a revisión</button></div>
    {action.error && <p role="alert" className="notice error">{action.error}</p>}
  </section>
}

export function ReviewerActions({ path, onExpired, onSaved }: Props) {
  const action = useChecklistAction(onExpired, onSaved)
  const [decision, setDecision] = useState('approved')

  function review(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    void action.run(path + '/review', 'POST', { decision, comments: data.get('comments') })
  }

  return <section className="surface detail-card">
    <h2>Decisión de QC</h2>
    <form className="qc-form" onSubmit={review}>
      <label>Decisión<select value={decision} onChange={(event) => setDecision(event.target.value)}>
        <option value="approved">Aprobar</option><option value="returned">Devolver para corrección</option>
      </select></label>
      <label>Comentarios<textarea name="comments" required={decision === 'returned'} /></label>
      <button className="primary" disabled={action.pending}>{decision === 'approved' ? 'Aprobar checklist' : 'Devolver checklist'}</button>
    </form>
    {action.error && <p role="alert" className="notice error">{action.error}</p>}
  </section>
}
