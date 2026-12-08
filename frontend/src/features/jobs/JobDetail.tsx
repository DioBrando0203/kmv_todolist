// ============================================================================
//  JobDetail  ·  Detalle de un trabajo de Smartsheet
//  - El checklist o, si no existe, la plantilla para iniciarlo.
//  - Datos de Smartsheet como contexto: a la derecha en escritorio, debajo en móvil.
// ============================================================================
import { Link } from 'react-router'
import { routes } from '../../lib/routes'
import type { Session } from '../../api/types'
import { QueryState } from '../../ui/QueryState'
import { Button } from '../../ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card'
import { jobDate } from '../../lib/jobDate'
import { useJob } from './queries'
import { jobsText } from '../../i18n/es/jobs'
import { ChecklistView, StartChecklist } from '../checklists'

interface Props {
  path: string
  session: Session
  onExpired: () => void
}

export function JobDetail({ path, session, onExpired }: Props) {
  const { result, retry } = useJob(path, onExpired)
  const job = result?.data
  const isAdmin = session.roles.includes('superuser')
  const canStart = session.roles.includes('designer') && job?.assignees.some((person) => person.user_id === session.id)
  return (
    <section className="space-y-6">
      <Button asChild variant="ghost" size="sm" className="-ml-2">
        <Link to={routes.jobs}>{jobsText.back}</Link>
      </Button>
      {job ? <>
        <div className="space-y-1">
          <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{job.project || jobsText.trackingFallback}</p>
          <h1 className="text-2xl font-semibold tracking-tight break-words">{job.title || jobsText.untitled}</h1>
        </div>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-start">
          {job.qc?.checklist_id ? <ChecklistView id={job.qc.checklist_id} session={session} onExpired={onExpired} /> :
            <section className="space-y-3">
              <h2 className="text-lg font-semibold">{jobsText.checklist}</h2>
              {canStart ? <StartChecklist job={job} onExpired={onExpired} onStarted={retry} /> :
                <p className="text-sm text-muted-foreground">{jobsText.noChecklist}</p>}
            </section>}
          <Card size="sm" className="lg:sticky lg:top-6">
            <CardHeader><CardTitle><h2 className="font-semibold">{jobsText.details}</h2></CardTitle></CardHeader>
            <CardContent>
              <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2">
                <dt className="text-muted-foreground">{jobsText.sheet}</dt><dd className="break-words">{job.sheet_name}</dd>
                <dt className="text-muted-foreground">{jobsText.status}</dt><dd>{job.status || jobsText.missing}</dd>
                <dt className="text-muted-foreground">{jobsText.date}</dt><dd>{jobDate(job.job_date)}</dd>
                <dt className="text-muted-foreground">{jobsText.assignees}</dt>
                <dd>{job.assignees.length ? <ul className="space-y-0.5">{job.assignees.map((person, index) => (
                  <li key={index} className="break-words">{person.name || person.email || jobsText.unnamed}
                    {isAdmin && person.user_id === null && <span className="text-muted-foreground"> · {jobsText.unlinked}</span>}
                  </li>
                ))}</ul> : jobsText.missing}</dd>
              </dl>
            </CardContent>
          </Card>
        </div>
      </> : <QueryState error={result?.error} retry={retry} />}
    </section>
  )
}
