import { useEffect, useState } from 'react'
import { ApiError, request } from '../../api/client'

export function useQuery<T>(path: string, onExpired: () => void, keepPrevious = false) {
  const [attempt, setAttempt] = useState(0)
  const key = path + ':' + attempt
  const [result, setResult] = useState<{ key: string; path: string; data?: T; error?: unknown }>()
  useEffect(() => {
    const controller = new AbortController()
    request<T>(path, { signal: controller.signal }).then(
      (data) => { if (!controller.signal.aborted) setResult({ key, path, data }) },
      (error: unknown) => {
        if (controller.signal.aborted) return
        if (error instanceof ApiError && error.status === 401) onExpired()
        else setResult({ key, path, error })
      },
    )
    return () => controller.abort()
  }, [key, path, onExpired])
  return { result: result?.key === key || (keepPrevious && result?.path === path) ? result : undefined, retry: () => setAttempt((value) => value + 1) }
}
