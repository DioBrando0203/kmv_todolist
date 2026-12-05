import { isRouteErrorResponse, Link, Navigate, Outlet, useLocation, useRouteError } from 'react-router'
import { hasRole } from '../api/session'
import { useRouteSession } from '../api/sessionContext'
import { appText } from '../i18n/es/app'
import { routes } from '../lib/routes'

export function LoadingPage() {
  return <p className="empty" role="status">{appText.loadingPage}</p>
}

export function SessionState() {
  const { sessionError, noRole, retry } = useRouteSession()
  return <main className="session-state">
    {noRole ? <p role="alert">{appText.noAccess}</p> : sessionError ? <>
      <p role="alert">{sessionError}</p><button onClick={retry}>{appText.retry}</button>
    </> : <p role="status">{appText.checkingSession}</p>}
  </main>
}

export function WaitForSession() {
  const { session } = useRouteSession()
  return session === undefined ? <SessionState /> : <Outlet />
}

export function RequireSession() {
  const { session } = useRouteSession()
  const { pathname, search } = useLocation()
  if (session === undefined) return <SessionState />
  if (!session) return <Navigate to={routes.login + '?' + new URLSearchParams({ next: pathname + search })} replace />
  return <Outlet />
}

export function RequireRole({ role }: { role: 'reviewer' | 'superuser' }) {
  const { session } = useRouteSession()
  return session && hasRole(session, role) ? <Outlet /> : <p className="notice error" role="alert">{appText.noAccess}</p>
}

export function NotFound() {
  return <section><h1>{appText.notFound}</h1><Link to={routes.jobs}>{appText.back}</Link></section>
}

export function RouteError() {
  const error = useRouteError()
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFound />
  return <main className="session-state">
    <p role="alert">{appText.routeError}</p>
    <Link to={routes.jobs}>{appText.back}</Link>
  </main>
}
