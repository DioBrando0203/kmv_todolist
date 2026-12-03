import type { ChecklistItem } from '../../api/types'
import { QueryState } from '../../ui/QueryState'
import { useQuery } from '../jobs/useQuery'

export function ReviewSignals({ path, items, onExpired }: { path: string; items: ChecklistItem[]; onExpired: () => void }) {
  const { result, retry } = useQuery<{
    alerts: { kind: string; item_ids: number[] }[]
    sample_item_ids: number[]
    verified_items: number
  }>(path + '/signals', onExpired)
  const signals = result?.data
  if (!signals) return <QueryState error={result?.error} retry={retry} />
  return <section className="surface detail-card">
    <h2>Señales de revisión</h2>
    <p>{signals.verified_items} tareas verificadas</p>
    {signals.alerts.map((alert, index) => <p className="notice" key={index}>
      {alert.kind === 'rapid_marking' ? 'Marcado rápido' : 'Evidencia de último momento'} · {alert.item_ids.length} tareas
    </p>)}
    {signals.sample_item_ids.length > 0 && <div className="actions"><p>Muestra sugerida</p>{signals.sample_item_ids.map((id) =>
      <button key={id} onClick={() => {
        const task = document.getElementById('qc-task-' + id)
        task?.focus()
        task?.scrollIntoView({ block: 'center' })
      }}>{items.find((item) => item.id === id)?.text ?? 'Ver tarea'}</button>)}</div>}
  </section>
}
