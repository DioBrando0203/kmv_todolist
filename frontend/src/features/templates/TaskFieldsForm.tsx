import type { FormEvent } from 'react'

import type { TemplateTask } from '../../api/types'
import { review } from '../../i18n/es/review'
import { Button } from '../../ui/Button'
import { Checkbox } from '../../ui/Checkbox'
import { ActionError } from '../../ui/ErrorNotice'
import { Field } from '../../ui/Field'
import { Toolbar } from '../../ui/Layout'
import { useSaveTask, type TaskFields } from './queries'
import styles from './Templates.module.css'

// Form of one template task: new (with its section) or existing. Kinds follow qc_templates (SPEC-02).
interface TaskFieldsFormProps {
  versionId: number
  task?: TemplateTask
  sections?: string[]
}

export function TaskFieldsForm({ versionId, task, sections = [] }: TaskFieldsFormProps) {
  const t = review.draft
  const save = useSaveTask(versionId)
  const prefix = task ? `task-${task.id}` : 'task-new'

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const fields: TaskFields = {
      text: String(data.get('text') ?? '').trim(),
      help_text: String(data.get('help_text') ?? '').trim(),
      kind: String(data.get('kind') ?? 'check') as TemplateTask['kind'],
      required: data.has('required'),
      evidence_required: data.has('evidence_required'),
    }
    if (!task) fields.section_title = String(data.get('section') ?? '').trim()
    save.mutate({ id: task?.id, fields }, { onSuccess: () => !task && form.reset() })
  }

  return (
    <form className={styles.form} onSubmit={submit}>
      {!task && (
        <Field id={`${prefix}-section`} label={t.section}>
          {(control) => (
            <>
              <input {...control} name="section" list="template-sections" maxLength={200} required />
              <datalist id="template-sections">
                {sections.map((title) => (
                  <option key={title} value={title} />
                ))}
              </datalist>
            </>
          )}
        </Field>
      )}
      <Field id={`${prefix}-text`} label={t.task}>
        {(control) => <input {...control} name="text" defaultValue={task?.text} maxLength={300} required />}
      </Field>
      <Field id={`${prefix}-help`} label={t.help}>
        {(control) => <textarea {...control} name="help_text" defaultValue={task?.help_text} />}
      </Field>
      <Field id={`${prefix}-kind`} label={t.kind}>
        {(control) => (
          <select {...control} name="kind" defaultValue={task?.kind ?? 'check'}>
            {Object.entries(t.kinds).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        )}
      </Field>
      <Toolbar>
        <Checkbox name="required" label={t.required} defaultChecked={task?.required ?? true} />
        <Checkbox name="evidence_required" label={t.evidenceRequired} defaultChecked={task?.evidence_required} />
      </Toolbar>
      <div>
        <Button type="submit" variant={task ? 'secondary' : 'primary'} size="sm" loading={save.isPending}>
          {task ? t.saveTask : t.addTask}
        </Button>
      </div>
      <ActionError error={save.error} />
    </form>
  )
}
