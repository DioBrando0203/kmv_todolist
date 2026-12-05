import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'

import { api } from '../../api/client'
import { isApiError } from '../../api/errors'
import { meKey } from '../../api/session'
import type { Me } from '../../api/types'

// Login and logout (FA-06, FA-07). The session query itself lives in api/session.ts.

export function useLogin() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (credentials: { username: string; password: string }) => api.post<Me>('/api/auth/login', credentials),
    onSuccess: (me) => client.setQueryData(meKey, me),
  })
}

export function useLogout() {
  const client = useQueryClient()
  const navigate = useNavigate()
  const finish = () => {
    client.clear()
    navigate('/login', { replace: true })
  }
  return useMutation({
    mutationFn: () => api.post<void>('/api/auth/logout'),
    onSuccess: finish,
    onError: (error) => {
      if (isApiError(error) && error.status === 401) finish()
    },
  })
}

/** Only local paths: starts with "/", not "//" or "/\", and never back to /login (FA-03). */
export function safeNext(value: string | null): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) return '/'
  if (value === '/login' || value.startsWith('/login?') || value.startsWith('/login/')) return '/'
  return value
}

export function loginPath(next: string): string {
  return `/login?next=${encodeURIComponent(next)}`
}
