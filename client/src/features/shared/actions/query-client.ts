import { QueryClient } from '@tanstack/react-query'
import { ApiError } from './api'

/** The one TanStack Query cache for the app (provided in main.tsx). */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Live changes come from the SSE stream (floor-plan/actions/live.ts), so data does not need refetching every time a page mounts.
      staleTime: 30_000,
      // Retry network and server errors once; a 4xx (not signed in, not found, invalid) will not fix itself.
      retry: (failures, error) => failures < 1 && !(error instanceof ApiError && error.status >= 400 && error.status < 500),
    },
  },
})
