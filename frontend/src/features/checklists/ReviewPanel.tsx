import { useState, type FormEvent } from 'react'

import { api } from '../../api/client'
import { checklists } from '../../i18n/es/checklists'
import { Button } from '../../ui/Button'
import { Card } from '../../ui/Card'
import { ActionError } from '../../ui/ErrorNotice'
import { Field } from '../../ui/Field'
import { Notice } from '../../ui/Notice'
import base from './Checklist.module.css'
import styles from './Review.module.css'
import { checklistPath, useChecklistWrite } from './queries'

// QC decision on a submitted checklist (SPEC-04). Returning needs comments. Django refuses a review
// by the owner (RQ-09); the panel is only shown to a reviewer who is not the owner.
type Decision = 'approved' | 'returned'

export function ReviewPanel({ checklistId }: { checklistId: number }) {
  const t = checklists.review
  const [decision, setDecision] = useState<Decision>('approved')
  const review = useChecklistWrite(checklistId, (body: { decision: Decision; comments: string }) =>
    api.post(checklistPath(checklistId, '/review'), body),
  )

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const comments = String(new FormData(event.currentTarget).get('comments') ?? '').trim()
    review.mutate({ decision, comments })
  }

  if (review.isSuccess) return <Notice tone="success">{t.done[review.variables.decision]}</Notice>

  return (
    <Card title={t.title} titleId={`review-${checklistId}`}>
      <form className={base.inlineForm} onSubmit={submit}>
        <fieldset className={styles.choices}>
          <legend className={styles.legend}>{t.decision}</legend>
          {(['approved', 'returned'] as const).map((value) => (
            <label key={value} className={styles.choice}>
              <input
                type="radio"
                name="decision"
                value={value}
                checked={decision === value}
                onChange={() => setDecision(value)}
              />
              {value === 'approved' ? t.approve : t.return}
            </label>
          ))}
        </fieldset>
        <Field id={`comments-${checklistId}`} label={t.comments} help={t.commentsHelp}>
          {(control) => <textarea {...control} name="comments" required={decision === 'returned'} />}
        </Field>
        <div>
          <Button type="submit" variant={decision === 'approved' ? 'primary' : 'secondary'} loading={review.isPending}>
            {decision === 'approved' ? t.approveSubmit : t.returnSubmit}
          </Button>
        </div>
        <ActionError error={review.error} />
      </form>
    </Card>
  )
}
