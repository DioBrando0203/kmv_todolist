import { useState, type FormEvent } from 'react'
import type { JobFilters, JobList as JobListResponse } from '../../api/types'
import { QueryState } from '../../ui/QueryState'
import { jobDate } from './format'
import { useQuery } from './useQuery'

const fields: { key: keyof JobFilters; label: string; type: string }[] = [
  { key: 'project', label: 'Proyecto o tracking', type: 'search' },
  { key: 'status', label: 'Estado', type: 'text' },
  { key: 'sheet_id', label: 'ID de hoja', type: 'text' },
  { key: 'assignee', label: 'ID de responsable', type: 'number' },
  { key: 'date_from', label: 'Desde', type: 'date' },
  { key: 'date_to', label: 'Hasta', type: 'date' },
]
const pageSize = 20

export function JobList({ canFilter, onExpired }: { canFilter: boolean; onExpired: () => void }) {
  const [filters, setFilters] = useState('')
  const [page, setPage] = useState(0)
  const [formVersion, setFormVersion] = useState(0)
  const [dateError, setDateError] = useState(false)
  const { result, retry } = useQuery<JobListResponse>('/jobs' + (canFilter && filters ? '?' + filters : ''), onExpired)
  const jobs = result?.data?.jobs
  const pageCount = Math.max(1, Math.ceil((jobs?.length ?? 0) / pageSize))
  const currentPage = Math.min(page, pageCount - 1)
  const unavailable = result?.data?.unavailable_sheets ?? []

  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const params = new URLSearchParams()
    for (const { key } of fields) {
      const value = String(form.get(key) ?? '').trim()
      if (value) params.set(key, value)
    }
    const from = params.get('date_from')
    const to = params.get('date_to')
    setDateError(Boolean(from && to && from > to))
    if (from && to && from > to) return
    setFilters(params.toString())
    setPage(0)
  }

  function clear() {
    setFilters('')
    setPage(0)
    setDateError(false)
    setFormVersion((value) => value + 1)
  }

  return (
    <section>
      <div className="page-heading">
        <p className="eyebrow">QC</p>
        <h1>Proyectos</h1>
        {!canFilter && <p className="muted">Tus proyectos pendientes</p>}
      </div>
      {canFilter && <form key={formVersion} className="surface filters" onSubmit={apply}>
        <div className="filter-grid">
          {fields.map(({ key, label, type }) => (
            <label key={key}>{label}
              <input name={key} type={type} min={type === 'number' ? 1 : undefined} />
            </label>
          ))}
        </div>
        {dateError && <p className="notice error" role="alert">La fecha inicial debe ser anterior o igual a la final.</p>}
        <div className="actions"><button className="primary">Aplicar filtros</button><button type="button" onClick={clear}>Limpiar</button></div>
      </form>}
      {unavailable.length > 0 && (
        <div className="notice" role="status">
          Smartsheet no respondió para {unavailable.join(', ')}. <button onClick={retry}>Actualizar</button>
        </div>
      )}
      {!jobs ? <QueryState error={result?.error} retry={retry} /> : (
        <section className="surface results" aria-label="Resultados">
          <div className="results-heading"><h2>Resultados</h2><span role="status">{jobs.length} {jobs.length === 1 ? 'trabajo' : 'trabajos'}</span></div>
          {jobs.length ? <>
            <div className="table-wrap" role="region" aria-label="Tabla de trabajos" tabIndex={0}>
              <table>
                <thead><tr><th scope="col">Proyecto / trabajo</th><th scope="col">Hoja</th><th scope="col">Responsables</th><th scope="col">Fecha</th><th scope="col">Estado</th></tr></thead>
                <tbody>{jobs.slice(currentPage * pageSize, (currentPage + 1) * pageSize).map((job) => {
                  const key = [job.sheet_id, job.row_id].map(encodeURIComponent).join('/')
                  return <tr key={key}>
                    <td><a href={'#trabajos/' + key}>{job.title || 'Trabajo sin título'}</a><small>{job.project}</small></td>
                    <td>{job.sheet_name}</td>
                    <td>{job.assignees.map((person) => person.name || person.email).filter(Boolean).join(', ') || '—'}</td>
                    <td>{jobDate(job.job_date)}</td>
                    <td>{job.status ? <span className="status">{job.status}</span> : '—'}</td>
                  </tr>
                })}</tbody>
              </table>
            </div>
            {jobs.length > pageSize && <nav className="pagination" aria-label="Páginas de resultados">
              <button disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)}>Anterior</button>
              <span>Página {currentPage + 1} de {pageCount}</span>
              <button disabled={currentPage + 1 >= pageCount} onClick={() => setPage(currentPage + 1)}>Siguiente</button>
            </nav>}
          </> : <p className="empty">{unavailable.length ? 'Las hojas consultadas no devolvieron trabajos.' : canFilter ? 'No hay trabajos que coincidan con la consulta.' : 'No tienes proyectos pendientes.'}</p>}
        </section>
      )}
    </section>
  )
}
