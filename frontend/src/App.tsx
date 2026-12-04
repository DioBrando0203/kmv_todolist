import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { ApiError, request } from './api/client'
import type { Session } from './api/types'
import { Login } from './features/auth/Login'
import { BrandLogo } from './ui/BrandLogo'

const JobList = lazy(() => import('./features/jobs/JobList').then(({ JobList }) => ({ default: JobList })))
const JobDetail = lazy(() => import('./features/jobs/JobDetail').then(({ JobDetail }) => ({ default: JobDetail })))
const SourceSheets = lazy(() => import('./features/source-sheets/SourceSheets').then(({ SourceSheets }) => ({ default: SourceSheets })))
const ChecklistView = lazy(() => import('./features/checklists/ChecklistView').then(({ ChecklistView }) => ({ default: ChecklistView })))
const ReviewInbox = lazy(() => import('./features/checklists/ReviewInbox').then(({ ReviewInbox }) => ({ default: ReviewInbox })))
const TemplatePanel = lazy(() => import('./features/templates/TemplatePanel').then(({ TemplatePanel }) => ({ default: TemplatePanel })))
const UserPanel = lazy(() => import('./features/users/UserPanel').then(({ UserPanel }) => ({ default: UserPanel })))

const roleLabels: Record<string, string> = {
  designer: 'Diseñador', reviewer: 'Revisor de QC', admin: 'Administrador', superuser: 'Superadministrador',
}

export default function App() {
  const [session, setSession] = useState<Session | null | undefined>()
  const [expired, setExpired] = useState(false)
  const [sessionError, setSessionError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [loggingOut, setLoggingOut] = useState(false)
  const [hash, setHash] = useState(window.location.hash)
  const onExpired = useCallback(() => {
    setExpired(true)
    setSessionError('')
    setSession(null)
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    request<Session>('/auth/me', { signal: controller.signal }).then(
      (user) => { if (!controller.signal.aborted) setSession(user) },
      (error: unknown) => {
        if (controller.signal.aborted) return
        if (error instanceof ApiError && error.status === 401) setSession(null)
        else setSessionError(error instanceof ApiError && error.status === 403
          ? 'Tu cuenta no tiene acceso a KMV.' : 'No se pudo comprobar la sesión.')
      },
    )
    return () => controller.abort()
  }, [attempt])

  useEffect(() => {
    const update = () => setHash(window.location.hash)
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])

  async function logout() {
    setLoggingOut(true)
    setSessionError('')
    try {
      await request('/auth/logout', { method: 'POST' })
      window.location.hash = ''
      setExpired(false)
      setSession(null)
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) onExpired()
      else setSessionError('No se pudo cerrar sesión. Intenta de nuevo.')
    } finally {
      setLoggingOut(false)
    }
  }

  if (session === undefined) return <main className="session-state">
    {sessionError ? <>
      <p role="alert">{sessionError}</p>
      <button onClick={() => { setSessionError(''); setAttempt(attempt + 1) }}>Reintentar</button>
    </> : <p role="status">Comprobando sesión…</p>}
  </main>
  if (!session) return <Login expired={expired} onLogin={(user) => { setExpired(false); setSession(user) }} />

  const isAdmin = session.roles.includes('superuser')
  const isReviewer = session.roles.includes('reviewer')
  const reviewRoute = /^#revision\/(\d+)$/.exec(hash)
  const route = /^#trabajos\/(\d+)\/(\d+)$/.exec(hash)
  return <>
    <header className="topbar">
      <div className="topbar-inner">
        <a className="brand" href="#"><BrandLogo decorative /><span>To-Do List</span></a>
        <div className="account">
          {isReviewer && <nav className="account" aria-label="Calidad"><a href="#revision">Revisión QC</a><a href="#plantillas">Plantillas</a></nav>}
          {isAdmin && <nav className="account" aria-label="Administración">
            <a href="#usuarios">Usuarios</a><a href="#hojas">Hojas y responsables</a>
          </nav>}
          <div><strong>{session.full_name || session.username}</strong><small>{session.roles.map((role) => roleLabels[role] ?? role).join(' · ')}</small></div>
          <button onClick={logout} disabled={loggingOut}>{loggingOut ? 'Saliendo…' : 'Cerrar sesión'}</button>
        </div>
      </div>
    </header>
    <main className="workspace">
      {sessionError && <p className="notice error" role="alert">{sessionError}</p>}
      <Suspense fallback={<p role="status" className="empty">Cargando pantalla…</p>}>
      {isReviewer && reviewRoute ? <ChecklistView key={reviewRoute[1]} id={Number(reviewRoute[1])} review session={session} onExpired={onExpired} /> :
        isReviewer && hash === '#revision' ? <ReviewInbox onExpired={onExpired} /> :
        isReviewer && hash === '#plantillas' ? <TemplatePanel onExpired={onExpired} /> :
        isAdmin && hash === '#usuarios' ? <UserPanel onExpired={onExpired} /> :
        isAdmin && hash === '#hojas' ? <SourceSheets onExpired={onExpired} /> : route ? <JobDetail key={route[0]} path={'/jobs/' + route.slice(1).join('/')} onExpired={onExpired}
        session={session} /> : <JobList canFilter={isAdmin || session.roles.includes('admin')} onExpired={onExpired} />}
      </Suspense>
    </main>
  </>
}
