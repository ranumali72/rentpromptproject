import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { HEALTH_POLL_INTERVAL_MS } from '@/components/dashboard/analytics/health/healthRange'

const API_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL

export type HealthRange = '1h' | '24h' | '7d' | 'custom'

export interface DependencyReport {
  name: string
  state: 'ok' | 'disabled' | 'unreachable' | 'degraded' | 'unknown'
  critical: boolean
  latencyMs?: number
  detail?: string
}

/** Latency + token stats for one generation type served by one provider — never blended with another type's numbers (a chat reply and a video render are not the same distribution). */
export interface ProviderTypeStats {
  modelType: string
  count: number
  latencyP50Ms?: number
  latencyP95Ms?: number
  totalInputTokens?: number
  totalOutputTokens?: number
  totalTokens?: number
}

export interface ProviderHealthSummary {
  provider: string
  total: number
  settled: number
  failed: number
  pending: number
  failureRate: number
  state: DependencyReport['state']
  /** Per-generation-type breakdown — always safe to read, even when a provider serves more than one type. */
  byType: ProviderTypeStats[]
  /** Convenience echo of byType[0], populated ONLY when every row in the window is the same generation type. Undefined the moment a provider mixes types — read byType directly then, rather than falling back to a blended number that would misrepresent both. */
  latencyP50Ms?: number
  latencyP95Ms?: number
  /** Summed token usage in the window, for providers/generations that report it (text). Absent — not 0 — for image/video traffic or any row without usage. Same single-type caveat as latency. */
  totalInputTokens?: number
  totalOutputTokens?: number
  totalTokens?: number
  /** True when the window hit the 500-row sample cap — totals are a floor, not the true window total. */
  tokensSampleCapped?: boolean
}

export interface EndpointHealthRow {
  route: string
  method: string
  class: string
  state: 'healthy' | 'degraded' | 'unhealthy' | 'down'
  reasons: string[]
  count: number
  errorCount: number
  serverErrorCount: number
  timeoutCount: number
  p50: number
  p95: number
  p99: number
  avg: number
  max: number
}

export interface RecentErrorRow {
  route: string
  method: string
  status: number
  message: string
  errorType: string
  at: number
  requestId?: string
  userId?: string
  timedOut: boolean
  postHogUrl?: string
}

export interface RecentSlowRequestRow {
  route: string
  method: string
  durationMs: number
  at: number
  requestId?: string
  userId?: string
  dbLatencyMs?: number
}

export interface TimeseriesPoint {
  bucketStart: string
  requestCount: number
  errorCount: number
  serverErrorCount: number
  p95: number
}

export interface HealthMetricsResponse {
  range: string
  from: string
  to: string
  status: 'healthy' | 'degraded' | 'unhealthy' | 'down'
  totals: {
    requestCount: number
    errorCount: number
    serverErrorCount: number
    timeoutCount: number
    errorRate: number
    serverErrorRate: number
  }
  timeseries: TimeseriesPoint[]
  dependencies: DependencyReport[]
  providers: ProviderHealthSummary[]
  endpoints: EndpointHealthRow[]
  slowestEndpoints: Array<{ route: string; method: string; p95: number; p99: number; count: number }>
  busiestEndpoints: Array<{ route: string; method: string; count: number; p95: number }>
  unhealthyEndpoints: Array<{ route: string; method: string; state: string; reasons: string[] }>
  recentErrors: RecentErrorRow[]
  recentSlowRequests: RecentSlowRequestRow[]
  /** The health-rollup cron's own heartbeat — 'degraded' means the background job that powers the '24h'/'7d' historical views has stopped firing, not that the platform itself is unhealthy. */
  rollupStatus: {
    lastRunAt?: string
    lastSuccessAt?: string
    staleMinutes?: number
    state: 'healthy' | 'degraded' | 'unhealthy' | 'down'
  }
}

/**
 * Health dashboard data. `range` follows the same convention as
 * `useAnalyticsStats` — a bare string, plus `custom` paired with `from`/`to`.
 *
 * Auto-refetches on the shared `HEALTH_POLL_INTERVAL_MS` cadence (see
 * healthRange.ts) so the dashboard stays live without a manual reload.
 */
export const useHealthMetrics = (
  range: HealthRange = '1h',
  options?: { from?: string; to?: string; enabled?: boolean },
) => {
  return useQuery<HealthMetricsResponse>({
    queryKey: ['health-metrics', range, options?.from, options?.to],
    queryFn: async () => {
      const { data } = await axios.get(`${API_URL}/api/health-metrics`, {
        params: { range, from: options?.from, to: options?.to },
        withCredentials: true,
      })
      return data
    },
    retry: false,
    refetchInterval: HEALTH_POLL_INTERVAL_MS,
    enabled: options?.enabled ?? true,
  })
}

export interface ProviderRequestRow {
  id: string
  /** Undefined when the model relation is missing or unpopulated — never a placeholder string. */
  model?: string
  modelType?: string
  status: 'settled' | 'failed'
  createdAt: string
  settledAt?: string
  /** The provider's own reported time where it reports one, otherwise our measured wall-clock time — same convention as the aggregate view. */
  providerLatencyMs?: number
  inputTokens?: number
  outputTokens?: number
  totalTokens?: number
  /** Why this request failed — the provider's real error text, sanitized. Only present when status is 'failed'. */
  errorMessage?: string
  /** Which backend code path made this call — 'run-model', 'published-app-run', 'product-moderation', 'game-image', 'bounty-chat', etc. Always server-set. */
  feature: string
}

export interface ProviderRequestsResponse {
  provider: string
  feature: string | null
  range: string
  from: string
  to: string
  /** True when more requests exist in this window than the 100 returned — oldest ones in the window are the ones cut. */
  truncated: boolean
  totalInRange: number
  requests: ProviderRequestRow[]
}

/**
 * The individual requests behind one AI provider's aggregate card — fetched
 * only while that card's detail is open (`enabled`), since most providers on
 * most page loads have nothing to show here and the always-loaded
 * health-metrics payload above shouldn't carry a request list for all 7 of
 * them. Co-located here (same file, same "AI providers" feature area) since
 * this is its only consumer.
 */
export const useHealthProviderRequests = (
  provider: string | null,
  range: HealthRange,
  feature?: string,
) => {
  return useQuery<ProviderRequestsResponse>({
    queryKey: ['health-provider-requests', provider, range, feature],
    queryFn: async () => {
      const { data } = await axios.get(`${API_URL}/api/health-provider-requests`, {
        params: { provider, range, feature },
        withCredentials: true,
      })
      return data
    },
    retry: false,
    enabled: Boolean(provider),
  })
}
