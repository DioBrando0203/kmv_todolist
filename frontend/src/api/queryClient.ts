import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'

import { isApiError } from './errors'

// Server state lives in TanStack Query (ADR-16). No retries for 4xx, one for 5xx and network failures,
// none for writes (FA-15). Jobs stay fresh 60 s and do not reload on tab focus (FA-14).
let onSessionLost: () => void = () => {}

/** The app registers what to do when any protected call answers 401 NOT_AUTHENTICATED (FA-06). */
export function setSessionLostHandler(handler: () => void): void {
  onSessionLost = handler
}

function watchSession(error: unknown): void {
  if (isApiError(error) && error.code === 'NOT_AUTHENTICATED') onSessionLost()
}

function shouldRetry(failureCount: number, error: unknown): boolean {
  if (failureCount >= 1) return false
  return !(isApiError(error) && error.status >= 400 && error.status < 500)
}

export const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError: watchSession }),
  mutationCache: new MutationCache({ onError: watchSession }),
  defaultOptions: {
    queries: { staleTime: 60_000, refetchOnWindowFocus: false, retry: shouldRetry },
    mutations: { retry: false },
  },
})
