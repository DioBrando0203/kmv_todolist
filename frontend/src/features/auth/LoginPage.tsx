import { Navigate, useSearchParams } from 'react-router'
import { useRouteSession } from '../../api/sessionContext'
import { nextRoute } from '../../lib/routes'
import { Login } from './Login'

export default function LoginPage() {
  const { session, expired, onLogin } = useRouteSession()
  const [params] = useSearchParams()
  if (session) return <Navigate to={nextRoute(params.get('next'))} replace />
  return <Login onLogin={onLogin} expired={expired} />
}
