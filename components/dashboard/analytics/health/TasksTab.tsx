'use client'

import { useState } from 'react'
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Copy,
  Layers,
  ListChecks,
  Loader2,
  RotateCcw,
  XCircle,
} from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { HealthStatusBadge } from './HealthStatusBadge'
import { timeAgo } from './timeAgo'
import { useFilterChangeSkeleton } from '@/app/hooks/use-filter-change-skeleton'
import { useHealthTasks, useHealthJobLog, type TaskQueueRow, type JobLogRow, type JobLogStatus } from '@/app/hooks/use-health-tasks'

const QUEUE_LABELS: Record<string, string> = {
  'health-rollup': 'Health rollup',
  'model-discovery': 'Model discovery',
  'model-discovery-cleanup': 'Model discovery cleanup',
  'bounty-maintenance': 'Bounty maintenance',
  default: 'Default',
}

/** Mirrors the top KPI tiles' layout — label + icon-circle row above a value — so the loading state reads as these exact tiles loading. */
function KpiTileSkeleton() {
  return (
    <div className="rounded-xl border bg-card/50 p-4 shadow-sm">
      <div className="flex items-center justify-between mb-1.5">
        <Skeleton className="h-3.5 w-16" />
        <Skeleton className="h-6 w-6 rounded-full" />
      </div>
      <Skeleton className="h-7 w-12" />
    </div>
  )
}

/** Mirrors QueueCard's layout — title/badge row, the 4-column pending/running/done/failed grid, and the footer line — so the loading state reads as these exact cards loading. */
function QueueCardSkeleton() {
  return (
    <div className="rounded-xl border bg-card/50 p-4 shadow-sm space-y-3">
      <div className="flex items-center justify-between">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-5 w-16 rounded-full" />
      </div>
      <div className="grid grid-cols-4 gap-2">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="flex flex-col items-center gap-1">
            <Skeleton className="h-5 w-6" />
            <Skeleton className="h-2.5 w-10" />
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between pt-1 border-t">
        <Skeleton className="h-2.5 w-24" />
        <Skeleton className="h-2.5 w-14" />
      </div>
    </div>
  )
}

function QueueCard({ queue }: { queue: TaskQueueRow }) {
  const state: 'healthy' | 'degraded' | 'unhealthy' =
    queue.stuck > 0 ? 'unhealthy' : queue.failed > 0 ? 'degraded' : 'healthy'

  return (
    <div
      className={cn(
        'rounded-xl border bg-card/50 p-4 shadow-sm space-y-3 transition-colors',
        state === 'unhealthy' && 'border-status-danger/30 bg-status-danger/5',
        state === 'degraded' && 'border-status-warning/30 bg-status-warning/5',
      )}
    >
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-medium text-secondary-foreground">{QUEUE_LABELS[queue.queue] ?? queue.queue}</h4>
        <HealthStatusBadge state={state} size="sm" />
      </div>
      <div className="grid grid-cols-4 gap-2 text-center">
        <div>
          <p className="text-lg font-bold tabular-nums text-secondary-foreground">{queue.pending}</p>
          <p className="text-[10px] text-muted-foreground">pending</p>
        </div>
        <div>
          <p className="text-lg font-bold tabular-nums text-status-info">{queue.processing}</p>
          <p className="text-[10px] text-muted-foreground">running</p>
        </div>
        <div>
          <p className="text-lg font-bold tabular-nums text-status-success">{queue.succeeded}</p>
          <p className="text-[10px] text-muted-foreground">done</p>
        </div>
        <div>
          <p className={cn('text-lg font-bold tabular-nums', queue.failed > 0 ? 'text-status-danger' : 'text-secondary-foreground')}>
            {queue.failed}
          </p>
          <p className="text-[10px] text-muted-foreground">failed</p>
        </div>
      </div>
      {queue.stuck > 0 && (
        <p className="flex items-start gap-1.5 text-[11px] text-status-danger bg-status-danger/5 border border-status-danger/20 rounded-lg px-2.5 py-1.5">
          <AlertTriangle className="h-3 w-3 shrink-0 mt-0.5" />
          <span className="min-w-0 flex-1 break-words">
            {queue.stuck} job{queue.stuck === 1 ? '' : 's'} stuck processing for over 30 minutes
          </span>
        </p>
      )}
      <div className="flex items-center justify-between text-[10px] text-muted-foreground pt-1 border-t">
        <span>Last completed {timeAgo(queue.lastCompletedAt)}</span>
        <span>Sample: {queue.sampleSize}</span>
      </div>
    </div>
  )
}

