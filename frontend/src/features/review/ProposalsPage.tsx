import { useRouteSession } from '../../api/sessionContext'
import { TemplateProposals } from './TemplateProposals'

export default function ProposalsPage() {
  const { onExpired } = useRouteSession()
  return <TemplateProposals onExpired={onExpired} />
}
