import { useQuery } from '@tanstack/react-query'

import { api } from './client'
import { isApiError } from './errors'
import type { Me, Role } from './types'

// Session state shared by every screen (FA-02). GET /api/auth/me runs once at start; 401 means
// "no session". Features read the person and roles from here, never from app/ (FA-22).
export const meKey = ['me'] as const

async function fetchMe(signal: AbortSignal): Promise<Me | null> {
  try {
    return await api.get<Me>('/api/auth/me', undefined, signal)
  } catch (error) {
    if (isApiError(error) && error.status === 401) return null
    throw error
  }
}

export function useSession() {
  return useQuery({ queryKey: meKey, queryFn: ({ signal }) => fetchMe(signal), staleTime: Infinity })
}

/** The signed-in person. Only inside the routes guarded by RequireSession. */
export function useMe(): Me {
  const session = useSession()
  if (!session.data) throw new Error('useMe() outside RequireSession')
  return session.data
}

export function hasRole(me: Me, role: Role): boolean {
  return me.roles.includes(role)
}

/** DA-12: staff and superusers see every job of the enabled sheets; the rest see their own. */
export function seesAllJobs(roles: Role[]): boolean {
  return roles.includes('superuser') || roles.includes('admin')
}