const JOB_STATUS_OPTIONS: Array<{ value: JobLogStatus; label: string }> = [
  { value: 'pending', label: 'Pending' },
  { value: 'processing', label: 'Running' },
  { value: 'succeeded', label: 'Succeeded' },
  { value: 'failed', label: 'Failed' },
]

const JOB_STATUS_STYLE: Record<JobLogStatus | 'stuck', { icon: typeof CheckCircle2; className: string }> = {
  pending: { icon: Layers, className: 'text-muted-foreground' },
  processing: { icon: Loader2, className: 'text-status-info' },
  succeeded: { icon: CheckCircle2, className: 'text-status-success' },
  failed: { icon: XCircle, className: 'text-status-danger' },
  stuck: { icon: AlertTriangle, className: 'text-status-danger' },
}

/**
 * Click-to-expand debug panel for one job — the actual `error` Payload's
 * Jobs Queue recorded, not just "this queue has N failed." Whatever shape
 * the task itself threw is preserved as-is (arbitrary JSON), so this
 * renders it pretty-printed with a copy button rather than assuming a
 * particular structure beyond trying `.message` for the one-line summary.
 */
function JobRow({ job }: { job: JobLogRow }) {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const { icon: Icon, className } = JOB_STATUS_STYLE[job.stuck ? 'stuck' : job.status]

  const handleCopyError = async (e: React.MouseEvent) => {
    e.stopPropagation()
    if (job.error === undefined) return
    try {
      await navigator.clipboard.writeText(JSON.stringify(job.error, null, 2))
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // Clipboard permission denied — the JSON is still visible to select by hand, nothing to recover.
    }
  }

  return (
    <li className="rounded-lg border bg-card/50 overflow-hidden transition-colors">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-3 px-2.5 py-2 text-left text-xs hover:bg-muted/30 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      >
        <div className="flex items-center gap-2 min-w-0">
          {open ? (
            <ChevronDown className="h-3 w-3 text-muted-foreground shrink-0" />
          ) : (
            <ChevronRight className="h-3 w-3 text-muted-foreground shrink-0" />
          )}
          <Icon className={cn('h-3.5 w-3.5 shrink-0', className, job.status === 'processing' && 'animate-spin')} aria-hidden="true" />
          <div className="min-w-0">
            <p className="font-medium text-secondary-foreground truncate">
              {job.taskSlug || '(no task slug)'}
              <span className="text-muted-foreground font-normal"> · {QUEUE_LABELS[job.queue] ?? job.queue}</span>
            </p>
            <p className="text-[10px] text-muted-foreground truncate">
              {job.errorMessage || (job.stuck ? 'Stuck processing for over 30 minutes' : job.status)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {job.totalTried > 1 && (
            <span className="text-[10px] text-muted-foreground bg-muted rounded-full px-1.5 py-0.5">{job.totalTried}× tried</span>
          )}
          <span className="text-[10px] text-muted-foreground w-14 text-right tabular-nums">{timeAgo(job.updatedAt)}</span>
        </div>
      </button>

      {open && (
        <div className="border-t px-3 py-3 space-y-3 bg-muted/10 text-xs">
          <div className="grid grid-cols-2 gap-x-4 gap-y-2">
            <div>
              <p className="text-[10px] text-muted-foreground mb-0.5">Status</p>
              <p className="text-secondary-foreground capitalize">{job.stuck ? 'Stuck (processing > 30m)' : job.status}</p>
            </div>
            <div>
              <p className="text-[10px] text-muted-foreground mb-0.5">Attempts</p>
              <p className="text-secondary-foreground">{job.totalTried}</p>
            </div>
            <div>
              <p className="text-[10px] text-muted-foreground mb-0.5">Created</p>
              <p className="text-secondary-foreground">{new Date(job.createdAt).toLocaleString()}</p>
            </div>
            <div>
              <p className="text-[10px] text-muted-foreground mb-0.5">{job.completedAt ? 'Completed' : 'Last updated'}</p>
              <p className="text-secondary-foreground">{new Date(job.completedAt ?? job.updatedAt).toLocaleString()}</p>
            </div>
            {job.waitUntil && (
              <div>
                <p className="text-[10px] text-muted-foreground mb-0.5">Scheduled for</p>
                <p className="text-secondary-foreground">{new Date(job.waitUntil).toLocaleString()}</p>
              </div>
            )}
          </div>

          {job.error !== undefined && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">Error</p>
                <button
                  type="button"
                  onClick={handleCopyError}
                  className="inline-flex items-center gap-1 text-[10px] text-muted-foreground hover:text-secondary-foreground transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  {copied ? <Check className="h-3 w-3 text-status-success" /> : <Copy className="h-3 w-3" />} Copy
                </button>
              </div>
              <pre className="text-[10px] text-status-danger bg-card border rounded-md p-2 max-h-40 overflow-auto whitespace-pre-wrap break-words">
                {job.error === null ? '(no error payload recorded)' : JSON.stringify(job.error, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}
    </li>
  )
}

/** Mirrors JobRow's collapsed layout so the loading state reads as "this exact list is loading," not a generic placeholder. */
function JobRowSkeleton() {
  return (
    <li className="flex items-center justify-between gap-3 rounded-lg border bg-card/50 px-2.5 py-2">
      <div className="flex items-center gap-2 min-w-0 flex-1">
        <Skeleton className="h-3 w-3 rounded-sm shrink-0" />
        <Skeleton className="h-3.5 w-3.5 rounded-full shrink-0" />
        <div className="min-w-0 flex-1 space-y-1">
          <Skeleton className="h-3 w-2/5 rounded" />
          <Skeleton className="h-2.5 w-1/3 rounded" />
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <Skeleton className="h-2.5 w-8 rounded" />
      </div>
    </li>
  )
}

/**
 * The "Recent jobs" list behind the Queues grid above it — same
 * filterable-log pattern as the Delivery tab's Email/Notification sections.
 * `useHealthTasks` only ever returns counts; this is the drill-down that
 * makes a failed or stuck job actually debuggable.
 */
function JobLogSection() {
  const [queue, setQueue] = useState<string>('all')
  const [status, setStatus] = useState<JobLogStatus | 'all'>('all')
  const logQuery = useHealthJobLog({
    queue: queue === 'all' ? undefined : queue,
    status: status === 'all' ? undefined : status,
  })
  const isFilterChanging = useFilterChangeSkeleton(`${queue}|${status}`, logQuery.isFetching)
  const showLogSkeleton = logQuery.isLoading || isFilterChanging
  const isUpdating = logQuery.isFetching && !logQuery.isLoading && !isFilterChanging

  return (
    <div className="rounded-xl border bg-card p-4 sm:p-6 shadow-sm space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground mr-1 flex items-center gap-1.5">
          Recent jobs
          {isUpdating && <Loader2 className="h-3 w-3 animate-spin" aria-label="Updating" />}
        </p>
        <Select value={queue} onValueChange={setQueue}>
          <SelectTrigger className="h-7 w-[160px] text-xs">
            <SelectValue placeholder="All queues" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All queues</SelectItem>
            {Object.entries(QUEUE_LABELS).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={status} onValueChange={(v) => setStatus(v as JobLogStatus | 'all')}>
          <SelectTrigger className="h-7 w-[130px] text-xs">
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {JOB_STATUS_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {showLogSkeleton ? (
        <ul className="space-y-1.5">
          {[...Array(4)].map((_, i) => (
            <JobRowSkeleton key={i} />
          ))}
        </ul>
      ) : logQuery.isError ? (
        <p className="text-xs text-muted-foreground py-2">Could not load recent jobs.</p>
      ) : !logQuery.data || logQuery.data.jobs.length === 0 ? (
        <p className="text-xs text-muted-foreground py-2">No jobs match this filter.</p>
      ) : (
        <>
          <ul className={cn('space-y-1.5 max-h-80 overflow-y-auto transition-opacity', isUpdating && 'opacity-50')}>
            {logQuery.data.jobs.map((job) => (
              <JobRow key={job.id} job={job} />
            ))}
          </ul>
          {logQuery.data.truncated && (
            <p className="text-[10px] text-muted-foreground">
              Showing the {logQuery.data.jobs.length} most recently updated of{' '}
              {logQuery.data.totalInRange.toLocaleString()} — older ones are cut off, not missing.
            </p>
          )}
        </>
      )}
    </div>
  )
}

export function TasksTab() {
  const { data, isLoading, isError, refetch } = useHealthTasks()

  if (isError) {
    return (
      <div className="rounded-xl border border-status-danger/20 bg-status-danger/5 p-6 text-center space-y-2">
        <XCircle className="h-6 w-6 text-status-danger mx-auto" />
        <p className="text-sm font-medium text-secondary-foreground">Could not load task queue health.</p>
        <button onClick={() => refetch()} className="text-xs text-primary hover:underline inline-flex items-center gap-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">
          <RotateCcw className="h-3 w-3" /> Try again
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {isLoading || !data ? (
          [...Array(4)].map((_, i) => <KpiTileSkeleton key={i} />)
        ) : (
          <>
            <div className="rounded-xl border bg-card/50 p-4 shadow-sm">
              <div className="flex items-center justify-between mb-1.5">
                <p className="text-xs font-medium text-muted-foreground">Overall</p>
                <div className="p-1.5 rounded-full bg-status-info/10 text-status-info">
                  <ListChecks className="h-3.5 w-3.5" />
                </div>
              </div>
              <HealthStatusBadge state={data.state} size="md" />
            </div>
            <div className="rounded-xl border bg-card/50 p-4 shadow-sm">
              <div className="flex items-center justify-between mb-1.5">
                <p className="text-xs font-medium text-muted-foreground">Running now</p>
                <div className="p-1.5 rounded-full bg-status-info/10 text-status-info">
                  <Clock className="h-3.5 w-3.5" />
                </div>
              </div>
              <h2 className="text-2xl font-bold text-secondary-foreground tabular-nums">{data.totals.processing}</h2>
            </div>
            <div className="rounded-xl border bg-card/50 p-4 shadow-sm">
              <div className="flex items-center justify-between mb-1.5">
                <p className="text-xs font-medium text-muted-foreground">Pending</p>
                <div className="p-1.5 rounded-full bg-muted text-muted-foreground">
                  <Layers className="h-3.5 w-3.5" />
                </div>
              </div>
              <h2 className="text-2xl font-bold text-secondary-foreground tabular-nums">{data.totals.pending}</h2>
            </div>
            <div className="rounded-xl border bg-card/50 p-4 shadow-sm">
              <div className="flex items-center justify-between mb-1.5">
                <p className="text-xs font-medium text-muted-foreground">Failed (sampled)</p>
                <div className={cn('p-1.5 rounded-full', data.totals.failed > 0 ? 'bg-status-danger/10 text-status-danger' : 'bg-status-success/10 text-status-success')}>
                  {data.totals.failed > 0 ? <XCircle className="h-3.5 w-3.5" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
                </div>
              </div>
              <h2 className="text-2xl font-bold text-secondary-foreground tabular-nums">{data.totals.failed}</h2>
            </div>
          </>
        )}
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-secondary-foreground px-1">Queues</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {isLoading || !data
            ? [...Array(4)].map((_, i) => <QueueCardSkeleton key={i} />)
            : data.queues.map((q) => <QueueCard key={q.queue} queue={q} />)}
        </div>
      </div>

      {/* 300 mirrors SAMPLE_LIMIT_PER_QUEUE in payload-backend's getHealthTasks.ts. */}
      <p className="text-[11px] text-muted-foreground px-1">
        Per-queue counts are based on each queue's most recently updated 300 job records at most (see "Sample" on
        each card below — a quiet queue simply has fewer), not full lifetime history: Payload's job collection has
        no retention limit of its own.
      </p>

      <JobLogSection />
    </div>
  )
}
