// ============================================================================
//  TemplateTaskForm  ·  Agregar o editar una tarea de la plantilla
//  - Sólo sección, nombre de la tarea y ayuda opcional: sin tipo, obligatoria ni evidencia (PEN-18).
// ============================================================================
import { templatesText } from '../../i18n/es/templates'
import type { FormEvent } from 'react'
import type { TemplateTask } from '../../api/types'
import { useTemplateActions } from './queries'

export function TemplateTaskForm({ path, task, sections, onExpired, onSaved }: {
  path: string
  task?: TemplateTask
  sections: string[]
  onExpired: () => void
  onSaved: () => void
}) {
  const action = useTemplateActions(onExpired, onSaved)
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const fields = {
      text: data.get('text'), help_text: data.get('help_text'),
    }
    void action.saveTask(path, task?.id,
      task ? fields : { ...fields, section_title: data.get('section') },
      () => { if (!task) form.reset(); onSaved() })
  }
  return <form className="qc-form" onSubmit={save}>
    {!task && <label>{templatesText.section}
      <input name="section" list="template-sections" maxLength={200} required />
      <datalist id="template-sections">{sections.map((title) => <option key={title} value={title} />)}</datalist>
    </label>}
    <label>{templatesText.task}<input name="text" defaultValue={task?.text} maxLength={300} required /></label>
    <label>{templatesText.help}<textarea name="help_text" defaultValue={task?.help_text} /></label>
    <button disabled={action.pending}>{task ? templatesText.save : templatesText.addTask}</button>
    {action.error && <p role="alert" className="notice error">{action.error}</p>}
  </form>
}
