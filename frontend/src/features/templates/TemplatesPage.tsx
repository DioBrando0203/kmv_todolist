import { useRouteSession } from '../../api/sessionContext'
import { TemplatePanel } from './TemplatePanel'

export default function TemplatesPage() {
  const { onExpired } = useRouteSession()
  return <TemplatePanel onExpired={onExpired} />
}
