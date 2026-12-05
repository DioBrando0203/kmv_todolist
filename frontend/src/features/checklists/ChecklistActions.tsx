import { checklistText } from '../../i18n/es/checklists'
import { useState, type FormEvent } from 'react'
import { useChecklistAction } from './queries'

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
    void action.addTask(path, {
      section_title: data.get('section'), text: data.get('task'), required: data.has('required'), propose: data.has('propose'),
    }, () => { form.reset(); onSaved() })
  }

  return <section className="surface detail-card">
    <details>
      <summary>{checklistText.addTask}</summary>
      <form className="qc-form" onSubmit={add}>
        <label>{checklistText.section}<input name="section" maxLength={200} required /></label>
        <label>{checklistText.task}<input name="task" maxLength={300} required /></label>
        <label className="user-checkbox"><input type="checkbox" name="required" /> {checklistText.required}</label>
        <label className="user-checkbox"><input type="checkbox" name="propose" /> {checklistText.propose}</label>
        <button disabled={action.pending}>{checklistText.addTask}</button>
      </form>
    </details>
    <div className="actions"><button className="primary" disabled={action.pending}
      onClick={() => void action.submit(path)}>{checklistText.submit}</button></div>
    {action.error && <p role="alert" className="notice error">{action.error}</p>}
  </section>
}

export function ReviewerActions({ path, onExpired, onSaved }: Props) {
  const action = useChecklistAction(onExpired, onSaved)
  const [decision, setDecision] = useState('approved')

  function review(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    void action.decide(path, decision, data.get('comments'))
  }

  return <section className="surface detail-card">
    <h2>{checklistText.decisionTitle}</h2>
    <form className="qc-form" onSubmit={review}>
      <label>{checklistText.decision}<select value={decision} onChange={(event) => setDecision(event.target.value)}>
        <option value="approved">{checklistText.approve}</option><option value="returned">{checklistText.returnForChanges}</option>
      </select></label>
      <label>{checklistText.comments}<textarea name="comments" required={decision === 'returned'} /></label>
      <button className="primary" disabled={action.pending}>{decision === 'approved' ? checklistText.approveChecklist : checklistText.returnChecklist}</button>
    </form>
    {action.error && <p role="alert" className="notice error">{action.error}</p>}
  </section>
}
