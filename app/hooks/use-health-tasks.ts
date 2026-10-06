import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { HEALTH_POLL_INTERVAL_MS } from '@/components/dashboard/analytics/health/healthRange'

const API_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL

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

export interface HealthTasksResponse {
  checkedAt: string
  state: 'healthy' | 'degraded' | 'unhealthy' | 'down'
  reasons: string[]
  totals: { pending: number; processing: number; succeeded: number; failed: number; stuck: number }
  queues: TaskQueueRow[]
}

/** Backs the Tasks tab — see GET /api/health-tasks. */
export const useHealthTasks = () => {
  return useQuery<HealthTasksResponse>({
    queryKey: ['health-tasks'],
    queryFn: async () => {
      const { data } = await axios.get(`${API_URL}/api/health-tasks`, { withCredentials: true })
      return data
    },
    retry: false,
    refetchInterval: HEALTH_POLL_INTERVAL_MS,
  })
}

export type JobLogStatus = 'pending' | 'processing' | 'succeeded' | 'failed'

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
  /** `status === 'processing'` for longer than 30 minutes — same definition the queue-level `stuck` count uses. */
  stuck: boolean
  totalTried: number
  waitUntil?: string
  createdAt: string
  updatedAt: string
  completedAt?: string
  errorMessage?: string
  /** The raw error Payload's Jobs Queue recorded — whatever shape the task itself threw. Only present when status is 'failed'. */
  error?: unknown
  /** What this job was invoked with. */
  input?: unknown
  /** Every PAST attempt's outcome, newest first — empty for a job still on its first, unfinished try. */
  attempts: JobAttempt[]
}

export interface JobLogResponse {
  queue: string | null
  status: JobLogStatus | null
  truncated: boolean
  totalInRange: number
  jobs: JobLogRow[]
}

/**
 * The filterable "recent jobs" list behind the Tasks tab's per-queue
 * aggregate — see GET /api/health-job-log. `useHealthTasks` above only ever
 * returns counts; this exposes individual job documents, including the
 * actual `error` payload Payload records on failure, which the aggregate
 * has no room for.
 */
export const useHealthJobLog = (filters: { queue?: string; status?: JobLogStatus }, enabled = true) => {
  return useQuery<JobLogResponse>({
    queryKey: ['health-job-log', filters.queue, filters.status],
    queryFn: async () => {
      const { data } = await axios.get(`${API_URL}/api/health-job-log`, {
        params: { queue: filters.queue, status: filters.status },
        withCredentials: true,
      })
      return data
    },
    retry: false,
    enabled,
  })
}
