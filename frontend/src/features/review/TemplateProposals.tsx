import { templatesText } from '../../i18n/es/templates'
import { QueryState } from '../../ui/QueryState'
import { useProposalActions, useProposals } from './queries'

export function TemplateProposals({ onExpired }: { onExpired: () => void }) {
  const { result, retry } = useProposals(onExpired)
  const action = useProposalActions(onExpired, retry)
  return <section>
    <h2>{templatesText.proposals}</h2>
    {!result?.data ? <QueryState error={result?.error} retry={retry} /> :
      !result.data.length ? <p>{templatesText.noProposals}</p> :
        result.data.map((proposal) => <article key={proposal.id}>
          <p><strong>{proposal.text}</strong></p>
          <p>{proposal.section_title} · {proposal.proposed_by}</p>
          <div>
            <button disabled={action.pending} onClick={() => void action.decide(proposal.id, true)}>
              {templatesText.approve}
            </button>
            <button disabled={action.pending} onClick={() => void action.decide(proposal.id, false)}>
              {templatesText.reject}
            </button>
          </div>
        </article>)}
    {action.error && <p role="alert">{action.error}</p>}
  </section>
}
