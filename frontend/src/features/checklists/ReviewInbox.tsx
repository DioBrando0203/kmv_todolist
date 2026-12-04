import { useState } from 'react'
import type { InboxItem, Page } from '../../api/types'
import { Pagination } from '../../ui/Pagination'
import { QueryState } from '../../ui/QueryState'
import { useQuery } from '../jobs/useQuery'

export function ReviewInbox({ onExpired }: { onExpired: () => void }) {
  const [page, setPage] = useState(1)
  const { result, retry } = useQuery<Page<InboxItem>>('/review/inbox/page?page=' + page, onExpired)
  const data = result?.data
  const rows = data?.items
  return <section>
    <div className="page-heading"><h1>Revisión de calidad</h1></div>
    {!rows || !data ? <QueryState error={result?.error} retry={retry} /> :
      <section className="surface results">
        <div className="results-heading"><h2>Checklists pendientes</h2><span>{data.total}</span></div>
        {!rows.length ? <p className="empty">No hay checklists pendientes de revisión.</p> :
          <div className="table-wrap" tabIndex={0} role="region" aria-label="Checklists pendientes">
            <table>
              <thead><tr><th scope="col">Proyecto</th><th scope="col">Responsable</th><th scope="col">Enviado</th></tr></thead>
              <tbody>{rows.map((row) => <tr key={row.id}>
                <td><a href={'#revision/' + row.id}>{row.title || 'Proyecto sin título'}</a><small>{row.project}</small></td>
                <td>{row.owner}</td>
                <td>{row.submitted_at ? new Date(row.submitted_at).toLocaleString('es-PE') : '—'}</td>
              </tr>)}</tbody>
            </table>
          </div>}
        <Pagination data={data} onPage={setPage} />
      </section>}
  </section>
}
