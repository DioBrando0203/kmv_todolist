import type { QueryClient } from '@tanstack/react-query'

export function refreshResources(cache: QueryClient, prefixes: string[]) {
  return cache.invalidateQueries({
    predicate: ({ queryKey }) => {
      const [scope, path] = queryKey
      return scope === 'server' && typeof path === 'string' && prefixes.some((prefix) =>
        path === prefix || path.startsWith(prefix + '/') || path.startsWith(prefix + '?'))
    },
  }, { cancelRefetch: false })
}

export function refreshAfterMutation(cache: QueryClient, path: string) {
  if (path === '/checklists' || path.startsWith('/checklists/')) {
    const checklist = path.split('/').slice(0, 3).join('/')
    if (/^\/checklists\/\d+\/(items|evidence)(\/|$)/.test(path)) return refreshResources(cache, [checklist])
    return refreshResources(cache, [checklist, '/jobs', '/review/inbox'])
  }
  if (path.startsWith('/proposals/')) return refreshResources(cache, ['/proposals', '/templates/drafts'])
  if (path === '/templates' || path.startsWith('/templates/')) return refreshResources(cache, ['/templates'])
}
