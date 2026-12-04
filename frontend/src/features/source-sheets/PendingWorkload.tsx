import { useState } from 'react'
import type { Page } from '../../api/types'
import { Pagination } from '../../ui/Pagination'
import { QueryState } from '../../ui/QueryState'
import { useQuery } from '../jobs/useQuery'

interface WorkloadRow {
  sheet_id: string
  sheet_name: string
  user_id: number
  assignee: string
  pending: number
}

export function PendingWorkload({ onExpired }: { onExpired: () => void }) {
  const [page, setPage] = useState(1)
  const { result, retry } = useQuery<Page<WorkloadRow> & { unavailable_sheets: string[] }>(
    '/source-sheets/workload?page=' + page, onExpired,
  )
  const data = result?.data
  if (!data) return <QueryState error={result?.error} retry={retry} />
  return <>
    {data.unavailable_sheets.length > 0 &&
      <p className="notice" role="status">Hojas no disponibles: {data.unavailable_sheets.join(', ')}</p>}
    {!data.items.length ? <p className="empty">No hay proyectos pendientes con responsable vinculado.</p> :
      <div className="table-wrap" role="region" aria-label="Carga por responsable" tabIndex={0}>
        <table>
          <thead><tr><th scope="col">Hoja</th><th scope="col">Responsable</th><th scope="col">Pendientes</th></tr></thead>
          <tbody>{data.items.map((row) => <tr key={row.sheet_id + ':' + row.user_id}>
            <td>{row.sheet_name}</td><td>{row.assignee}</td><td>{row.pending}</td>
          </tr>)}</tbody>
        </table>
      </div>}
    <Pagination data={data} onPage={setPage} />
  </>
}
