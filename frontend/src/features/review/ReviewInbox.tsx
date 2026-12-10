// ReviewInbox - Bandeja de trabajos pendientes de revision.
import { reviewText } from '../../i18n/es/review'
import { Link, useSearchParams } from 'react-router'
import { numericId, routes } from '../../lib/routes'
import { Pagination } from '../../ui/Pagination'
import { QueryState } from '../../ui/QueryState'
import { Button } from '../../ui/button'
import { useReviewInbox } from './queries'

export function ReviewInbox({ onExpired }: { onExpired: () => void }) {
  const [params, setParams] = useSearchParams()
  const page = numericId(params.get('page') ?? undefined) ?? 1
  const inProgress = params.get('view') === 'progress'
  const { result, retry } = useReviewInbox(page, onExpired, inProgress)
  const data = result?.data
  const rows = data?.items
  return <section className="space-y-6">
    <div><h1 className="text-2xl font-semibold tracking-tight">{reviewText.heading}</h1></div>
    <nav className="flex flex-wrap gap-2">
      <Button asChild variant={inProgress ? 'outline' : 'default'}><Link to={routes.review} aria-current={!inProgress ? 'page' : undefined}>{reviewText.ready}</Link></Button>
      <Button asChild variant={inProgress ? 'default' : 'outline'}><Link to={routes.review + '?view=progress'} aria-current={inProgress ? 'page' : undefined}>{reviewText.inProgress}</Link></Button>
    </nav>
    {!rows || !data ? <QueryState error={result?.error} retry={retry} /> :
      <section className="space-y-3">
        <div className="flex items-baseline justify-between gap-2"><h2 className="text-lg font-semibold">{inProgress ? reviewText.inProgress : reviewText.pending}</h2><span className="text-sm text-muted-foreground">{data.total}</span></div>
        {!rows.length ? <p>{inProgress ? reviewText.emptyProgress : reviewText.empty}</p> :
          <div className="overflow-x-auto rounded-lg border focus-visible:ring-3 focus-visible:ring-ring/50" tabIndex={0} role="region" aria-label={inProgress ? reviewText.inProgress : reviewText.pending}>
            <table className="w-full caption-bottom text-sm">
              <thead className="bg-muted/50 text-left"><tr><th className="h-10 px-4 font-medium" scope="col">{reviewText.project}</th><th className="h-10 px-4 font-medium" scope="col">{reviewText.assignee}</th>{!inProgress && <th className="h-10 px-4 font-medium" scope="col">{reviewText.sent}</th>}</tr></thead>
              <tbody>{rows.map((row) => <tr className="border-t" key={row.id}>
                <td className="px-4 py-3 align-top"><Link className="font-medium hover:underline" to={routes.review + '/' + row.id + (inProgress ? '?from=progress' : '')}>{row.title || reviewText.untitled}</Link><small className="block text-xs text-muted-foreground">{row.project}</small></td>
                <td className="px-4 py-3 align-top">{row.owner}</td>
                {!inProgress && <td className="px-4 py-3 align-top">{row.submitted_at ? new Date(row.submitted_at).toLocaleString('es-PE') : reviewText.missing}</td>}
              </tr>)}</tbody>
            </table>
          </div>}
        <Pagination data={data} onPage={(next) => setParams(inProgress ? { view: 'progress', page: String(next) } : { page: String(next) })} />
      </section>}
  </section>
}
