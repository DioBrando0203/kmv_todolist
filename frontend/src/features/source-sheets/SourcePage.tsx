// SourcePage - Vistas de hojas y carga de trabajo.
import { useMatch, useParams } from 'react-router'
import { useRouteSession } from '../../api/sessionContext'
import { appText } from '../../i18n/es/app'
import { routes } from '../../lib/routes'
import { PendingWorkload } from './PendingWorkload'
import { MappingForm, SheetCatalog } from './SheetCatalog'
import { SourceSheets } from './SourceSheets'

export default function SourcePage() {
  const { onExpired } = useRouteSession()
  const workload = useMatch(routes.workload)
  const catalog = useMatch(routes.catalog)
  const assignees = useMatch(routes.assignees + '/*')
  const { sheetId, linkId } = useParams()
  if (workload) return <section className="space-y-6"><h1 className="text-2xl font-semibold tracking-tight">{appText.workload}</h1><PendingWorkload onExpired={onExpired} /></section>
  if (catalog) return <section className="space-y-6"><h1 className="text-2xl font-semibold tracking-tight">{appText.sheets}</h1><SheetCatalog onExpired={onExpired} /></section>
  if (linkId) return <SourceSheets onExpired={onExpired} assignees />
  if (sheetId) return <section className="space-y-6"><h1 className="text-2xl font-semibold tracking-tight">{appText.sheets}</h1><MappingForm key={sheetId} sheetId={sheetId} onExpired={onExpired} /></section>
  return <SourceSheets onExpired={onExpired} assignees={Boolean(assignees)} />
}
