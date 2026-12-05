import { Send } from 'lucide-react'
import type { FormEvent } from 'react'

import { api } from '../../api/client'
import { checklists } from '../../i18n/es/checklists'
import { Button } from '../../ui/Button'
import { Card } from '../../ui/Card'
import { Checkbox } from '../../ui/Checkbox'
import { Disclosure } from '../../ui/Disclosure'
import { ActionError } from '../../ui/ErrorNotice'
import { Field } from '../../ui/Field'
import { Toolbar } from '../../ui/Layout'
import styles from './Checklist.module.css'
import { checklistPath, useChecklistWrite } from './queries'

// Owner actions while the checklist is open: add a missing task (optionally proposed for the
// template) and send it to review. Django checks required tasks and evidence (SPEC-03, SPEC-04).
interface AddTaskBody {
  section_title: string
  text: string
  required: boolean
  propose: boolean
}

interface DesignerPanelProps {
  checklistId: number
  sections: string[]
  stamp: string
}

export function DesignerPanel({ checklistId, sections, stamp }: DesignerPanelProps) {
  const t = checklists.designer
  const add = useChecklistWrite(checklistId, (body: AddTaskBody) => api.post(checklistPath(checklistId, '/items'), body))
  // The submit remembers the stamp it was sent with: its error only shows while the tasks are unchanged.
  const submit = useChecklistWrite<string>(checklistId, () => api.post(checklistPath(checklistId, '/submit')))

  const addTask = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const body = {
      section_title: String(data.get('section') ?? '').trim(),
      text: String(data.get('task') ?? '').trim(),
      required: data.has('required'),
      propose: data.has('propose'),
    }
    add.mutate(body, { onSuccess: () => form.reset() })
  }

  return (
    <Card title={t.submit} titleId={`submit-${checklistId}`}>
      <p className={styles.help}>{t.submitHelp}</p>
      <Disclosure summary={t.addTask}>
        <form className={styles.inlineForm} onSubmit={addTask}>
          <Field id={`new-section-${checklistId}`} label={t.section}>
            {(control) => (
              <>
                <input {...control} name="section" list={`sections-${checklistId}`} maxLength={200} required />
                <datalist id={`sections-${checklistId}`}>
                  {sections.map((title) => (
                    <option key={title} value={title} />
                  ))}
                </datalist>
              </>
            )}
          </Field>
          <Field id={`new-task-${checklistId}`} label={t.task}>
            {(control) => <input {...control} name="task" maxLength={300} required />}
          </Field>
          <Toolbar>
            <Checkbox name="required" label={t.required} />
            <Checkbox name="propose" label={t.propose} />
          </Toolbar>
          <div>
            <Button type="submit" size="sm" loading={add.isPending}>
              {t.addTask}
            </Button>
          </div>
          <ActionError error={add.error} />
        </form>
      </Disclosure>
      <div>
        <Button variant="primary" icon={<Send aria-hidden="true" />} loading={submit.isPending} onClick={() => submit.mutate(stamp)}>
          {t.submit}
        </Button>
      </div>
      <ActionError error={submit.variables === stamp ? submit.error : null} />
    </Card>
  )
}
