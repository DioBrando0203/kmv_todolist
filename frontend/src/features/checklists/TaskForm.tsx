import type { FormEvent } from 'react'

import type { ChecklistItem, ItemStatus } from '../../api/types'
import { checklists } from '../../i18n/es/checklists'
import { common } from '../../i18n/es/common'
import { Button } from '../../ui/Button'
import { Field } from '../../ui/Field'
import { Toolbar } from '../../ui/Layout'
import styles from './Checklist.module.css'

// The value of a text, number or link task, or the reason why a task does not apply (SPEC-03).
export interface MarkBody {
  status: ItemStatus
  value?: unknown
  na_reason?: string
}

interface TaskFormProps {
  mode: 'value' | 'reason'
  item: ChecklistItem
  pending: boolean
  onSubmit: (body: MarkBody) => void
  onCancel: () => void
}

const INPUT_TYPE: Record<string, string> = { text: 'text', link: 'url', number: 'number' }

export function TaskForm({ mode, item, pending, onSubmit, onCancel }: TaskFormProps) {
  const t = checklists.task
  const current = typeof item.value === 'string' || typeof item.value === 'number' ? item.value : ''

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    if (mode === 'reason') {
      onSubmit({ status: 'not_applicable', na_reason: String(data.get('reason') ?? '').trim() })
      return
    }
    const raw = String(data.get('value') ?? '').trim()
    onSubmit({ status: 'done', value: item.kind === 'number' ? Number(raw) : raw })
  }

  return (
    <form className={styles.inlineForm} onSubmit={submit}>
      <Field id={`${mode}-${item.id}`} label={mode === 'reason' ? t.reasonLabel : t.valueLabel}>
        {(control) =>
          mode === 'reason' ? (
            <input {...control} name="reason" defaultValue={item.na_reason} maxLength={500} required autoFocus />
          ) : (
            <input
              {...control}
              name="value"
              type={INPUT_TYPE[item.kind] ?? 'text'}
              step={item.kind === 'number' ? 'any' : undefined}
              defaultValue={current}
              required
              autoFocus
            />
          )
        }
      </Field>
      <Toolbar>
        <Button type="submit" variant="primary" size="sm" loading={pending}>
          {mode === 'reason' ? t.confirmReason : t.complete}
        </Button>
        <Button size="sm" disabled={pending} onClick={onCancel}>
          {common.cancel}
        </Button>
      </Toolbar>
    </form>
  )
}
