import { useQuery } from '@tanstack/react-query'
import { HEALTH_POLL_INTERVAL_MS } from '@/components/dashboard/analytics/health/healthRange'
import { healthGet } from '@/components/dashboard/analytics/health/healthApi'
import type { TaskFreshness } from './use-health-tasks'

export type CoverageRange = '1h' | '24h' | '7d' | '30d'

/** unknown = no data / read failed — never treated as healthy or unhealthy. */
export type CoverageState = 'healthy' | 'degraded' | 'unhealthy' | 'unknown'

/** Every section: a state, human reasons, and — when its read failed — an error instead of numbers. */
interface SectionBase {
  state: CoverageState
  reasons?: string[]
  error?: string
}

export interface PaymentRow {
  gateway?: string
  product?: string
  outcome?: string
  count: number
  p95Ms?: number
}

export interface PaymentKind {
  total: number
  ok: number
  successRate?: number
  rows: PaymentRow[]
}

export interface PaymentsSection extends SectionBase {
  init?: PaymentKind
  verify?: PaymentKind
  webhook?: PaymentKind & { unhandled?: number }
  stuckOrders?: number | null
  abandonedCheckouts?: number | null
  stuckOrdersByCollection?: Array<{ collection: string; stuck: number; abandoned: number; error?: string }>
  stuckOrdersError?: string
}

export interface JobsSection extends SectionBase {
  tasks?: TaskFreshness[]
}

export interface AgentsSection extends SectionBase {
  runs?: number
  successRate?: number
  p95Ms?: number
  tokens?: number
  byAgent?: Array<{ agent: string; outcome: string; count: number; p95Ms?: number }>
  tools?: Array<{ agent: string; tool: string; calls: number; failed: number; failureRate: number; p95Ms?: number }>
}

export interface AiCallRow {
  provider?: string
  model?: string
  feature?: string
  calls: number
  failed: number
  failureRate: number
  p95Ms?: number
  tokens?: number
  /** Not produced by the backend today — rendered only if it appears. */
  costUsd?: number
}

export interface AiSection extends SectionBase {
  total?: number
  ok?: number
  failed?: number
  failureRate?: number
  byProviderModel?: AiCallRow[]
  byFeature?: AiCallRow[]
  rejectedProviderRecords?: Array<{ provider?: string; feature?: string; count: number }>
}

export interface RateSection extends SectionBase {
  total?: number
  ok?: number
  failed?: number
  failureRate?: number
}

export interface EmailSection extends RateSection {
  byCategory?: Array<{ category: string; attempts: number; failed: number; lastFailAt?: string }>
}

export interface WhatsappSection extends RateSection {
  byCategory?: Array<{ provider?: string; category?: string; sends: number; failed: number; p95Ms?: number }>
}

export interface RuntimeInstance {
  instance: string
  eventLoopP99Ms?: number
  eventLoopP99MaxMs?: number
  lastSampleAt?: string
  heapUsedMbAvg?: number
  heapUsedMbMax?: number
  rssMbAvg?: number
  rssMbMax?: number
  starts?: number
}

export interface RuntimeSection extends SectionBase {
  instances?: RuntimeInstance[]
  eventLoopP99Trend?: Array<{ instance: string; hour?: string; p99Ms?: number; maxMs?: number }>
  thisProcess?: {
    instance: string
    pid: number
    processStartedAt: string
    sampledAt: string
    uptimeSeconds: number
    eventLoopP50Ms?: number
    eventLoopP99Ms?: number
    eventLoopMaxMs?: number
    heapUsedMb: number
    heapTotalMb: number
    rssMb: number
  } | null
}

export interface WebVitalsSection extends SectionBase {
  metrics?: Array<{ name: string; samples: number; p75?: number; state: CoverageState }>
  pages?: Array<{ name: string; page: string; samples: number; p75?: number }>
  note?: string
}

export interface HealthCoverageResponse {
  range: string
  from: string
  to: string
  generatedAt: string
  granularity: 'hour'
  state: CoverageState
  payments: PaymentsSection
  jobs: JobsSection
  agents: AgentsSection
  ai: AiSection
  email: EmailSection
  whatsapp: WhatsappSection
  runtime: RuntimeSection
  webVitals: WebVitalsSection
}

/** Backs the Platform tab — GET /api/health-coverage (hour-bucketed counters; 1h = current + previous clock hour). */
export const useHealthCoverage = (range: CoverageRange, enabled = true) => {
  return useQuery<HealthCoverageResponse>({
    queryKey: ['health-coverage', range],
    queryFn: () => healthGet<HealthCoverageResponse>('/api/health-coverage', { range }),
    retry: false,
    refetchInterval: HEALTH_POLL_INTERVAL_MS,
    enabled,
  })
}
