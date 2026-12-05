import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from 'react-router/dom'

import { queryClient, setSessionLostHandler } from '../api/queryClient'
import { loginPath } from '../features/auth/session'
import { router } from './router'

// Session lost (FA-06): any protected call with 401 NOT_AUTHENTICATED clears the cache and goes to the
// login with ?next= and the notice "Tu sesión terminó".
setSessionLostHandler(() => {
  if (window.location.pathname === '/login') return
  queryClient.clear()
  const here = window.location.pathname + window.location.search
  router.navigate(loginPath(here), { replace: true, state: { notice: 'session-ended' } })
})

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
}
