import { useQuery } from '@tanstack/react-query'
import { HEALTH_POLL_INTERVAL_MS } from '@/components/dashboard/analytics/health/healthRange'
import { healthGet } from '@/components/dashboard/analytics/health/healthApi'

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
    queryFn: () => healthGet<HealthDependenciesResponse>('/api/health-dependencies', { range }),
    retry: false,
    refetchInterval: HEALTH_POLL_INTERVAL_MS,
  })
}
