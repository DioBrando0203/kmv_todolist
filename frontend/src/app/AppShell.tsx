import { Link, NavLink, Outlet, useNavigate, useNavigation } from 'react-router'
import { hasRole } from '../api/session'
import { useRouteSession } from '../api/sessionContext'
import { appText, roleLabels } from '../i18n/es/app'
import { routes } from '../lib/routes'
import { BrandLogo } from '../ui/BrandLogo'
import { LoadingPage } from './RouteStates'

export function AppShell() {
  const { session, logout, loggingOut, sessionError } = useRouteSession()
  const navigate = useNavigate()
  const navigation = useNavigation()
  if (!session) return null
  const canReview = hasRole(session, 'reviewer')
  const isSuperuser = hasRole(session, 'superuser')

  async function signOut() {
    if (await logout()) void navigate(routes.login, { replace: true })
  }

  return <div className="app-shell">
    <aside className="app-sidebar">
      <Link className="brand" to={routes.jobs}><BrandLogo decorative /><span>{appText.title}</span></Link>
      <nav aria-label={appText.navigation}>
        <NavLink to={routes.jobs}>{appText.jobs}</NavLink>
        {canReview && <>
          <NavLink to={routes.review} end>{appText.review}</NavLink>
          <NavLink to={routes.proposals}>{appText.proposals}</NavLink>
          <NavLink to={routes.templates}>{appText.templates}</NavLink>
        </>}
        {isSuperuser && <>
          <NavLink to={routes.workload}>{appText.workload}</NavLink>
          <NavLink to={routes.sheets}>{appText.sheets}</NavLink>
          <NavLink to={routes.assignees}>{appText.assignees}</NavLink>
          <NavLink to={routes.users}>{appText.users}</NavLink>
          <a href="/admin/">{appText.django}</a>
        </>}
      </nav>
    </aside>
    <div className="app-content">
      <header className="app-topbar">
        <div><strong>{session.full_name || session.username}</strong><small>
          {session.roles.map((role) => roleLabels[role] ?? role).join(' · ')}
        </small></div>
        <button onClick={() => void signOut()} disabled={loggingOut}>
          {loggingOut ? appText.loggingOut : appText.logout}
        </button>
      </header>
      <main className="workspace">
        {sessionError && <p className="notice error" role="alert">{sessionError}</p>}
        {!session.roles.length ? <p className="notice error" role="alert">{appText.noAccess}</p> :
          navigation.state !== 'idle' ? <LoadingPage /> : <Outlet />}
      </main>
    </div>
  </div>
}
