import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({ defaultOptions: {
  queries: { retry: false, staleTime: 15_000 },
} })

export const serverKey = (path: string) => ['server', path] as const
