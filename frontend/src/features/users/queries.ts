import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { api } from '../../api/client'
import { overviewKey, seg } from '../../api/shared'
import type { LocalUser } from '../../api/types'

// Local accounts of design and review (SPEC-01). Superuser only; staff accounts are managed in the
// Django admin. Saving refreshes the overview, which lists the eligible accounts for links.
export interface UserBody {
  roles: LocalUser['roles']
  password: string
  is_active?: boolean
  username?: string
  first_name?: string
  last_name?: string
}

export function useUsers() {
  return useQuery({
    queryKey: ['users'],
    queryFn: ({ signal }) => api.get<LocalUser[]>('/api/users', undefined, signal),
    staleTime: 0,
  })
}

export function useSaveUser() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ id, body }: { id?: number; body: UserBody }) =>
      id === undefined ? api.post<LocalUser>('/api/users', body) : api.patch<LocalUser>(`/api/users/${seg(id)}`, body),
    onSuccess: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: ['users'] }),
        client.invalidateQueries({ queryKey: overviewKey }),
      ]),
  })
}
