import type { InboxItem } from '../../api/types'
import { QueryState } from '../../ui/QueryState'
import { useQuery } from '../jobs/useQuery'

export function ReviewInbox({ onExpired }: { onExpired: () => void }) {
  const { result, retry } = useQuery<InboxItem[]>('/review/inbox', onExpired)
  const rows = result?.data
  return <section>
    <div className="page-heading"><h1>Revisión de calidad</h1></div>
    {!rows ? <QueryState error={result?.error} retry={retry} /> :
      <section className="surface results">
        <div className="results-heading"><h2>Checklists pendientes</h2><span>{rows.length}</span></div>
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
      </section>}
  </section>
}
