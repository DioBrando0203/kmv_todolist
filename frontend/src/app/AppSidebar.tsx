// ============================================================================
//  AppSidebar  ·  Menú lateral de la app (bloque sidebar-03 de shadcn/ui)
//  - Arriba el logo; debajo, secciones con sus pantallas según el rol:
//    General para todos (el diseñador ve además Listos y Por corregir) y
//    Administración para el superusuario.
//  - En móvil se abre como panel y se cierra al elegir una pantalla.
// ============================================================================
import type { ReactNode } from 'react'
import { Link, useMatch } from 'react-router'
import { appText } from '../i18n/es/app'
import { routes } from '../lib/routes'
import { BrandLogo } from '../ui/BrandLogo'
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem,
  SidebarMenuSub, SidebarMenuSubButton, SidebarMenuSubItem, SidebarRail, useSidebar,
} from '../ui/sidebar'

function NavItem({ to, end = false, children }: { to: string; end?: boolean; children: ReactNode }) {
  const { setOpenMobile } = useSidebar()
  const active = useMatch({ path: to, end }) !== null
  return <SidebarMenuSubItem>
    <SidebarMenuSubButton asChild isActive={active}>
      <Link to={to} aria-current={active ? 'page' : undefined} onClick={() => setOpenMobile(false)}>{children}</Link>
    </SidebarMenuSubButton>
  </SidebarMenuSubItem>
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return <SidebarMenuItem>
    <p className="flex h-8 items-center px-2 text-sm font-medium">{title}</p>
    <SidebarMenuSub>{children}</SidebarMenuSub>
  </SidebarMenuItem>
}

export function AppSidebar({ isDesigner, canReview, isSuperuser }: {
  isDesigner: boolean
  canReview: boolean
  isSuperuser: boolean
}) {
  const { setOpenMobile } = useSidebar()
  return <Sidebar>
    <SidebarHeader>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton size="lg" asChild>
            <Link to={routes.jobs} onClick={() => setOpenMobile(false)}>
              <BrandLogo decorative className="h-7 w-auto" />
              <span className="font-medium">{appText.title}</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarHeader>
    <SidebarContent>
      <SidebarGroup>
        <nav aria-label={appText.navigation}>
          <SidebarMenu>
            <Section title={appText.general}>
              <NavItem to={routes.jobs}>{appText.jobs}</NavItem>
              {isDesigner && <>
                <NavItem to={routes.sentJobs}>{appText.sentJobs}</NavItem>
                <NavItem to={routes.returnedJobs}>{appText.returnedJobs}</NavItem>
              </>}
              {canReview && <>
                <NavItem to={routes.review} end>{appText.review}</NavItem>
                <NavItem to={routes.proposals}>{appText.proposals}</NavItem>
                <NavItem to={routes.templates}>{appText.templates}</NavItem>
              </>}
            </Section>
            {isSuperuser && <Section title={appText.administration}>
              <NavItem to={routes.workload}>{appText.workload}</NavItem>
              <NavItem to={routes.sheets}>{appText.sheets}</NavItem>
              <NavItem to={routes.assignees}>{appText.assignees}</NavItem>
              <NavItem to={routes.users}>{appText.users}</NavItem>
              <SidebarMenuSubItem>
                <SidebarMenuSubButton asChild><a href="/admin/">{appText.django}</a></SidebarMenuSubButton>
              </SidebarMenuSubItem>
            </Section>}
          </SidebarMenu>
        </nav>
      </SidebarGroup>
    </SidebarContent>
    <SidebarRail aria-label={appText.toggleSidebar} title={appText.toggleSidebar} />
  </Sidebar>
}
