// ============================================================================
//  JobList  ·  Trabajos de Smartsheet
//  - El diseñador ve una vista: los que faltan, listos o por corregir (qc).
//  - El superusuario y administración filtran todos.
//  - Tabla con desplazamiento lateral en pantallas angostas y paginación.
// ============================================================================
import { Link, useSearchParams } from 'react-router'
import { numericId, projectRoute } from '../../lib/routes'
import { useState, type FormEvent } from 'react'
import type { JobFilters } from '../../api/types'
import { Pagination } from '../../ui/Pagination'
import { QueryState } from '../../ui/QueryState'
import { jobDate } from '../../lib/jobDate'
import { useJobPage } from './queries'
import { jobsText } from '../../i18n/es/jobs'
import { Badge } from '../../ui/badge'
import { Button } from '../../ui/button'
import { Card, CardContent } from '../../ui/card'
import { Input } from '../../ui/input'
import { Label } from '../../ui/label'
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../ui/table'

const fields: { key: keyof JobFilters; label: string; type: string }[] = [
  { key: 'project', label: jobsText.filterProject, type: 'search' },
  { key: 'status', label: jobsText.filterStatus, type: 'text' },
  { key: 'sheet_id', label: jobsText.filterSheet, type: 'text' },
  { key: 'assignee', label: jobsText.filterAssignee, type: 'number' },
  { key: 'date_from', label: jobsText.from, type: 'date' },
  { key: 'date_to', label: jobsText.to, type: 'date' },
]

export function JobList({ canFilter, qc, onExpired }: {
  canFilter: boolean
  qc?: 'open' | 'sent' | 'returned'
  onExpired: () => void
}) {
  const [params, setParams] = useSearchParams()
  const filters = new URLSearchParams()
  for (const { key } of fields) {
    const value = params.get(key)
    if (canFilter && value !== null) filters.set(key, value)
  }
  const page = numericId(params.get('page') ?? undefined) ?? 1
  const [dateError, setDateError] = useState(false)
  const query = new URLSearchParams(filters)
  if (qc) query.set('qc', qc)
  const { result, retry } = useJobPage(query.toString(), page, onExpired)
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
    <section className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          {qc === 'sent' ? jobsText.sent : qc === 'returned' ? jobsText.returned : jobsText.title}
        </h1>
        {qc === 'open' && <p className="text-sm text-muted-foreground">{jobsText.yourPending}</p>}
      </div>
      {canFilter && <Card size="sm"><CardContent>
        <form key={filters.toString()} onSubmit={apply} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {fields.map(({ key, label, type }) => (
              <div key={key} className="space-y-1.5">
                <Label htmlFor={'job-filter-' + key}>{label}</Label>
                <Input id={'job-filter-' + key} name={key} type={type} defaultValue={filters.get(key) ?? ''} min={type === 'number' ? 1 : undefined} />
              </div>
            ))}
          </div>
          {dateError && <p role="alert" className="text-destructive">{jobsText.dateError}</p>}
          <div className="flex gap-2">
            <Button size="sm">{jobsText.apply}</Button>
            <Button size="sm" variant="outline" type="button" onClick={(event) => { event.currentTarget.form?.reset(); clear() }}>{jobsText.clear}</Button>
          </div>
        </form>
      </CardContent></Card>}
      {unavailable.length > 0 && (
        <div role="status" className="flex flex-wrap items-center gap-2 rounded-lg bg-accent px-4 py-3 text-sm">
          {jobsText.unavailable} {unavailable.join(', ')}. <Button size="sm" variant="outline" onClick={retry}>{jobsText.refresh}</Button>
        </div>
      )}
      {!jobs || !data ? <QueryState error={result?.error} retry={retry} /> : (
        <section aria-label={jobsText.results} className="space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-lg font-semibold">{jobsText.results}</h2>
            <span role="status" className="text-sm text-muted-foreground">{data.total} {data.total === 1 ? jobsText.job : jobsText.jobs}</span>
          </div>
          {jobs.length ? <>
            <Card className="py-0">
              <div role="region" aria-label={jobsText.table} tabIndex={0} className="overflow-x-auto outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
                <table className="w-full caption-bottom text-sm">
                  <TableHeader className="bg-muted/50"><TableRow>
                    <TableHead scope="col" className="pl-4">{jobsText.project}</TableHead><TableHead scope="col">{jobsText.sheet}</TableHead>
                    <TableHead scope="col">{jobsText.assignees}</TableHead><TableHead scope="col">{jobsText.date}</TableHead>
                    <TableHead scope="col" className="pr-4">{jobsText.status}</TableHead>
                  </TableRow></TableHeader>
                  <TableBody>{jobs.map((job) => {
                    const key = projectRoute(job.sheet_id, job.row_id)
                    return <TableRow key={key}>
                      <TableCell className="pl-4">
                        <Link to={key} className="font-medium hover:underline">{job.title || jobsText.untitled}</Link>
                        <span className="block text-xs text-muted-foreground">{job.project}</span>
                      </TableCell>
                      <TableCell>{job.sheet_name}</TableCell>
                      <TableCell>{job.assignees.map((person) => person.name || person.email).filter(Boolean).join(', ') || jobsText.missing}</TableCell>
                      <TableCell>{jobDate(job.job_date)}</TableCell>
                      <TableCell className="pr-4">{job.status ? <Badge variant="outline">{job.status}</Badge> : jobsText.missing}</TableCell>
                    </TableRow>
                  })}</TableBody>
                </table>
              </div>
            </Card>
            <Pagination data={data} onPage={(next) => { filters.set('page', String(next)); setParams(filters) }} />
          </> : <p className="text-sm text-muted-foreground">{unavailable.length ? jobsText.partialEmpty : qc === 'open' ? jobsText.noPending : qc ? jobsText.emptyView : jobsText.noMatches}</p>}
        </section>
      )}
    </section>
  )
}
