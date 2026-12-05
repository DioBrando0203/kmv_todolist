import { Navigate, Outlet, useLocation } from 'react-router'

import { hasCode } from '../api/errors'
import type { Role } from '../api/types'
import { useSession } from '../api/session'
import { loginPath } from '../features/auth/session'
import { ForbiddenView } from './system/ForbiddenView'
import { NoRoleView } from './system/NoRoleView'
import { SplashScreen } from './system/SplashScreen'

// FA-02 to FA-05. React only hides what does not apply; Django always decides access (FE-04).
export function RequireSession() {
  const session = useSession()
  const location = useLocation()
  if (session.isPending) return <SplashScreen />
  // accounts/auth.py answers 403 NO_ROLE to an account without a role (SPEC-01 CA-01).
  if (session.isError && hasCode(session.error, 'NO_ROLE')) return <NoRoleView />
  if (session.isError) return <SplashScreen error={session.error} onRetry={() => session.refetch()} />
  if (!session.data) return <Navigate to={loginPath(location.pathname + location.search)} replace />
  if (session.data.roles.length === 0) return <NoRoleView />
  return <Outlet />
}

/** Layout route: renders the child routes only for the given roles; otherwise "no access" (FA-05). */
export function RequireRole({ roles }: { roles: Role[] }) {
  const session = useSession()
  const allowed = session.data?.roles.some((role) => roles.includes(role)) ?? false
  return allowed ? <Outlet /> : <ForbiddenView />
}
