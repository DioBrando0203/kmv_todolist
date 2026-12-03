import { QueryState } from '../../ui/QueryState'
import { useChecklistAction } from '../checklists/useChecklistAction'
import { useQuery } from '../jobs/useQuery'

interface Proposal {
  id: number
  text: string
  section_title: string
  proposed_by: string
}

export function TemplateProposals({ onExpired }: { onExpired: () => void }) {
  const { result, retry } = useQuery<Proposal[]>('/proposals', onExpired, true)
  const action = useChecklistAction(onExpired, retry)
  return <section className="surface detail-card">
    <h2>Tareas propuestas</h2>
    {!result?.data ? <QueryState error={result?.error} retry={retry} /> :
      !result.data.length ? <p className="muted">No hay propuestas pendientes.</p> :
        result.data.map((proposal) => <article className="qc-task" key={proposal.id}>
          <p><strong>{proposal.text}</strong></p>
          <p className="muted">{proposal.section_title} · {proposal.proposed_by}</p>
          <div className="actions">
            <button disabled={action.pending} onClick={() => void action.run('/proposals/' + proposal.id + '/promote', 'POST')}>
              Añadir al borrador
            </button>
            <button disabled={action.pending} onClick={() => void action.run('/proposals/' + proposal.id + '/reject', 'POST')}>
              Rechazar
            </button>
          </div>
        </article>)}
    {action.error && <p role="alert" className="notice error">{action.error}</p>}
  </section>
}
