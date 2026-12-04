import { useState } from 'react'
import type { Job, TemplateSummary, TemplateVersion } from '../../api/types'
import { QueryState } from '../../ui/QueryState'
import { useQuery } from '../jobs/useQuery'
import { useChecklistAction } from './useChecklistAction'

interface Props {
  job: Job
  onExpired: () => void
  onStarted: () => void
}

function PublishedChecklist({ template, job, onExpired, onStarted }: Props & { template: TemplateSummary }) {
  const { result, retry } = useQuery<TemplateVersion>('/templates/' + template.id + '/current', onExpired)
  const action = useChecklistAction(onExpired, onStarted)
  const version = result?.data
  if (!version) return <QueryState error={result?.error} retry={retry} />

  return <div className="qc-form">
    <div>
      <h3>{template.name}</h3>
      <p className="muted">Versión {version.number}</p>
    </div>
    {version.sections.map((section) => <div className="qc-task" key={section.id}>
      <h3>{section.title}</h3>
      <ul className="checklist-preview">
        {section.items.map((item) => <li key={item.id}>
          {item.text}
          {item.help_text && <small>{item.help_text}</small>}
          {(item.required || item.evidence_required) && <small>
            {[item.required && 'Obligatoria', item.evidence_required && 'Requiere evidencia'].filter(Boolean).join(' · ')}
          </small>}
        </li>)}
      </ul>
    </div>)}
    {action.error && <p role="alert" className="notice error">{action.error}</p>}
    <button className="primary" disabled={action.pending} onClick={() => void action.run('/checklists', 'POST', {
      sheet_id: job.sheet_id, row_id: job.row_id, template_id: template.id,
    })}>{action.pending ? 'Iniciando…' : 'Iniciar checklist'}</button>
  </div>
}

export function StartChecklist(props: Props) {
  const { result, retry } = useQuery<TemplateSummary[]>('/templates', props.onExpired)
  const [selectedId, setSelectedId] = useState('')
  const templates = result?.data?.filter((template) => template.current_version !== null)

  if (!templates) return <QueryState error={result?.error} retry={retry} />
  if (!templates.length) return <p className="muted">Aún no hay una plantilla publicada. El revisor puede publicarla desde Plantillas.</p>
  const selected = templates.length === 1 ? templates[0] : templates.find((template) => String(template.id) === selectedId)

  return <>
    {templates.length > 1 && <div className="qc-form"><label>Plantilla publicada
      <select value={selected ? String(selected.id) : ''} onChange={(event) => setSelectedId(event.target.value)}>
        <option value="">Seleccionar plantilla</option>
        {templates.map((template) => <option key={template.id} value={template.id}>{template.name}</option>)}
      </select>
    </label></div>}
    {selected && <PublishedChecklist key={selected.id} template={selected} {...props} />}
  </>
}
