import { createContext, useContext } from 'react'
import type { useSession } from './session'

export const SessionContext = createContext<ReturnType<typeof useSession> | null>(null)

export function useRouteSession() {
  const state = useContext(SessionContext)
  if (!state) throw new Error('Missing session provider.')
  return state
}
