import { useQuery } from '@tanstack/react-query'
import { HEALTH_POLL_INTERVAL_MS } from '@/components/dashboard/analytics/health/healthRange'
import { healthGet } from '@/components/dashboard/analytics/health/healthApi'

/** Ranges GET /api/health-metrics accepts (RANGE_1H_24H_7D_30D + custom). */
export type HealthRange = '1h' | '24h' | '7d' | '30d' | 'custom'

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

/** One row of providerHealth.ts's per-model / per-feature breakdown. */
export interface ProviderBreakdownRow {
  key: string
  settled: number
  failed: number
  failureRate: number
  p95Ms?: number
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
  /** Convenience echo of byType[0], populated ONLY when every row in the window is the same generation type. */
  latencyP50Ms?: number
  latencyP95Ms?: number
  totalInputTokens?: number
  totalOutputTokens?: number
  totalTokens?: number
  /** True when the window hit the sample cap — totals are a floor, not the true window total. */
  tokensSampleCapped?: boolean
  /** Additive (newer backends): per model name (or id when the name can't be resolved). */
  byModel?: ProviderBreakdownRow[]
  /** Additive: per backend feature; untagged rows appear as 'run-model'. */
  byFeature?: ProviderBreakdownRow[]
  /** Additive: tasks still pending > 2h after creation — a webhook/poll that never arrived. */
  lostCallbacks?: number
}

export interface EndpointHealthRow {
  route: string
  method: string
  class: string
  state: 'healthy' | 'degraded' | 'unhealthy' | 'down'
  reasons: string[]
  insufficientData?: boolean
  count: number
  errorCount: number
  serverErrorCount: number
  timeoutCount: number
  p50: number
  p95: number
  p99: number
  /** Present on current backends; treat as optional for older ones. */
  avg?: number
  max?: number
  minMs?: number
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

/** The health-rollup cron's own heartbeat (rollupHeartbeat.ts). Every field optional — a brand-new deploy has none. */
export interface RollupStatus {
  lastRunAt?: string
  lastSuccessAt?: string
  staleMinutes?: number
  consecutiveFailures?: number
  lastError?: string
  state: 'healthy' | 'degraded' | 'unhealthy' | 'down'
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
  /** In-memory ring buffer of the instance that answered — not persisted, not cluster-wide. */
  recentErrors: RecentErrorRow[]
  recentSlowRequests: RecentSlowRequestRow[]
  rollupStatus?: RollupStatus
  /** Additive: 'hour' once a range is served from hourly snapshots. */
  resolution?: 'minute' | 'hour'
  /** Additive: 'instance' = only the answering process's own traffic (no Redis). */
  source?: 'redis' | 'snapshots' | 'instance'
  /** Additive: true when some percentiles were merged from truncated histograms. */
  approximate?: boolean
  /** Additive: earliest instant actually covered (hour alignment). */
  effectiveFrom?: string
}

/**
 * Health dashboard data. `range` follows the same convention as
 * `useAnalyticsStats` — a bare string, plus `custom` paired with `from`/`to`.
 */
export const useHealthMetrics = (
  range: HealthRange = '1h',
  options?: { from?: string; to?: string; enabled?: boolean },
) => {
  return useQuery<HealthMetricsResponse>({
    queryKey: ['health-metrics', range, options?.from, options?.to],
    queryFn: () => healthGet<HealthMetricsResponse>('/api/health-metrics', { range, from: options?.from, to: options?.to }),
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
  providerLatencyMs?: number
  inputTokens?: number
  outputTokens?: number
  totalTokens?: number
  errorMessage?: string
  feature: string
}

export interface ProviderRequestsResponse {
  provider: string
  feature: string | null
  status?: string | null
  model?: string | null
  range: string
  from: string
  to: string
  /** True when more requests match than were returned — the oldest matching ones are cut. */
  truncated: boolean
  totalInRange: number
  requests: ProviderRequestRow[]
}

export interface ProviderRequestFilters {
  feature?: string
  status?: 'failed' | 'settled'
  model?: string
}

/** GET /api/health-provider-requests accepts 1h/24h/7d only — 30d is clamped to 7d and the UI says so. */
export function providerRequestsRange(range: HealthRange): '1h' | '24h' | '7d' {
  return range === '1h' || range === '24h' || range === '7d' ? range : '7d'
}

/**
 * The individual requests behind one AI provider's aggregate card — fetched
 * only while that card's detail is open. Every filter runs server-side, so a
 * filtered view is never "the matches among the newest 100 of everything".
 */
export const useHealthProviderRequests = (
  provider: string | null,
  range: HealthRange,
  filters: ProviderRequestFilters = {},
) => {
  const effectiveRange = providerRequestsRange(range)
  return useQuery<ProviderRequestsResponse>({
    queryKey: ['health-provider-requests', provider, effectiveRange, filters.feature, filters.status, filters.model],
    queryFn: () =>
      healthGet<ProviderRequestsResponse>('/api/health-provider-requests', {
        provider,
        range: effectiveRange,
        feature: filters.feature,
        status: filters.status,
        model: filters.model,
      }),
    retry: false,
    enabled: Boolean(provider),
  })
}
