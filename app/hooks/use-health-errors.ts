import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { HEALTH_POLL_INTERVAL_MS } from '@/components/dashboard/analytics/health/healthRange'

const API_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL

export type ErrorResolutionFilter = 'unresolved' | 'resolved' | 'all'
export type ErrorRange = '24h' | '7d' | '30d' | 'all'

export interface ErrorOccurrence {
  at: string
  requestId?: string
  userId?: string
}

export interface ErrorGroupRow {
  id: string
  groupKey: string
  route: string
  method: string
  status: number
  errorType: string
  message: string
  /** Sanitized, up to 20 frames — from this group's most recent occurrence. Undefined when the handler caught its own failure and there was no real Error to take a stack from. */
  stack?: string
  timedOut: boolean
  count: number
  firstSeenAt: string
  lastSeenAt: string
  recentOccurrences: ErrorOccurrence[]
  resolved: boolean
  resolvedAt?: string
  resolvedBy?: { id: string; name?: string }
  /** Undefined when POSTHOG_PROJECT_ID isn't configured server-side — same convention as the Health tab's live recent-errors list. */
  postHogUrl?: string
}

export interface HealthErrorsResponse {
  kpis: {
    groups: number
    occurrences: number
    newLast24h: number
    serverErrors: number
    /** True once unresolved groups exceed the server's sampling cap — the tiles below are a sample, not the true total. */
    sampled: boolean
  }
  totalDocs: number
  page: number
  limit: number
  groups: ErrorGroupRow[]
}

/**
 * Backs the Errors tab — see GET /api/health-error-groups. Not
 * /api/health-errors: that path is already Payload's own auto-generated REST
 * route for the `health-errors` collection (list endpoint), which would
 * shadow this custom summary handler and return Payload's raw paginated
 * collection listing instead.
 */
export const useHealthErrors = (
  filter: ErrorResolutionFilter = 'unresolved',
  page = 1,
  range: ErrorRange = 'all',
) => {
  return useQuery<HealthErrorsResponse>({
    queryKey: ['health-errors', filter, page, range],
    queryFn: async () => {
      const { data } = await axios.get(`${API_URL}/api/health-error-groups`, {
        params: { resolved: filter, page, limit: 50, range },
        withCredentials: true,
      })
      return data
    },
    retry: false,
    refetchInterval: HEALTH_POLL_INTERVAL_MS,
  })
}

/** Resolve or re-open one error group — see PATCH /api/health-error-groups/:id/resolve. */
export const useResolveHealthError = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, resolved }: { id: string; resolved: boolean }) => {
      const { data } = await axios.patch(
        `${API_URL}/api/health-error-groups/${id}/resolve`,
        { resolved },
        { withCredentials: true },
      )
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['health-errors'] })
    },
  })
}
