import { Link } from 'react-router'
import { routes } from '../../lib/routes'
import type { Session } from '../../api/types'
import { QueryState } from '../../ui/QueryState'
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
    <section>
      <Link className="back-link" to={routes.jobs}>{jobsText.back}</Link>
      {job ? <>
        <p className="eyebrow">{job.project || jobsText.trackingFallback}</p>
        <h1>{job.title || jobsText.untitled}</h1>
        <div className="job-checklist-layout">
          <div className="job-checklist-main">
            {job.qc?.checklist_id ? <ChecklistView id={job.qc.checklist_id} session={session} onExpired={onExpired} /> :
              <section className="surface detail-card">
                <h2>{jobsText.checklist}</h2>
                {canStart ? <StartChecklist job={job} onExpired={onExpired} onStarted={retry} /> :
                  <p className="muted">{jobsText.noChecklist}</p>}
              </section>}
          </div>
          <aside className="surface detail-card">
            <h2>{jobsText.details}</h2>
            <dl>
              <dt>{jobsText.sheet}</dt><dd>{job.sheet_name}</dd>
              <dt>{jobsText.status}</dt><dd>{job.status || jobsText.missing}</dd>
              <dt>{jobsText.date}</dt><dd>{jobDate(job.job_date)}</dd>
              <dt>{jobsText.assignees}</dt>
              <dd>{job.assignees.length ? <ul>{job.assignees.map((person, index) => (
                <li key={index}>{person.name || person.email || jobsText.unnamed}
                  {isAdmin && person.user_id === null && <span className="muted"> · {jobsText.unlinked}</span>}
                </li>
              ))}</ul> : jobsText.missing}</dd>
            </dl>
          </aside>
        </div>
      </> : <QueryState error={result?.error} retry={retry} />}
    </section>
  )
}
