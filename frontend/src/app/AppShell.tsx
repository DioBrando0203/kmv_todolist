// ============================================================================
//  AppShell  ·  Marco de la app con sesión (bloque sidebar-03 de shadcn/ui)
//  - Menú lateral negro con el logo (AppSidebar); se oculta con el botón de
//    la barra superior y en móvil se abre como panel.
//  - Barra superior con la persona, sus roles y el botón de salir.
// ============================================================================
import { Outlet, useLocation, useNavigate, useNavigation } from 'react-router'
import { hasRole } from '../api/session'
import { useRouteSession } from '../api/sessionContext'
import { appText, roleLabels } from '../i18n/es/app'
import { routes } from '../lib/routes'
import { Button } from '../ui/button'
import { ThemeToggle } from '../ui/ThemeToggle'
import { Separator } from '../ui/separator'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '../ui/sidebar'
import { AppSidebar } from './AppSidebar'
import { LoadingPage } from './RouteStates'

export function AppShell() {
  const { session, logout, loggingOut, sessionError } = useRouteSession()
  const navigate = useNavigate()
  const navigation = useNavigation()
  const location = useLocation()
  const wideList = [routes.jobs, routes.sentJobs, routes.returnedJobs].includes(location.pathname)
  if (!session) return null

  async function signOut() {
    if (await logout()) void navigate(routes.login, { replace: true })
  }

  return <SidebarProvider>
    <AppSidebar isDesigner={hasRole(session, 'designer')} canReview={hasRole(session, 'reviewer')}
      isSuperuser={hasRole(session, 'superuser')} />
    <SidebarInset>
      <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
        <SidebarTrigger className="-ml-1" aria-label={appText.toggleSidebar} title={appText.toggleSidebar} />
        <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{session.full_name || session.username}</p>
          <p className="truncate text-xs text-muted-foreground">{session.roles.map((role) => roleLabels[role] ?? role).join(' · ')}</p>
        </div>
        <ThemeToggle />
        <Button variant="outline" size="sm" onClick={() => void signOut()} disabled={loggingOut}>
          {loggingOut ? appText.loggingOut : appText.logout}
        </Button>
      </header>
      <div className={wideList ? 'w-full min-w-0 flex-1 p-4 md:p-6' : 'w-full min-w-0 max-w-6xl flex-1 p-4 md:p-6'}>
        {sessionError && <p role="alert" className="mb-4 text-sm text-destructive">{sessionError}</p>}
        {!session.roles.length ? <p role="alert" className="text-sm text-destructive">{appText.noAccess}</p> :
          navigation.state !== 'idle' ? <LoadingPage /> : <Outlet />}
      </div>
    </SidebarInset>
  </SidebarProvider>
}
