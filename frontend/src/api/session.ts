import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback, useState } from 'react'
import { ApiError, request } from './client'
import type { Session } from './sessionTypes'
import { appText } from '../i18n/es/app'

const sessionKey = ['session'] as const

export function hasRole(session: Session, role: string) {
  return session.roles.includes(role)
}

export function useSession() {
  const cache = useQueryClient()
  const [expired, setExpired] = useState(false)
  const [logoutError, setLogoutError] = useState('')
  const [loggingOut, setLoggingOut] = useState(false)
  const { data: session, error, refetch } = useQuery({
    queryKey: sessionKey,
    queryFn: async () => {
      try {
        return await request<Session>('/auth/me')
      } catch (failure) {
        if (failure instanceof ApiError && failure.status === 401) return null
        throw failure
      }
    },
    staleTime: Infinity,
  })
  const clearSession = useCallback(() => {
    cache.setQueryData(sessionKey, null)
    cache.removeQueries({ queryKey: ['server'] })
  }, [cache])
  const onExpired = useCallback(() => {
    setExpired(true)
    setLogoutError('')
    clearSession()
  }, [clearSession])

  async function logout() {
    setLoggingOut(true)
    setLogoutError('')
    try {
      await request('/auth/logout', { method: 'POST' })
      setExpired(false)
      clearSession()
      return true
    } catch (failure) {
      if (failure instanceof ApiError && failure.status === 401) onExpired()
      else setLogoutError(appText.logoutError)
      return false
    } finally {
      setLoggingOut(false)
    }
  }

  return {
    session, expired, loggingOut, onExpired, logout,
    noRole: error instanceof ApiError && error.code === 'NO_ROLE',
    sessionError: error ? appText.sessionError : logoutError,
    retry: () => void refetch(),
    onLogin: (user: Session) => { setExpired(false); cache.setQueryData(sessionKey, user) },
  }
}
