// ============================================================================
//  JobsPage  ·  Proyectos según la vista del menú (SPEC-06)
//  - Diseñador: Proyectos muestra los que faltan; Listos, los que pasaron a QC
//    o se aprobaron; Por corregir, los devueltos por el revisor.
//  - Superusuario y administración ven todos en Proyectos, con filtros.
// ============================================================================
import { useMatch } from 'react-router'
import { hasRole } from '../../api/session'
import { useRouteSession } from '../../api/sessionContext'
import { routes } from '../../lib/routes'
import { JobList } from './JobList'

export default function JobsPage() {
  const { session, onExpired } = useRouteSession()
  const sent = useMatch(routes.sentJobs) !== null
  const returned = useMatch(routes.returnedJobs) !== null
  if (!session) return null
  const canFilter = hasRole(session, 'superuser') || hasRole(session, 'admin')
  const qc = sent ? 'sent' : returned ? 'returned' : canFilter ? undefined : 'open'
  return <JobList key={qc} canFilter={canFilter} qc={qc} onExpired={onExpired} />
}
