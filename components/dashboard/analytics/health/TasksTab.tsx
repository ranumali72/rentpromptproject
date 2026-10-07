'use client'

import { useRef, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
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
import { KpiTile, KpiTileSkeleton } from './KpiTile'
import { timeAgo } from './timeAgo'
import { useFilterChangeSkeleton } from '@/app/hooks/use-filter-change-skeleton'
import {
  useHealthTasks,
  useHealthJobLog,
  type TaskQueueRow,
  type JobLogRow,
  type JobLogFilter,
  type TaskFreshness,
} from '@/app/hooks/use-health-tasks'
import { CopyButton } from './CopyButton'
import { formatMs, formatLocalDateTime } from './format'
import { useHealthUrlState } from './useHealthUrlState'

const QUEUE_LABELS: Record<string, string> = {
  'health-rollup': 'Health rollup',
  'model-discovery': 'Model discovery',
  'model-discovery-cleanup': 'Model discovery cleanup',
  'bounty-maintenance': 'Bounty maintenance',
  default: 'Default',
}

/** Mirrors QueueCard's layout — title/badge row, the 4-column pending/running/done/failed grid, and the footer line — so the loading state reads as these exact cards loading. */
function QueueCardSkeleton() {
  return (
    <div className="rounded border bg-card/50 p-4 space-y-3">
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

function QueueCard({ queue, selected, onSelect }: { queue: TaskQueueRow; selected: boolean; onSelect: () => void }) {
  const state: 'healthy' | 'degraded' | 'unhealthy' =
    // recentFailed (last 24h) matches the backend verdict — failed jobs are never deleted, so
    // `failed` alone would badge a queue degraded forever. Falls back for an older backend.
    queue.stuck > 0 ? 'unhealthy' : (queue.recentFailed ?? queue.failed) > 0 ? 'degraded' : 'healthy'

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      title="Show this queue's jobs in the log below"
      className={cn(
        'w-full text-left rounded border bg-card/50 p-4 space-y-3 transition-colors hover:bg-muted/30',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        state === 'unhealthy' && 'border-status-danger/30 bg-status-danger/5',
        state === 'degraded' && 'border-status-warning/30 bg-status-warning/5',
        selected && 'ring-2 ring-primary/60',
      )}
    >
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-medium text-foreground">{QUEUE_LABELS[queue.queue] ?? queue.queue}</h4>
        <HealthStatusBadge state={state} size="sm" />
      </div>
      <div className="grid grid-cols-4 gap-2 text-center">
        <div>
          <p className="text-lg font-bold tabular-nums text-foreground">{queue.pending}</p>
          <p className="text-[10px] text-muted-foreground">pending</p>
        </div>
        <div>
          <p className="text-lg font-bold tabular-nums text-muted-foreground">{queue.processing}</p>
          <p className="text-[10px] text-muted-foreground">running</p>
        </div>
        <div>
          <p className="text-lg font-bold tabular-nums text-status-success">{queue.succeeded}</p>
          <p className="text-[10px] text-muted-foreground">done</p>
        </div>
        <div>
          <p className={cn('text-lg font-bold tabular-nums', queue.failed > 0 ? 'text-status-danger' : 'text-foreground')}>
            {queue.failed}
          </p>
          <p className="text-[10px] text-muted-foreground">failed</p>
        </div>
      </div>
      {queue.stuck > 0 && (
        <p className="flex items-start gap-1.5 text-[11px] text-status-danger bg-status-danger/5 border border-status-danger/20 rounded px-2.5 py-1.5">
          <AlertTriangle className="h-3 w-3 shrink-0 mt-0.5" />
          <span className="min-w-0 flex-1 break-words">
            {queue.stuck} job{queue.stuck === 1 ? '' : 's'} stuck processing for over 30 minutes
          </span>
        </p>
      )}
      <div className="flex items-center justify-between text-[10px] text-muted-foreground pt-1 border-t">
        <span>Last completed {timeAgo(queue.lastCompletedAt)}</span>
        <span>{selected ? 'Filtering log below' : `Sample: ${queue.sampleSize}`}</span>
      </div>
    </button>
  )
}

const JOB_STATUS_OPTIONS: Array<{ value: JobLogFilter; label: string }> = [
  { value: 'pending', label: 'Pending' },
  { value: 'processing', label: 'Running' },
  { value: 'stuck', label: 'Stuck (> 30 min)' },
  { value: 'succeeded', label: 'Succeeded' },
  { value: 'failed', label: 'Failed' },
]

const JOB_STATUS_STYLE: Record<JobLogFilter, { icon: typeof CheckCircle2; className: string }> = {
  pending: { icon: Layers, className: 'text-muted-foreground' },
  processing: { icon: Loader2, className: 'text-muted-foreground' },
  succeeded: { icon: CheckCircle2, className: 'text-status-success' },
  failed: { icon: XCircle, className: 'text-status-danger' },
  stuck: { icon: AlertTriangle, className: 'text-status-danger' },
}

/** Best-effort one-line summary of an arbitrary error payload — never assumes a shape beyond trying `.message`. */
function attemptErrorMessage(error: unknown): string {
  if (error == null) return '(no error payload recorded)'
  if (typeof error === 'string') return error
  if (typeof error === 'object' && typeof (error as { message?: unknown }).message === 'string') {
    return (error as { message: string }).message
  }
  return 'Failed (no message recorded)'
}

/** Wall-clock duration between two ISO timestamps, compact form (e.g. "45m", "2h 10m"). */
function durationBetween(fromIso: string, toIso: string): string {
  const ms = Math.max(0, Date.parse(toIso) - Date.parse(fromIso))
  const minutes = Math.floor(ms / 60_000)
  if (minutes < 60) return `${minutes}m`
  const hours = Math.floor(minutes / 60)
  return `${hours}h ${minutes % 60}m`
}

/**
 * Click-to-expand debug panel for one job — the actual `error` Payload's
 * Jobs Queue recorded, not just "this queue has N failed." Whatever shape
 * the task itself threw is preserved as-is (arbitrary JSON), so this
 * renders it pretty-printed with a copy button rather than assuming a
 * particular structure beyond trying `.message` for the one-line summary.
 *
 * Also carries `input` (what the job was invoked with) and `attempts` (every
 * PAST try's outcome) — the actual answer to "why is this stuck / why does
 * it keep failing," not just the current state.
 */
function JobRow({ job }: { job: JobLogRow }) {
  const [open, setOpen] = useState(false)
  const { icon: Icon, className } = JOB_STATUS_STYLE[job.stuck ? 'stuck' : job.status]

  return (
    <li className="overflow-hidden transition-colors">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-3 py-2 text-left text-xs rounded hover:bg-muted/30 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      >
        <div className="flex items-center gap-2 min-w-0">
          {open ? (
            <ChevronDown className="h-3 w-3 text-muted-foreground shrink-0" />
          ) : (
            <ChevronRight className="h-3 w-3 text-muted-foreground shrink-0" />
          )}
          <Icon className={cn('h-3.5 w-3.5 shrink-0', className, job.status === 'processing' && 'animate-spin')} aria-hidden="true" />
          <div className="min-w-0">
            <p className="font-medium text-foreground truncate">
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
        <div className="rounded px-3 py-3 mb-1 space-y-3 bg-muted/10 text-xs">
          <div className="grid grid-cols-2 gap-x-4 gap-y-2">
            <div>
              <p className="text-[10px] text-muted-foreground mb-0.5">Status</p>
              <p className="text-foreground capitalize">{job.stuck ? 'Stuck (processing > 30m)' : job.status}</p>
            </div>
            <div>
              <p className="text-[10px] text-muted-foreground mb-0.5">Attempts</p>
              <p className="text-foreground">{job.totalTried}</p>
            </div>
            <div>
              <p className="text-[10px] text-muted-foreground mb-0.5">Created</p>
              <p className="text-foreground">{new Date(job.createdAt).toLocaleString()}</p>
            </div>
            <div>
              <p className="text-[10px] text-muted-foreground mb-0.5">{job.completedAt ? 'Completed' : 'Last updated'}</p>
              <p className="text-foreground">{new Date(job.completedAt ?? job.updatedAt).toLocaleString()}</p>
            </div>
            {job.waitUntil && (
              <div>
                <p className="text-[10px] text-muted-foreground mb-0.5">Scheduled for</p>
                <p className="text-foreground">{new Date(job.waitUntil).toLocaleString()}</p>
              </div>
            )}
          </div>

          {job.stuck && (
            <div className="rounded border border-status-danger/30 bg-status-danger/5 px-3 py-2.5 text-[11px] text-foreground space-y-1">
              <p className="font-medium text-status-danger flex items-center gap-1.5">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                Running for {durationBetween(job.updatedAt, new Date().toISOString())} with no result
              </p>
              <p className="text-muted-foreground">
                Payload's Jobs Queue doesn't record progress within a single attempt — there's nothing more specific
                than "still processing" available. Most likely: the worker process handling it crashed or restarted
                without marking it failed, or it's waiting on a call to a dependency that never times out.
                {(job.attempts?.length ?? 0) > 0
                  ? ' Check whether the attempt history below shows the same failure repeating — that points at a real bug in the task, not a one-off crash.'
                  : ' This is its first attempt — no prior tries to compare against yet.'}
              </p>
            </div>
          )}

          {job.input !== undefined && job.input !== null && (
            <div>
              <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground mb-1">
                Input
              </p>
              <pre className="text-[10px] text-foreground bg-card border rounded p-2 max-h-32 overflow-auto whitespace-pre-wrap break-words">
                {JSON.stringify(job.input, null, 2)}
              </pre>
            </div>
          )}

          {job.error !== undefined && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">Error</p>
                <CopyButton text={job.error === null ? undefined : JSON.stringify(job.error, null, 2)} ariaLabel="Copy job error" />
              </div>
              <pre className="text-[10px] text-status-danger bg-card border rounded p-2 max-h-40 overflow-auto whitespace-pre-wrap break-words">
                {job.error === null ? '(no error payload recorded)' : JSON.stringify(job.error, null, 2)}
              </pre>
            </div>
          )}

          {(job.attempts?.length ?? 0) > 0 && (
            <div>
              <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground mb-1">
                Attempt history ({job.attempts.length})
              </p>
              <ul className="space-y-1">
                {job.attempts.map((attempt, i) => (
                  <li
                    key={i}
                    className={cn(
                      'rounded border px-2 py-1.5',
                      attempt.state === 'failed' ? 'border-status-danger/20 bg-status-danger/5' : 'border-status-success/20 bg-status-success/5',
                    )}
                  >
                    <div className="flex items-center gap-1.5">
                      {attempt.state === 'failed' ? (
                        <XCircle className="h-3 w-3 text-status-danger shrink-0" />
                      ) : (
                        <CheckCircle2 className="h-3 w-3 text-status-success shrink-0" />
                      )}
                      <span className="text-foreground tabular-nums">
                        {new Date(attempt.executedAt).toLocaleString()}
                      </span>
                      <span className="text-muted-foreground">
                        · ran {durationBetween(attempt.executedAt, attempt.completedAt)}
                      </span>
                    </div>
                    {attempt.state === 'failed' && (
                      <p className="text-status-danger mt-0.5 break-words">{attemptErrorMessage(attempt.error)}</p>
                    )}
                  </li>
                ))}
              </ul>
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
    <li className="flex items-center justify-between gap-3 py-2">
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
function JobLogSection({ queues, sectionRef }: { queues: string[]; sectionRef: React.RefObject<HTMLDivElement | null> }) {
  const url = useHealthUrlState()
  const queue = url.get('t_q') ?? 'all'
  const statusRaw = url.get('t_s')
  const status: JobLogFilter | 'all' = JOB_STATUS_OPTIONS.some((o) => o.value === statusRaw) ? (statusRaw as JobLogFilter) : 'all'
  const setQueue = (v: string) => url.set({ t_q: v === 'all' ? null : v })
  const setStatus = (v: JobLogFilter | 'all') => url.set({ t_s: v === 'all' ? null : v })
  // Queues come from the live jobs config (GET /api/health-tasks), not a hardcoded list that drifts.
  const queueOptions = Array.from(new Set([...queues, ...(queue !== 'all' ? [queue] : [])]))
  const logQuery = useHealthJobLog({
    queue: queue === 'all' ? undefined : queue,
    status: status === 'all' ? undefined : status,
  })
  const isFilterChanging = useFilterChangeSkeleton(`${queue}|${status}`, logQuery.isFetching)
  const showLogSkeleton = logQuery.isPending || isFilterChanging
  const isUpdating = logQuery.isFetching && !logQuery.isPending && !isFilterChanging

  return (
    <div ref={sectionRef} className="rounded border bg-card p-4 sm:p-6 space-y-3 scroll-mt-6">
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground mr-1 flex items-center gap-1.5">
          Recent jobs
          {isUpdating && <Loader2 className="h-3 w-3 animate-spin" aria-label="Updating" />}
        </p>
        <Select value={queue} onValueChange={setQueue}>
          <SelectTrigger className="h-8 w-[170px] text-xs" aria-label="Queue">
            <SelectValue placeholder="All queues" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All queues</SelectItem>
            {queueOptions.map((value) => (
              <SelectItem key={value} value={value}>
                {QUEUE_LABELS[value] ?? value}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={status} onValueChange={(v) => setStatus(v as JobLogFilter | 'all')}>
          <SelectTrigger className="h-8 w-[150px] text-xs" aria-label="Job status">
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
        <ul className="divide-y">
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
          <ul className={cn('divide-y max-h-80 overflow-y-auto transition-opacity', isUpdating && 'opacity-50')}>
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
  const { data, isPending: isLoading, isError, refetch } = useHealthTasks()
  const url = useHealthUrlState()
  const selectedQueue = url.get('t_q')
  const logRef = useRef<HTMLDivElement>(null)
  const selectQueue = (queue: string) => {
    url.set({ t_q: selectedQueue === queue ? null : queue })
    requestAnimationFrame(() => logRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }

  if (isError) {
    return (
      <div className="rounded border border-status-danger/20 bg-status-danger/5 p-6 text-center space-y-2">
        <XCircle className="h-6 w-6 text-status-danger mx-auto" />
        <p className="text-sm font-medium text-foreground">Could not load task queue health.</p>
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
            <KpiTile
              label="Overall"
              icon={ListChecks}
              color="bg-muted text-muted-foreground"
              content={<HealthStatusBadge state={data.state} size="md" />}
              info="Unhealthy means a job is stuck processing for over 30 minutes — a real problem, since a wedged job silently stops doing its work with no error anywhere to notice. Degraded just means some recent attempts failed while the queue keeps moving."
            />
            <KpiTile
              label="Running now"
              value={data.totals.processing}
              icon={Clock}
              color="bg-muted text-muted-foreground"
              info="Jobs actively processing right now, summed across every queue's sampled records."
            />
            <KpiTile
              label="Pending"
              value={data.totals.pending}
              icon={Layers}
              color="bg-muted text-muted-foreground"
              info="Jobs queued and waiting to run. A high number alone isn't necessarily a problem — check whether it's actually moving (Running now) or stuck."
            />
            <KpiTile
              label="Failed (sampled)"
              value={data.totals.failed}
              icon={data.totals.failed > 0 ? XCircle : CheckCircle2}
              color={data.totals.failed > 0 ? 'bg-status-danger/10 text-status-danger' : 'bg-status-success/10 text-status-success'}
              info="Failed jobs within each queue's most recently updated 300 records (see the note below) — a sample of recent activity, not full lifetime history. Expand a row in the log below to see the actual error."
            />
          </>
        )}
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-foreground px-1">Queues</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {isLoading || !data
            ? [...Array(4)].map((_, i) => <QueueCardSkeleton key={i} />)
            : data.queues.map((q) => (
                <QueueCard key={q.queue} queue={q} selected={selectedQueue === q.queue} onSelect={() => selectQueue(q.queue)} />
              ))}
        </div>
      </div>

      {/* 300 mirrors SAMPLE_LIMIT_PER_QUEUE in payload-backend's getHealthTasks.ts. */}
      <p className="text-[11px] text-muted-foreground px-1">
        Per-queue counts are based on each queue's most recently updated 300 job records at most (see "Sample" on
        each card below — a quiet queue simply has fewer), not full lifetime history: Payload's job collection has
        no retention limit of its own.
      </p>

      {data?.tasks && data.tasks.length > 0 && <TaskFreshnessList tasks={data.tasks} />}

      <JobLogSection queues={data?.queues.map((q) => q.queue) ?? Object.keys(QUEUE_LABELS)} sectionRef={logRef} />
    </div>
  )
}

function cronLabel(t: TaskFreshness): string {
  const m = t.expectedIntervalMinutes
  if (m === null) return t.cron
  if (m < 60) return `every ${m} min`
  if (m % 1440 === 0) return m === 1440 ? 'daily' : `every ${m / 1440} days`
  if (m % 60 === 0) return m === 60 ? 'hourly' : `every ${m / 60} h`
  return `every ${m} min`
}

/**
 * Per scheduled task: when it last succeeded, whether that's overdue (older
 * than 2× its interval + 10 min), and the last failure. Succeeded jobs are
 * deleted from payload-jobs, so this is the only place "is it still running
 * at all?" is answerable.
 */
function TaskFreshnessList({ tasks }: { tasks: TaskFreshness[] }) {
  const sorted = [...tasks].sort(
    (a, b) => Number(b.overdue === true) - Number(a.overdue === true) || a.task.localeCompare(b.task),
  )
  return (
    <div className="rounded border bg-card p-4 sm:p-6 space-y-3">
      <h3 className="text-sm font-semibold text-foreground">Scheduled tasks</h3>
      <ul className="divide-y">
        {sorted.map((t) => {
          const failedLast = Boolean(
            t.lastFailureAt && (!t.lastSuccessAt || Date.parse(t.lastFailureAt) > Date.parse(t.lastSuccessAt)),
          )
          return (
            <li key={`${t.queue}:${t.task}`} className="py-2.5 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground flex flex-wrap items-center gap-2">
                  <span className="break-all">{t.task}</span>
                  {t.overdue === true && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-status-danger/10 px-2 py-0.5 text-xs font-medium text-status-danger">
                      <AlertTriangle className="h-3 w-3" aria-hidden="true" /> Overdue
                    </span>
                  )}
                  {t.overdue === null && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                      No runs recorded yet
                    </span>
                  )}
                  {failedLast && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-status-warning/10 px-2 py-0.5 text-xs text-status-warning">
                      <XCircle className="h-3 w-3" aria-hidden="true" /> Last run failed
                    </span>
                  )}
                </p>
                <p className="text-xs text-muted-foreground">
                  {QUEUE_LABELS[t.queue] ?? t.queue} · {cronLabel(t)}
                  {t.lastDurationMs !== undefined ? ` · last took ${formatMs(t.lastDurationMs)}` : ''}
                </p>
                {failedLast && t.lastError && <p className="text-xs text-status-danger break-words">{t.lastError}</p>}
              </div>
              <div className="text-xs text-muted-foreground sm:text-right shrink-0">
                <p className={cn(t.overdue === true && 'text-status-danger font-medium')}>
                  Last success {t.lastSuccessAt ? timeAgo(t.lastSuccessAt) : 'never recorded'}
                </p>
                {t.lastSuccessAt && <p>{formatLocalDateTime(t.lastSuccessAt)}</p>}
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
