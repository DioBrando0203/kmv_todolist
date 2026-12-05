import { Link, useSearchParams } from 'react-router'
import { numericId, projectRoute } from '../../lib/routes'
import { useState, type FormEvent } from 'react'
import type { JobFilters } from '../../api/types'
import { Pagination } from '../../ui/Pagination'
import { QueryState } from '../../ui/QueryState'
import { jobDate } from '../../lib/jobDate'
import { useJobPage } from './queries'
import { jobsText } from '../../i18n/es/jobs'

const fields: { key: keyof JobFilters; label: string; type: string }[] = [
  { key: 'project', label: jobsText.filterProject, type: 'search' },
  { key: 'status', label: jobsText.filterStatus, type: 'text' },
  { key: 'sheet_id', label: jobsText.filterSheet, type: 'text' },
  { key: 'assignee', label: jobsText.filterAssignee, type: 'number' },
  { key: 'date_from', label: jobsText.from, type: 'date' },
  { key: 'date_to', label: jobsText.to, type: 'date' },
]

export function JobList({ canFilter, onExpired }: { canFilter: boolean; onExpired: () => void }) {
  const [params, setParams] = useSearchParams()
  const filters = new URLSearchParams()
  for (const { key } of fields) {
    const value = params.get(key)
    if (canFilter && value !== null) filters.set(key, value)
  }
  const page = numericId(params.get('page') ?? undefined) ?? 1
  const [dateError, setDateError] = useState(false)
  const { result, retry } = useJobPage(filters.toString(), page, onExpired)
  const data = result?.data
  const jobs = data?.jobs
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
    setParams(params)
  }

  function clear() {
    setParams({})
    setDateError(false)
  }

  return (
    <section>
      <div className="page-heading">
        <p className="eyebrow">{jobsText.quality}</p>
        <h1>{jobsText.title}</h1>
        {!canFilter && <p className="muted">{jobsText.yourPending}</p>}
      </div>
      {canFilter && <form key={filters.toString()} className="surface filters" onSubmit={apply}>
        <div className="filter-grid">
          {fields.map(({ key, label, type }) => (
            <label key={key}>{label}
              <input name={key} type={type} defaultValue={filters.get(key) ?? ''} min={type === 'number' ? 1 : undefined} />
            </label>
          ))}
        </div>
        {dateError && <p className="notice error" role="alert">{jobsText.dateError}</p>}
        <div className="actions"><button className="primary">{jobsText.apply}</button><button type="button" onClick={(event) => { event.currentTarget.form?.reset(); clear() }}>{jobsText.clear}</button></div>
      </form>}
      {unavailable.length > 0 && (
        <div className="notice" role="status">
          {jobsText.unavailable} {unavailable.join(', ')}. <button onClick={retry}>{jobsText.refresh}</button>
        </div>
      )}
      {!jobs || !data ? <QueryState error={result?.error} retry={retry} /> : (
        <section className="surface results" aria-label={jobsText.results}>
          <div className="results-heading"><h2>{jobsText.results}</h2><span role="status">{data.total} {data.total === 1 ? jobsText.job : jobsText.jobs}</span></div>
          {jobs.length ? <>
            <div className="table-wrap" role="region" aria-label={jobsText.table} tabIndex={0}>
              <table>
                <thead><tr><th scope="col">{jobsText.project}</th><th scope="col">{jobsText.sheet}</th><th scope="col">{jobsText.assignees}</th><th scope="col">{jobsText.date}</th><th scope="col">{jobsText.status}</th></tr></thead>
                <tbody>{jobs.map((job) => {
                  const key = projectRoute(job.sheet_id, job.row_id)
                  return <tr key={key}>
                    <td><Link to={key}>{job.title || jobsText.untitled}</Link><small>{job.project}</small></td>
                    <td>{job.sheet_name}</td>
                    <td>{job.assignees.map((person) => person.name || person.email).filter(Boolean).join(', ') || jobsText.missing}</td>
                    <td>{jobDate(job.job_date)}</td>
                    <td>{job.status ? <span className="status">{job.status}</span> : jobsText.missing}</td>
                  </tr>
                })}</tbody>
              </table>
            </div>
            <Pagination data={data} onPage={(next) => { filters.set('page', String(next)); setParams(filters) }} />
          </> : <p className="empty">{unavailable.length ? jobsText.partialEmpty : canFilter ? jobsText.noMatches : jobsText.noPending}</p>}
        </section>
      )}
    </section>
  )
}
