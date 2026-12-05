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
  return <section>
    <div className="page-heading"><h1>{reviewText.heading}</h1></div>
    {!rows || !data ? <QueryState error={result?.error} retry={retry} /> :
      <section className="surface results">
        <div className="results-heading"><h2>{reviewText.pending}</h2><span>{data.total}</span></div>
        {!rows.length ? <p className="empty">{reviewText.empty}</p> :
          <div className="table-wrap" tabIndex={0} role="region" aria-label={reviewText.pending}>
            <table>
              <thead><tr><th scope="col">{reviewText.project}</th><th scope="col">{reviewText.assignee}</th><th scope="col">{reviewText.sent}</th></tr></thead>
              <tbody>{rows.map((row) => <tr key={row.id}>
                <td><Link to={routes.review + '/' + row.id}>{row.title || reviewText.untitled}</Link><small>{row.project}</small></td>
                <td>{row.owner}</td>
                <td>{row.submitted_at ? new Date(row.submitted_at).toLocaleString('es-PE') : reviewText.missing}</td>
              </tr>)}</tbody>
            </table>
          </div>}
        <Pagination data={data} onPage={(next) => setParams({ page: String(next) })} />
      </section>}
  </section>
}
