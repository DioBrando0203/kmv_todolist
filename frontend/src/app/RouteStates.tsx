// ============================================================================
//  RouteStates  ·  Estados de las rutas: cargando, sesión, permisos y errores
//  - Guardas de sesión y de rol, página no encontrada y error inesperado.
// ============================================================================
import { isRouteErrorResponse, Link, Navigate, Outlet, useLocation, useRouteError } from 'react-router'
import { hasRole } from '../api/session'
import { useRouteSession } from '../api/sessionContext'
import { appText } from '../i18n/es/app'
import { routes } from '../lib/routes'
import { Button } from '../ui/button'

export function LoadingPage() {
  return <p role="status" className="py-10 text-center text-sm text-muted-foreground">{appText.loadingPage}</p>
}

export function SessionState() {
  const { sessionError, noRole, retry } = useRouteSession()
  return <main className="grid min-h-svh place-content-center justify-items-center gap-3 p-6 text-center text-sm">
    {noRole ? <p role="alert" className="text-destructive">{appText.noAccess}</p> : sessionError ? <>
      <p role="alert" className="text-destructive">{sessionError}</p>
      <Button size="sm" variant="outline" onClick={retry}>{appText.retry}</Button>
    </> : <p role="status" className="text-muted-foreground">{appText.checkingSession}</p>}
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
  return session && hasRole(session, role) ? <Outlet /> : <p role="alert" className="text-sm text-destructive">{appText.noAccess}</p>
}

export function NotFound() {
  return <section className="space-y-4 py-10 text-center">
    <h1 className="text-2xl font-semibold">{appText.notFound}</h1>
    <Button asChild variant="outline"><Link to={routes.jobs}>{appText.back}</Link></Button>
  </section>
}

export function RouteError() {
  const error = useRouteError()
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFound />
  return <main className="grid min-h-svh place-content-center justify-items-center gap-4 p-6 text-center">
    <p role="alert" className="text-destructive">{appText.routeError}</p>
    <Button asChild variant="outline"><Link to={routes.jobs}>{appText.back}</Link></Button>
  </main>
}
