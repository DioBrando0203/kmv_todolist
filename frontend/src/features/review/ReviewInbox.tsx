// ReviewInbox - Bandeja de trabajos pendientes de revision.
import { reviewText } from '../../i18n/es/review'
import { Link, useSearchParams } from 'react-router'
import { numericId, routes } from '../../lib/routes'
import { Pagination } from '../../ui/Pagination'
import { QueryState } from '../../ui/QueryState'
import { useReviewInbox } from './queries'

export function ReviewInbox({ onExpired }: { onExpired: () => void }) {
  const [params, setParams] = useSearchParams()
  const page = numericId(params.get('page') ?? undefined) ?? 1
  const { result, retry } = useReviewInbox(page, onExpired)
  const data = result?.data
  const rows = data?.items
  return <section className="space-y-6">
    <div><h1 className="text-2xl font-semibold tracking-tight">{reviewText.heading}</h1></div>
    {!rows || !data ? <QueryState error={result?.error} retry={retry} /> :
      <section className="space-y-3">
        <div className="flex items-baseline justify-between gap-2"><h2 className="text-lg font-semibold">{reviewText.pending}</h2><span className="text-sm text-muted-foreground">{data.total}</span></div>
        {!rows.length ? <p>{reviewText.empty}</p> :
          <div className="overflow-x-auto rounded-lg border focus-visible:ring-3 focus-visible:ring-ring/50" tabIndex={0} role="region" aria-label={reviewText.pending}>
            <table className="w-full caption-bottom text-sm">
              <thead className="bg-muted/50 text-left"><tr><th className="h-10 px-4 font-medium" scope="col">{reviewText.project}</th><th className="h-10 px-4 font-medium" scope="col">{reviewText.assignee}</th><th className="h-10 px-4 font-medium" scope="col">{reviewText.sent}</th></tr></thead>
              <tbody>{rows.map((row) => <tr className="border-t" key={row.id}>
                <td className="px-4 py-3 align-top"><Link className="font-medium hover:underline" to={routes.review + '/' + row.id}>{row.title || reviewText.untitled}</Link><small className="block text-xs text-muted-foreground">{row.project}</small></td>
                <td className="px-4 py-3 align-top">{row.owner}</td>
                <td className="px-4 py-3 align-top">{row.submitted_at ? new Date(row.submitted_at).toLocaleString('es-PE') : reviewText.missing}</td>
              </tr>)}</tbody>
            </table>
          </div>}
        <Pagination data={data} onPage={(next) => setParams({ page: String(next) })} />
      </section>}
  </section>
}
