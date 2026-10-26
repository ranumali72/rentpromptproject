import { useQuery } from '@tanstack/react-query'
import { HEALTH_POLL_INTERVAL_MS } from '@/components/dashboard/analytics/health/healthRange'
import { healthGet } from '@/components/dashboard/analytics/health/healthApi'

export type TimelineRange = '24h' | '7d' | '30d'

export type TimelineSeverity = 'healthy' | 'degraded' | 'unhealthy' | 'info'

export type TimelineEventType =
  | 'alert.fired'
  | 'alert.resolved'
  | 'error.first_seen'
  | 'error.regressed'
  | 'error.resolved'
  | 'dependency.changed'

export interface TimelineEvent {
  /** ISO timestamp of when it happened. */
  at: string
  type: TimelineEventType
  severity: TimelineSeverity
  title: string
  detail?: string
  /** Route as visitors know it (no internal `/web` marker). */
  route?: string
  /** "Backend API" | "Frontend API" | "Frontend page" | "Browser". */
  sourceLabel?: string
}

export interface HealthTimelineResponse {
  range: string
  from: string
  to: string
  /** False when dependency history could not be read — say so, don't imply nothing changed. */
  dependenciesAvailable: boolean
  truncated: boolean
  /** How far back dependency changes are kept; later than `from` on ranges longer than the retention. */
  dependencyHistoryFrom?: string
  events: TimelineEvent[]
}

/** Backs the Health tab's incident timeline — GET /api/health-timeline. */
export const useHealthTimeline = (range: TimelineRange) =>
  useQuery<HealthTimelineResponse>({
    queryKey: ['health-timeline', range],
    queryFn: () => healthGet<HealthTimelineResponse>('/api/health-timeline', { range }),
    retry: false,
    refetchInterval: HEALTH_POLL_INTERVAL_MS,
  })
