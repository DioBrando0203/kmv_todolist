// TemplateAssignmentsPage - Asignaciones de plantillas por alcance.
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { useRouteSession } from '../../api/sessionContext'
import { useQuery } from '../../api/useQuery'
import { useApiAction } from '../../api/useApiAction'
import { templatesText as text } from '../../i18n/es/templates'
import { routes } from '../../lib/routes'
import { Button } from '../../ui/button'
import { Input } from '../../ui/input'
import { QueryState } from '../../ui/QueryState'
import { useTemplates } from './queries'

type Assignment = { id: number; template_id: number; template_name: string; sheet_id: string; project_reference: string }
type Sheet = { sheet_id: string; name: string }

export default function TemplateAssignmentsPage() {
  const { onExpired } = useRouteSession()
  const assignments = useQuery<Assignment[]>('/templates/assignments', onExpired)
  const sheets = useQuery<Sheet[]>('/templates/assignment-sheets', onExpired)
  const templates = useTemplates(onExpired)
  const action = useApiAction(onExpired, assignments.retry)
  const [scope, setScope] = useState('all')
  const [sheet, setSheet] = useState('')
  const [project, setProject] = useState('')
  const [template, setTemplate] = useState('')
  const selectStyle = 'min-h-9 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:ring-3 focus-visible:ring-ring/50'
  if (!assignments.result?.data) return <QueryState error={assignments.result?.error} retry={assignments.retry} />
  if (!sheets.result?.data) return <QueryState error={sheets.result?.error} retry={sheets.retry} />
  if (!templates.result?.data) return <QueryState error={templates.result?.error} retry={templates.retry} />
  const sheetRows = sheets.result.data
  const published = templates.result.data.filter((item) => item.current_version !== null)
  const scopeSheet = scope === 'all' ? '' : sheet
  const scopeProject = scope === 'project' ? project.trim().toLowerCase() : ''
  const existing = assignments.result.data.find((item) => item.sheet_id === scopeSheet && item.project_reference === scopeProject)

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void action.run('/templates/assignments', 'POST', {
      template_id: Number(template), sheet_id: scope === 'all' ? '' : sheet,
      project_reference: scope === 'project' ? project.trim() : '',
    })
  }

  return <section className="space-y-6">
    <Link className="font-medium hover:underline" to={routes.templates}>{text.back}</Link>
    <h1 className="text-2xl font-semibold tracking-tight">{text.assignments}</h1>
    <form onSubmit={save} className="max-w-lg space-y-4">
      <label className="grid gap-1.5 text-sm font-medium">{text.template}
        <select className={selectStyle} value={template} onChange={(event) => setTemplate(event.target.value)} required>
          <option value="">{text.selectTemplate}</option>
          {published.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </label>
      <label className="grid gap-1.5 text-sm font-medium">{text.assignmentScope}
        <select className={selectStyle} value={scope} onChange={(event) => setScope(event.target.value)}>
          <option value="all">{text.allProjects}</option><option value="sheet">{text.wholeSheet}</option><option value="project">{text.oneProject}</option>
        </select>
      </label>
      {scope !== 'all' && <label className="grid gap-1.5 text-sm font-medium">{text.sheet}
        <select className={selectStyle} value={sheet} onChange={(event) => setSheet(event.target.value)} required>
          <option value="">{text.selectSheet}</option>
          {sheetRows.map((item) => <option key={item.sheet_id} value={item.sheet_id}>{item.name}</option>)}
        </select>
      </label>}
      {scope === 'project' && <label className="grid gap-1.5 text-sm font-medium">{text.tracking}
        <Input value={project} onChange={(event) => setProject(event.target.value)} required maxLength={120} />
      </label>}
      {existing && (scope !== 'project' || project.trim()) && <p role="status" className="text-sm text-muted-foreground">{text.replaceAssignment} {existing.template_name}</p>}
      <Button disabled={action.pending || !template || (scope === 'project' && !project.trim())}>{text.assign}</Button>
      {action.error && <p role="alert" className="text-destructive">{action.error}</p>}
    </form>
    <section className="space-y-3"><h2 className="text-lg font-semibold">{text.currentAssignments}</h2>
      {!assignments.result.data.length && <p className="text-sm text-muted-foreground">{text.noAssignments}</p>}
      <ul>{assignments.result.data.map((item) => <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 border-t py-3">
        <div><p className="font-medium">{item.template_name}</p><p className="text-sm text-muted-foreground">
          {item.sheet_id ? (sheetRows.find((row) => row.sheet_id === item.sheet_id)?.name ?? item.sheet_id) : text.allProjects}
          {item.project_reference && ' ? ' + item.project_reference}
        </p></div>
        <Button variant="outline" disabled={action.pending} onClick={() => void action.run('/templates/assignments/' + item.id + '/remove', 'POST')}>{text.removeAssignment}</Button>
      </li>)}</ul>
    </section>
  </section>
}
