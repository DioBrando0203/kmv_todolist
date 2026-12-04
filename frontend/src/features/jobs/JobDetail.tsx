import type { Job, Session } from '../../api/types'
import { QueryState } from '../../ui/QueryState'
import { jobDate } from './format'
import { useQuery } from './useQuery'
import { ChecklistView } from '../checklists/ChecklistView'
import { StartChecklist } from '../checklists/StartChecklist'

interface Props {
  path: string
  session: Session
  onExpired: () => void
}

export function JobDetail({ path, session, onExpired }: Props) {
  const { result, retry } = useQuery<Job>(path, onExpired)
  const job = result?.data
  const isAdmin = session.roles.includes('superuser')
  const canStart = session.roles.includes('designer') && job?.assignees.some((person) => person.user_id === session.id)
  return (
    <section>
      <a className="back-link" href="#">← Volver a trabajos</a>
      {job ? <>
        <p className="eyebrow">{job.project || 'TRABAJO'}</p>
        <h1>{job.title || 'Trabajo sin título'}</h1>
        <div className="job-checklist-layout">
          <div className="job-checklist-main">
            {job.qc?.checklist_id ? <ChecklistView id={job.qc.checklist_id} session={session} onExpired={onExpired} /> :
              <section className="surface detail-card">
                <h2>Checklist de calidad</h2>
                {canStart ? <StartChecklist job={job} onExpired={onExpired} onStarted={retry} /> :
                  <p className="muted">Este proyecto todavía no tiene checklist.</p>}
              </section>}
          </div>
          <aside className="surface detail-card">
            <h2>Datos del trabajo</h2>
            <dl>
              <dt>Hoja</dt><dd>{job.sheet_name}</dd>
              <dt>Estado</dt><dd>{job.status || '—'}</dd>
              <dt>Fecha</dt><dd>{jobDate(job.job_date)}</dd>
              <dt>Responsables</dt>
              <dd>{job.assignees.length ? <ul>{job.assignees.map((person, index) => (
                <li key={index}>{person.name || person.email || 'Sin nombre'}
                  {isAdmin && person.user_id === null && <span className="muted"> · Pendiente de vincular</span>}
                </li>
              ))}</ul> : '—'}</dd>
            </dl>
          </aside>
        </div>
      </> : <QueryState error={result?.error} retry={retry} />}
    </section>
  )
}
