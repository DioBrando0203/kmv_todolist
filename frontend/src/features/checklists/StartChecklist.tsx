// ============================================================================
//  StartChecklist  ·  Vista previa de la plantilla publicada e inicio del checklist
//  - Muestra sólo los nombres de las tareas por sección, sin requisitos (PEN-18).
//  - Se usa la plantilla asignada por el revisor.
// ============================================================================
import { checklistText } from '../../i18n/es/checklists'
import type { Job, TemplateSummary } from '../../api/types'
import { QueryState } from '../../ui/QueryState'
import { Button } from '../../ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../../ui/card'
import { useAssignedTemplate, useChecklistAction, usePublishedVersion } from './queries'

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
      <Button disabled={action.pending} onClick={() => void action.start(job.sheet_id, job.row_id)}>
        {action.pending ? checklistText.starting : checklistText.start}
      </Button>
    </CardFooter>
  </Card>
}

export function StartChecklist(props: Props) {
  const { result, retry } = useAssignedTemplate(props.job.sheet_id, props.job.row_id, props.onExpired)
  if (!result?.data) return <QueryState error={result?.error} retry={retry} />
  if (!result.data.template) return <p className="text-sm text-muted-foreground">{checklistText.missingAssignment}</p>
  return <PublishedChecklist template={result.data.template} {...props} />
}
