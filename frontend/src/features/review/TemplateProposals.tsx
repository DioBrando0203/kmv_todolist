import { templatesText } from '../../i18n/es/templates'
import { QueryState } from '../../ui/QueryState'
import { useProposalActions, useProposals } from './queries'

export function TemplateProposals({ onExpired }: { onExpired: () => void }) {
  const { result, retry } = useProposals(onExpired)
  const action = useProposalActions(onExpired, retry)
  return <section className="surface detail-card">
    <h2>{templatesText.proposals}</h2>
    {!result?.data ? <QueryState error={result?.error} retry={retry} /> :
      !result.data.length ? <p className="muted">{templatesText.noProposals}</p> :
        result.data.map((proposal) => <article className="qc-task" key={proposal.id}>
          <p><strong>{proposal.text}</strong></p>
          <p className="muted">{proposal.section_title} · {proposal.proposed_by}</p>
          <div className="actions">
            <button disabled={action.pending} onClick={() => void action.decide(proposal.id, true)}>
              {templatesText.approve}
            </button>
            <button disabled={action.pending} onClick={() => void action.decide(proposal.id, false)}>
              {templatesText.reject}
            </button>
          </div>
        </article>)}
    {action.error && <p role="alert" className="notice error">{action.error}</p>}
  </section>
}
