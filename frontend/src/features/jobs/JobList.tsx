// ============================================================================
//  JobList  ·  Trabajos de Smartsheet
//  - El diseñador ve una vista: los que faltan, listos o por corregir (qc).
//  - El superusuario y administración filtran todos.
//  - Tabla con desplazamiento lateral en pantallas angostas y paginación.
// ============================================================================
import { Link, useSearchParams } from 'react-router'
import { numericId, projectRoute } from '../../lib/routes'
import type { FormEvent } from 'react'
import { Pagination } from '../../ui/Pagination'
import { QueryState } from '../../ui/QueryState'
import { jobDate } from '../../lib/jobDate'
import { useJobPage } from './queries'
import { jobsText } from '../../i18n/es/jobs'
import { Badge } from '../../ui/badge'
import { Button } from '../../ui/button'
import { Card } from '../../ui/card'
import { Input } from '../../ui/input'
import { Label } from '../../ui/label'
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../ui/table'

export function JobList({ canFilter, qc, onExpired }: {
  canFilter: boolean
  qc?: 'open' | 'sent' | 'returned'
  onExpired: () => void
}) {
  const [params, setParams] = useSearchParams()
  const filters = new URLSearchParams()
  const project = params.get('project')
  if (canFilter && project) filters.set('project', project)
  const page = numericId(params.get('page') ?? undefined) ?? 1
  const query = new URLSearchParams(filters)
  if (qc) query.set('qc', qc)
  const { result, retry } = useJobPage(query.toString(), page, onExpired)
  const data = result?.data
  const jobs = data?.jobs
  const unavailable = result?.data?.unavailable_sheets ?? []

  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = String(new FormData(event.currentTarget).get('project') ?? '').trim()
    setParams(value ? { project: value } : {})
  }

  function clear() {
    setParams({})
  }

  return (
    <section className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          {qc === 'sent' ? jobsText.sent : qc === 'returned' ? jobsText.returned : jobsText.title}
        </h1>
        {qc === 'open' && <p className="text-sm text-muted-foreground">{jobsText.yourPending}</p>}
      </div>
      {canFilter && <form key={filters.toString()} onSubmit={apply} className="flex flex-wrap items-end gap-3">
          <div className="w-full max-w-sm space-y-1.5">
            <Label htmlFor="job-filter-project">{jobsText.filterProject}</Label>
            <Input id="job-filter-project" name="project" type="search" defaultValue={project ?? ''} />
          </div>
          <div className="flex gap-2">
            <Button size="sm">{jobsText.apply}</Button>
            <Button size="sm" variant="outline" type="button" onClick={(event) => { event.currentTarget.form?.reset(); clear() }}>{jobsText.clear}</Button>
          </div>
        </form>}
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
                    <TableHead scope="col" className="w-2/5 pl-4">{jobsText.project}</TableHead><TableHead scope="col">{jobsText.sheet}</TableHead>
                    <TableHead scope="col">{jobsText.assignees}</TableHead><TableHead scope="col">{jobsText.date}</TableHead>
                    <TableHead scope="col" className="pr-4">{jobsText.status}</TableHead>
                  </TableRow></TableHeader>
                  <TableBody>{jobs.map((job) => {
                    const key = projectRoute(job.sheet_id, job.row_id)
                    return <TableRow key={key}>
                      <TableCell className="min-w-48 pl-4 whitespace-normal break-words">
                        <Link to={key} className="font-medium hover:underline">{job.title || jobsText.untitled}</Link>
                        <span className="block text-xs text-muted-foreground">{job.project}</span>
                      </TableCell>
                      <TableCell className="whitespace-normal break-words">{job.sheet_name}</TableCell>
                      <TableCell className="whitespace-normal break-words">{job.assignees.map((person) => person.name || person.email).filter(Boolean).join(', ') || jobsText.missing}</TableCell>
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
