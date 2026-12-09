import type { ComponentType } from 'react'
import { createBrowserRouter, Navigate, type RouteObject } from 'react-router'
import { AppShell } from './AppShell'
import { LoadingPage, NotFound, RequireRole, RequireSession, RouteError, WaitForSession } from './RouteStates'
import { routes } from '../lib/routes'

const screen = (load: () => Promise<{ default: ComponentType }>): Pick<RouteObject, 'lazy'> => ({
  lazy: async () => ({ Component: (await load()).default }),
})
const sourceSheets = () => import('../features/source-sheets/SourcePage')
const checklist = () => import('../features/checklists/ChecklistPage')
const jobs = () => import('../features/jobs/JobsPage')

export const router = createBrowserRouter([
  {
    hydrateFallbackElement: <LoadingPage />,
    errorElement: <RouteError />,
    children: [
      { element: <WaitForSession />, children: [{ path: 'login', ...screen(() => import('../features/auth/LoginPage')) }] },
      {
        element: <RequireSession />,
        children: [{
          element: <AppShell />,
          children: [
            { index: true, element: <Navigate to={routes.jobs} replace /> },
            { path: 'jobs', ...screen(jobs) },
            { path: 'sent', ...screen(jobs) },
            { path: 'returned', ...screen(jobs) },
            { path: 'jobs/:sheetId/:rowId', ...screen(() => import('../features/jobs/JobDetailPage')) },
            { path: 'checklists/:checklistId', ...screen(checklist) },
            { path: 'checklists/:checklistId/history', ...screen(checklist) },
            {
              element: <RequireRole role="reviewer" />,
              children: [
                { path: 'review', ...screen(() => import('../features/review/InboxPage')) },
                { path: 'review/:checklistId', ...screen(checklist) },
                { path: 'templates', ...screen(() => import('../features/templates/TemplatesPage')) },
                { path: 'templates/:templateId/edit', ...screen(() => import('../features/templates/TemplateEditPage')) },
                { path: 'templates/assignments', ...screen(() => import('../features/templates/TemplateAssignmentsPage')) },
                { path: 'templates/assignments/new', ...screen(() => import('../features/templates/TemplateAssignmentsPage')) },
                { path: 'templates/new', ...screen(() => import('../features/templates/TemplatesPage')) },
                { path: 'templates/drafts/:versionId', ...screen(() => import('../features/templates/TemplatesPage')) },
                { path: 'templates/drafts/:versionId/items/:itemId', ...screen(() => import('../features/templates/TemplatesPage')) },
              ],
            },
            {
              element: <RequireRole role="superuser" />,
              children: [
                { path: 'workload', ...screen(sourceSheets) },
                { path: 'settings/sheets', ...screen(sourceSheets) },
                { path: 'settings/sheets/new', ...screen(sourceSheets) },
                { path: 'settings/sheets/:sheetId', ...screen(sourceSheets) },
                { path: 'settings/assignees', ...screen(sourceSheets) },
                { path: 'settings/assignees/:sheetId', ...screen(sourceSheets) },
                { path: 'settings/assignees/:sheetId/:linkId', ...screen(sourceSheets) },
                { path: 'settings/users', ...screen(() => import('../features/users/UsersPage')) },
                { path: 'settings/users/:accountId', ...screen(() => import('../features/users/UsersPage')) },
              ],
            },
            { path: '*', element: <NotFound /> },
          ],
        }],
      },
    ],
  },
])
