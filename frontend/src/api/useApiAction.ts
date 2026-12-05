import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { ApiError, request } from './client'
import { refreshAfterMutation } from './invalidations'

import { apiMessages, connectionError, saveError } from '../i18n/es/common'

export function useApiAction(onExpired: () => void, onSaved: () => void) {
  const cache = useQueryClient()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  async function run(path: string, method: 'POST' | 'PATCH' | 'PUT', payload?: object, onSuccess = onSaved) {
    setPending(true)
    setError('')
    try {
      await request(path, {
        method,
        body: payload instanceof FormData ? payload : payload ? JSON.stringify(payload) : undefined,
      })
      onSuccess()
      void refreshAfterMutation(cache, path)
    } catch (failure) {
      if (failure instanceof ApiError && failure.status === 401) onExpired()
      else if (failure instanceof ApiError) setError(apiMessages[failure.code] ?? saveError)
      else setError(connectionError)
    } finally {
      setPending(false)
    }
  }

  return { run, pending, error }
}
