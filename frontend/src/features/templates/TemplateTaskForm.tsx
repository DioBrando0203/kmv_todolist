// ============================================================================
//  TemplateTaskForm  ·  Agregar o editar una tarea de la plantilla
//  - Sólo sección, nombre de la tarea y ayuda opcional: sin tipo, obligatoria ni evidencia (PEN-18).
// ============================================================================
import { Input } from '../../ui/input'
import { Button } from '../../ui/button'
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
      text: data.get('text'), help_text: task?.help_text ?? '',
    }
    void action.saveTask(path, task?.id,
      task ? fields : { ...fields, section_title: sections.at(-1) ?? templatesText.generalSection },
      () => { if (!task) form.reset(); onSaved() })
  }
  return <form className="space-y-4" onSubmit={save}>
    <label className="grid gap-1.5 text-sm font-medium">{templatesText.task}<Input name="text" defaultValue={task?.text} maxLength={300} required /></label>
    <div className="flex flex-wrap gap-2">
      <Button disabled={action.pending}>{task ? templatesText.save : templatesText.addTask}</Button>
      {task && <Button type="button" variant="outline" disabled={action.pending}
        onClick={() => { if (window.confirm(templatesText.confirmDeleteTask)) void action.deleteTask(path, task.id) }}>{templatesText.deleteTask}</Button>}
    </div>
    {action.error && <p role="alert" className="text-sm text-destructive">{action.error}</p>}
  </form>
}
