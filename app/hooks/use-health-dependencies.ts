import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { HEALTH_POLL_INTERVAL_MS } from '@/components/dashboard/analytics/health/healthRange'

const API_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL

export type DependencyHistoryRange = '1h' | '24h' | '7d' | '30d'

export interface DependencyHistoryPoint {
  checkedAt: string
  state: 'ok' | 'disabled' | 'unreachable' | 'degraded' | 'unknown'
  latencyMs?: number
}

export interface DependencyHistorySummary {
  name: string
  critical: boolean
  currentState: DependencyHistoryPoint['state']
  currentLatencyMs?: number
  currentDetail?: string
  uptimePct: number
  totalChecks: number
  isFlapping: boolean
  currentIncidentSince?: string
  history: DependencyHistoryPoint[]
  impact?: string
}

export interface HealthDependenciesResponse {
  range: string
  from: string
  to: string
  /** Earliest sample actually included. Differs from `from` when `truncated`. */
  effectiveFrom: string
  /** True when the window held more checks than one request returns — the numbers cover `effectiveFrom`..`to`, not `from`..`to`. */
  truncated: boolean
  checksInWindow: number
  dependencies: DependencyHistorySummary[]
  banner: { name: string; critical: boolean; message?: string } | null
}

/** Backs the Health tab's dependency table — see GET /api/health-dependencies. */
export const useHealthDependencies = (range: DependencyHistoryRange = '24h') => {
  return useQuery<HealthDependenciesResponse>({
    queryKey: ['health-dependencies', range],
    queryFn: async () => {
      const { data } = await axios.get(`${API_URL}/api/health-dependencies`, {
        params: { range },
        withCredentials: true,
      })
      return data
    },
    retry: false,
    refetchInterval: HEALTH_POLL_INTERVAL_MS,
  })
}
