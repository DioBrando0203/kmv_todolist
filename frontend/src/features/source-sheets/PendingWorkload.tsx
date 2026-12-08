// PendingWorkload - Trabajos pendientes por responsable.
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
      <p role="status" className="text-sm text-muted-foreground">{sheetsText.unavailable} {data.unavailable_sheets.join(', ')}</p>}
    {!data.items.length ? <p>{sheetsText.noPending}</p> :
      <div className="overflow-x-auto rounded-lg border focus-visible:ring-3 focus-visible:ring-ring/50" role="region" aria-label={sheetsText.workload} tabIndex={0}>
        <table className="w-full caption-bottom text-sm">
          <thead className="bg-muted/50 text-left"><tr><th className="h-10 px-4 font-medium" scope="col">{sheetsText.sheet}</th><th className="h-10 px-4 font-medium" scope="col">{sheetsText.assignee}</th><th className="h-10 px-4 font-medium" scope="col">{sheetsText.pending}</th></tr></thead>
          <tbody>{data.items.map((row) => <tr className="border-t" key={row.sheet_id + ':' + row.user_id}>
            <td className="px-4 py-3 align-top">{row.sheet_name}</td><td className="px-4 py-3 align-top">{row.assignee}</td><td className="px-4 py-3 align-top">{row.pending}</td>
          </tr>)}</tbody>
        </table>
      </div>}
    <Pagination data={data} onPage={(next) => setParams({ page: String(next) })} />
  </>
}
