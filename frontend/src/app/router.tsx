import type { ComponentType } from 'react'
import { createBrowserRouter, Navigate, type RouteObject } from 'react-router'

import { LoginPage } from '../features/auth/LoginPage'
import { AppShell } from './AppShell'
import { RequireRole, RequireSession } from './guards'
import { NotFoundPage } from './system/NotFoundPage'

// The only route table (FE-07, docs/frontend/RUTAS.md). Each screen loads on demand.
const screen = (load: () => Promise<{ default: ComponentType }>): Pick<RouteObject, 'lazy'> => ({
  lazy: async () => ({ Component: (await load()).default }),
})

const jobs = () => import('../features/jobs/JobsPage')
const jobDetail = () => import('../features/jobs/JobDetailPage')
const checklist = () => import('../features/checklists/ChecklistPage')
const history = () => import('../features/checklists/HistoryPage')
const inbox = () => import('../features/review/InboxPage')
const proposals = () => import('../features/review/ProposalsPage')
const templates = () => import('../features/templates/TemplatesPage')
const draft = () => import('../features/templates/DraftPage')
const workload = () => import('../features/source-sheets/WorkloadPage')
const sheets = () => import('../features/source-sheets/SheetsPage')
const catalog = () => import('../features/source-sheets/CatalogPage')
const mapping = () => import('../features/source-sheets/MappingPage')
const assignees = () => import('../features/source-sheets/AssigneesPage')
const users = () => import('../features/users/UsersPage')

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> }, // RT-01
  {
    element: <RequireSession />,
    children: [
      {
        element: <AppShell />,
        children: [
          { index: true, element: <Navigate to="/jobs" replace /> }, // RT-02
          { path: 'jobs', ...screen(jobs) }, // RT-03
          { path: 'jobs/:sheetId/:rowId', ...screen(jobDetail) }, // RT-04
          { path: 'checklists/:checklistId', ...screen(checklist) }, // RT-05
          { path: 'checklists/:checklistId/history', ...screen(history) }, // RT-06
          {
            element: <RequireRole roles={['reviewer']} />,
            children: [
              { path: 'review', ...screen(inbox) }, // RT-07
              { path: 'review/proposals', ...screen(proposals) }, // RT-08
              { path: 'templates', ...screen(templates) }, // RT-15
              { path: 'templates/drafts/:versionId', ...screen(draft) }, // RT-16
            ],
          },
          {
            element: <RequireRole roles={['superuser']} />,
            children: [
              { path: 'workload', ...screen(workload) }, // RT-09
              { path: 'settings/sheets', ...screen(sheets) }, // RT-10
              { path: 'settings/sheets/new', ...screen(catalog) }, // RT-11
              { path: 'settings/sheets/:sheetId', ...screen(mapping) }, // RT-12
              { path: 'settings/assignees', ...screen(assignees) }, // RT-13
              { path: 'settings/users', ...screen(users) }, // RT-17
            ],
          },
          { path: '*', element: <NotFoundPage /> }, // RT-14
        ],
      },
    ],
  },
])
