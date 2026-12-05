import { sheetsText } from '../../i18n/es/sheets'
import { useSearchParams } from 'react-router'
import { numericId } from '../../lib/routes'
import { Pagination } from '../../ui/Pagination'
import { QueryState } from '../../ui/QueryState'
import { usePendingWorkload } from './queries'

export function PendingWorkload({ onExpired }: { onExpired: () => void }) {
  const [params, setParams] = useSearchParams()
  const page = numericId(params.get('page') ?? undefined) ?? 1
  const { result, retry } = usePendingWorkload(page, onExpired)
  const data = result?.data
  if (!data) return <QueryState error={result?.error} retry={retry} />
  return <>
    {data.unavailable_sheets.length > 0 &&
      <p className="notice" role="status">{sheetsText.unavailable} {data.unavailable_sheets.join(', ')}</p>}
    {!data.items.length ? <p className="empty">{sheetsText.noPending}</p> :
      <div className="table-wrap" role="region" aria-label={sheetsText.workload} tabIndex={0}>
        <table>
          <thead><tr><th scope="col">{sheetsText.sheet}</th><th scope="col">{sheetsText.assignee}</th><th scope="col">{sheetsText.pending}</th></tr></thead>
          <tbody>{data.items.map((row) => <tr key={row.sheet_id + ':' + row.user_id}>
            <td>{row.sheet_name}</td><td>{row.assignee}</td><td>{row.pending}</td>
          </tr>)}</tbody>
        </table>
      </div>}
    <Pagination data={data} onPage={(next) => setParams({ page: String(next) })} />
  </>
}
