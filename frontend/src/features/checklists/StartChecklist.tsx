// ============================================================================
//  StartChecklist  ·  Vista previa de la plantilla publicada e inicio del checklist
//  - Muestra sólo los nombres de las tareas por sección, sin requisitos (PEN-18).
// ============================================================================
import { checklistText } from '../../i18n/es/checklists'
import { useState } from 'react'
import type { Job, TemplateSummary } from '../../api/types'
import { QueryState } from '../../ui/QueryState'
import { useChecklistAction, usePublishedTemplates, usePublishedVersion } from './queries'

interface Props {
  job: Job
  onExpired: () => void
  onStarted: () => void
}

function PublishedChecklist({ template, job, onExpired, onStarted }: Props & { template: TemplateSummary }) {
  const { result, retry } = usePublishedVersion(template.id, onExpired)
  const action = useChecklistAction(onExpired, onStarted)
  const version = result?.data
  if (!version) return <QueryState error={result?.error} retry={retry} />

  return <div className="qc-form">
    <div>
      <h3>{template.name}</h3>
      <p className="muted">{checklistText.version} {version.number}</p>
    </div>
    {version.sections.map((section) => <div className="qc-task" key={section.id}>
      <h3>{section.title}</h3>
      <ul className="checklist-preview">
        {section.items.map((item) => <li key={item.id}>
          {item.text}
          {item.help_text && <small>{item.help_text}</small>}
        </li>)}
      </ul>
    </div>)}
    {action.error && <p role="alert" className="notice error">{action.error}</p>}
    <button className="primary" disabled={action.pending} onClick={() => void action.start(job.sheet_id, job.row_id, template.id)}>{action.pending ? checklistText.starting : checklistText.start}</button>
  </div>
}

export function StartChecklist(props: Props) {
  const { result, retry } = usePublishedTemplates(props.onExpired)
  const [selectedId, setSelectedId] = useState('')
  const templates = result?.data?.filter((template) => template.current_version !== null)

  if (!templates) return <QueryState error={result?.error} retry={retry} />
  if (!templates.length) return <p className="muted">{checklistText.missingTemplate}</p>
  const selected = templates.length === 1 ? templates[0] : templates.find((template) => String(template.id) === selectedId)

  return <>
    {templates.length > 1 && <div className="qc-form"><label>{checklistText.publishedTemplate}
      <select value={selected ? String(selected.id) : ''} onChange={(event) => setSelectedId(event.target.value)}>
        <option value="">{checklistText.selectTemplate}</option>
        {templates.map((template) => <option key={template.id} value={template.id}>{template.name}</option>)}
      </select>
    </label></div>}
    {selected && <PublishedChecklist key={selected.id} template={selected} {...props} />}
  </>
}
