import type { FormEvent } from 'react'
import type { Job, TemplateSummary } from '../../api/types'
import { QueryState } from '../../ui/QueryState'
import { useQuery } from '../jobs/useQuery'
import { useChecklistAction } from './useChecklistAction'

export function StartChecklist({ job, onExpired, onStarted }: {
  job: Job
  onExpired: () => void
  onStarted: () => void
}) {
  const { result, retry } = useQuery<TemplateSummary[]>('/templates', onExpired)
  const action = useChecklistAction(onExpired, onStarted)
  const templates = result?.data?.filter((template) => template.current_version !== null)

  function start(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    void action.run('/checklists', 'POST', {
      sheet_id: job.sheet_id, row_id: job.row_id, template_id: Number(data.get('template')),
    })
  }

  if (!templates) return <QueryState error={result?.error} retry={retry} />
  if (!templates.length) return <p className="muted">No hay plantillas publicadas para iniciar el checklist.</p>

  return <form className="qc-form" onSubmit={start}>
    <label>Plantilla publicada
      <select name="template" defaultValue="" required>
        <option value="" disabled>Seleccionar plantilla</option>
        {templates.map((template) => <option key={template.id} value={template.id}>{template.name}</option>)}
      </select>
    </label>
    {action.error && <p role="alert" className="notice error">{action.error}</p>}
    <button className="primary" disabled={action.pending}>Iniciar checklist</button>
  </form>
}
