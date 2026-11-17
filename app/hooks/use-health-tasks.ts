import { useQuery } from '@tanstack/react-query'
import { HEALTH_POLL_INTERVAL_MS } from '@/components/dashboard/analytics/health/healthRange'
import { healthGet } from '@/components/dashboard/analytics/health/healthApi'

export interface TaskQueueRow {
  queue: string
  sampleSize: number
  pending: number
  processing: number
  succeeded: number
  failed: number
  /** Failed within the last 24h — drives the degraded verdict. Absent on older backends. */
  recentFailed?: number
  stuck: number
  lastCompletedAt?: string
  lastFailedAt?: string
}

/** Per scheduled task freshness (jobFreshness.ts) — succeeded jobs are deleted from payload-jobs, so this is the only record of "when did it last work". */
export interface TaskFreshness {
  task: string
  queue: string
  cron: string
  expectedIntervalMinutes: number | null
  lastRunAt?: string
  lastSuccessAt?: string
  lastFailureAt?: string
  lastDurationMs?: number
  lastError?: string
  /** null = unknown (never recorded since this instrumentation shipped). */
  overdue: boolean | null
  minutesSinceSuccess?: number
}

/** One task's run history over a window — counted from the job.run counters, because Payload deletes a job when it succeeds. */
export interface TaskRunStats {
  task: string
  runs: number
  ok: number
  failed: number
  /** 0–1; null when no run carried an outcome. */
  successRate: number | null
  avgMs?: number
  p95Ms?: number
  maxMs?: number
  lastRunAt?: string
  lastOkAt?: string
  lastFailAt?: string
}

export interface HourlyRunPoint {
  /** ISO start of the UTC hour. */
  hour: string
  ok: number
  failed: number
}

export interface JobRunHistory {
  /** False when the counters could not be read — show "unavailable", never zeros. */
  available: boolean
  from: string
  to: string
  last24h: TaskRunStats[]
  last7d: TaskRunStats[]
  /** 24 gap-filled hourly points per task slug, oldest first. */
  hourly24h: Record<string, HourlyRunPoint[]>
  retentionDays: number
}

export interface HealthTasksResponse {
  checkedAt: string
  state: 'healthy' | 'degraded' | 'unhealthy' | 'down'
  reasons: string[]
  totals: { pending: number; processing: number; succeeded: number; failed: number; stuck: number }
  queues: TaskQueueRow[]
  /** Additive — absent on older backends. */
  tasks?: TaskFreshness[]
  /** Run history per task; absent on older backends. */
  runs?: JobRunHistory
  /** Task slug → human label. */
  taskLabels?: Record<string, string>
}

/** Backs the Tasks tab — see GET /api/health-tasks. */
export const useHealthTasks = () => {
  return useQuery<HealthTasksResponse>({
    queryKey: ['health-tasks'],
    queryFn: () => healthGet<HealthTasksResponse>('/api/health-tasks'),
    retry: false,
    refetchInterval: HEALTH_POLL_INTERVAL_MS,
  })
}

export type JobLogStatus = 'pending' | 'processing' | 'succeeded' | 'failed'
/** `stuck` is a filter only — rows still report status 'processing' with stuck: true. */
export type JobLogFilter = JobLogStatus | 'stuck'

export interface JobAttempt {
  taskSlug?: string
  executedAt: string
  completedAt: string
  state: 'failed' | 'succeeded'
  error?: unknown
}

export interface JobLogRow {
  id: string
  queue: string
  taskSlug?: string
  status: JobLogStatus
  /** `status === 'processing'` for longer than 30 minutes. */
  stuck: boolean
  totalTried: number
  waitUntil?: string
  createdAt: string
  updatedAt: string
  completedAt?: string
  errorMessage?: string
  /** Redacted server-side. */
  error?: unknown
  /** What this job was invoked with — redacted server-side. */
  input?: unknown
  attempts: JobAttempt[]
}

export interface JobLogResponse {
  queue: string | null
  status: JobLogFilter | null
  truncated: boolean
  totalInRange: number
  jobs: JobLogRow[]
}

/** The filterable "recent jobs" list behind the Tasks tab's per-queue aggregate — GET /api/health-job-log. */
export const useHealthJobLog = (filters: { queue?: string; status?: JobLogFilter }, enabled = true) => {
  return useQuery<JobLogResponse>({
    queryKey: ['health-job-log', filters.queue, filters.status],
    queryFn: () => healthGet<JobLogResponse>('/api/health-job-log', { queue: filters.queue, status: filters.status }),
    retry: false,
    enabled,
  })
}
