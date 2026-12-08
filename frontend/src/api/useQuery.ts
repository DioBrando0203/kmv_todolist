import { useQuery as useServerQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { ApiError, request } from './client'
import { serverKey } from './queryClient'
import { queryDisplayState } from './queryState'

export function useQuery<T>(path: string, onExpired: () => void, keepPrevious = false) {
  const { data, error, isPending, isFetching, refetch } = useServerQuery({
    queryKey: serverKey(path),
    queryFn: ({ signal }) => request<T>(path, { signal }),
  })
  useEffect(() => {
    if (error instanceof ApiError && error.status === 401) onExpired()
  }, [error, onExpired])
  return {
    result: queryDisplayState(data, error, isPending, isFetching, keepPrevious),
    refreshing: isFetching && data !== undefined,
    retry: () => void refetch(),
  }
}
