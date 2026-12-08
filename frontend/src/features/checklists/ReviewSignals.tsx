// ============================================================================
//  ReviewSignals  ·  Señales para el revisor de QC (SPEC-05)
//  - Tareas verificadas, alertas de marcado rápido o evidencia de último momento
//    y la muestra sugerida: cada botón lleva a esa tarea.
// ============================================================================
import { checklistText } from '../../i18n/es/checklists'
import type { ChecklistItem } from '../../api/types'
import { QueryState } from '../../ui/QueryState'
import { Badge } from '../../ui/badge'
import { Button } from '../../ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../ui/card'
import { useChecklistSignals } from './queries'

export function ReviewSignals({ path, items, onExpired }: { path: string; items: ChecklistItem[]; onExpired: () => void }) {
  const { result, retry } = useChecklistSignals(path, onExpired)
  const signals = result?.data
  if (!signals) return <QueryState error={result?.error} retry={retry} />
  return <Card size="sm">
    <CardHeader>
      <CardTitle><h3 className="font-semibold">{checklistText.signals}</h3></CardTitle>
      <CardDescription>{signals.verified_items} {checklistText.verifiedTasks}</CardDescription>
    </CardHeader>
    {(signals.alerts.length > 0 || signals.sample_item_ids.length > 0) && <CardContent className="space-y-3">
      {signals.alerts.length > 0 && <div className="flex flex-wrap gap-2">{signals.alerts.map((alert, index) =>
        <Badge key={index} variant="destructive">
          {alert.kind === 'rapid_marking' ? checklistText.quickMarking : checklistText.lateEvidence} · {alert.item_ids.length} {checklistText.tasks}
        </Badge>)}
      </div>}
      {signals.sample_item_ids.length > 0 && <div className="space-y-2">
        <p className="font-medium">{checklistText.sample}</p>
        <div className="flex flex-wrap gap-2">{signals.sample_item_ids.map((id) => <Button key={id} size="sm" variant="outline"
          onClick={() => {
            const task = document.getElementById('qc-task-' + id)
            task?.focus()
            task?.scrollIntoView({ block: 'center' })
          }}>{items.find((item) => item.id === id)?.text ?? checklistText.viewTask}</Button>)}
        </div>
      </div>}
    </CardContent>}
  </Card>
}
