export const routes = {
  jobs: '/jobs',
  sentJobs: '/sent',
  returnedJobs: '/returned',
  login: '/login',
  review: '/review',
  proposals: '/review/proposals',
  templates: '/templates',
  users: '/settings/users',
  sheets: '/settings/sheets',
  catalog: '/settings/sheets/new',
  assignees: '/settings/assignees',
  workload: '/workload',
}

export const projectRoute = (sheetId: string, rowId: string) =>
  routes.jobs + '/' + [sheetId, rowId].map(encodeURIComponent).join('/')

export function numericId(value?: string) {
  const id = value && /^\d+$/.test(value) ? Number(value) : 0
  return Number.isSafeInteger(id) && id > 0 ? id : null
}

export function nextRoute(value: string | null) {
  if (!value?.startsWith('/') || value.startsWith('//') || value.includes('\\')) return routes.jobs
  const url = new URL(value, window.location.origin)
  return url.origin === window.location.origin && !/^\/login\/?$/.test(url.pathname) ? value : routes.jobs
}
