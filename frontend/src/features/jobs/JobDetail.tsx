import type { Job } from '../../api/types'
import { QueryState } from '../../ui/QueryState'
import { jobDate, qcLabels } from './format'
import { useQuery } from './useQuery'

interface Props {
  path: string
  isAdmin: boolean
  onExpired: () => void
}

export function JobDetail({ path, isAdmin, onExpired }: Props) {
  const { result, retry } = useQuery<Job>(path, onExpired)
  const job = result?.data
  return (
    <section>
      <a className="back-link" href="#">← Volver a trabajos</a>
      {job ? <>
        <p className="eyebrow">{job.project || 'TRABAJO'}</p>
        <h1>{job.title || 'Trabajo sin título'}</h1>
        <div className="detail-grid">
          <section className="surface detail-card">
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
          </section>
          <section className="surface detail-card">
            <h2>Checklist de calidad</h2>
            {job.qc?.checklist_id ? <>
              <p>{qcLabels[job.qc.status ?? ''] ?? 'Checklist iniciado'} · {job.qc.progress}%</p>
              <progress aria-label="Avance del checklist" max={100} value={job.qc.progress} />
            </> : <p className="muted">Este trabajo todavía no tiene checklist.</p>}
          </section>
        </div>
      </> : <QueryState error={result?.error} retry={retry} />}
    </section>
  )
}
