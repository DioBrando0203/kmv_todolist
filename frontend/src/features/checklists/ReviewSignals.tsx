import { checklistText } from '../../i18n/es/checklists'
import type { ChecklistItem } from '../../api/types'
import { QueryState } from '../../ui/QueryState'
import { useChecklistSignals } from './queries'

export function ReviewSignals({ path, items, onExpired }: { path: string; items: ChecklistItem[]; onExpired: () => void }) {
  const { result, retry } = useChecklistSignals(path, onExpired)
  const signals = result?.data
  if (!signals) return <QueryState error={result?.error} retry={retry} />
  return <section className="surface detail-card">
    <h2>{checklistText.signals}</h2>
    <p>{signals.verified_items} {checklistText.verifiedTasks}</p>
    {signals.alerts.map((alert, index) => <p className="notice" key={index}>
      {alert.kind === 'rapid_marking' ? checklistText.quickMarking : checklistText.lateEvidence} · {alert.item_ids.length} {checklistText.tasks}
    </p>)}
    {signals.sample_item_ids.length > 0 && <div className="actions"><p>{checklistText.sample}</p>{signals.sample_item_ids.map((id) =>
      <button key={id} onClick={() => {
        const task = document.getElementById('qc-task-' + id)
        task?.focus()
        task?.scrollIntoView({ block: 'center' })
      }}>{items.find((item) => item.id === id)?.text ?? checklistText.viewTask}</button>)}</div>}
  </section>
}
