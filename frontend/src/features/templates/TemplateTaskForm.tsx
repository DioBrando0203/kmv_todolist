import type { FormEvent } from 'react'
import type { TemplateTask } from '../../api/types'
import { useChecklistAction } from '../checklists/useChecklistAction'

export function TemplateTaskForm({ path, task, sections, onExpired, onSaved }: {
  path: string
  task?: TemplateTask
  sections: string[]
  onExpired: () => void
  onSaved: () => void
}) {
  const action = useChecklistAction(onExpired, onSaved)
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const fields = {
      text: data.get('text'), help_text: data.get('help_text'), kind: data.get('kind'),
      required: data.has('required'), evidence_required: data.has('evidence_required'),
    }
    void action.run(task ? path + '/items/' + task.id : path + '/items', task ? 'PATCH' : 'POST',
      task ? fields : { ...fields, section_title: data.get('section') },
      () => { if (!task) form.reset(); onSaved() })
  }
  return <form className="qc-form" onSubmit={save}>
    {!task && <label>Sección
      <input name="section" list="template-sections" maxLength={200} required />
      <datalist id="template-sections">{sections.map((title) => <option key={title} value={title} />)}</datalist>
    </label>}
    <label>Tarea<input name="text" defaultValue={task?.text} maxLength={300} required /></label>
    <label>Ayuda<textarea name="help_text" defaultValue={task?.help_text} /></label>
    <label>Tipo<select name="kind" defaultValue={task?.kind ?? 'check'}>
      <option value="check">Verificación</option><option value="text">Texto</option><option value="number">Número</option>
      <option value="file">Archivo</option><option value="link">Enlace</option>
    </select></label>
    <label className="user-checkbox"><input name="required" type="checkbox" defaultChecked={task?.required ?? true} /> Obligatoria</label>
    <label className="user-checkbox"><input name="evidence_required" type="checkbox" defaultChecked={task?.evidence_required} /> Requiere evidencia</label>
    <button disabled={action.pending}>{task ? 'Guardar cambios' : 'Agregar tarea'}</button>
    {action.error && <p role="alert" className="notice error">{action.error}</p>}
  </form>
}
