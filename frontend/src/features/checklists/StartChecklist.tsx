// ============================================================================
//  StartChecklist  ·  Vista previa de la plantilla publicada e inicio del checklist
//  - Muestra sólo los nombres de las tareas por sección, sin requisitos (PEN-18).
//  - Con varias plantillas publicadas, el diseñador elige una primero.
// ============================================================================
import { useState } from 'react'
import { checklistText } from '../../i18n/es/checklists'
import type { Job, TemplateSummary } from '../../api/types'
import { QueryState } from '../../ui/QueryState'
import { Button } from '../../ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../../ui/card'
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

  return <Card>
    <CardHeader>
      <CardTitle><h3 className="font-semibold">{template.name}</h3></CardTitle>
      <CardDescription>{checklistText.version} {version.number}</CardDescription>
    </CardHeader>
    <CardContent className="space-y-4">
      {version.sections.map((section) => <div key={section.id} className="space-y-1">
        <h4 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{section.title}</h4>
        <ul className="list-disc space-y-1 pl-5">
          {section.items.map((item) => <li key={item.id}>
            {item.text}
            {item.help_text && <span className="block text-muted-foreground">{item.help_text}</span>}
          </li>)}
        </ul>
      </div>)}
      {action.error && <p role="alert" className="text-destructive">{action.error}</p>}
    </CardContent>
    <CardFooter className="justify-end">
      <Button disabled={action.pending} onClick={() => void action.start(job.sheet_id, job.row_id, template.id)}>
        {action.pending ? checklistText.starting : checklistText.start}
      </Button>
    </CardFooter>
  </Card>
}

export function StartChecklist(props: Props) {
  const { result, retry } = usePublishedTemplates(props.onExpired)
  const [selectedId, setSelectedId] = useState('')
  const templates = result?.data?.filter((template) => template.current_version !== null)

  if (!templates) return <QueryState error={result?.error} retry={retry} />
  if (!templates.length) return <p className="text-sm text-muted-foreground">{checklistText.missingTemplate}</p>
  const selected = templates.length === 1 ? templates[0] : templates.find((template) => String(template.id) === selectedId)

  return <div className="space-y-4">
    {templates.length > 1 && <div className="space-y-2">
      <p className="text-sm font-medium">{checklistText.selectTemplate}</p>
      <div className="flex flex-wrap gap-2">{templates.map((template) => {
        const active = selected?.id === template.id
        return <Button key={template.id} size="sm" variant={active ? 'default' : 'outline'} aria-pressed={active}
          onClick={() => setSelectedId(String(template.id))}>{template.name}</Button>
      })}</div>
    </div>}
    {selected && <PublishedChecklist key={selected.id} template={selected} {...props} />}
  </div>
}
