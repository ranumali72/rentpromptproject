'use client'

import { Fragment, useState } from 'react'
import { AlertTriangle, CheckCircle2, ChevronDown, ChevronRight, Layers, Loader2, XCircle } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { useFilterChangeSkeleton } from '@/app/hooks/use-filter-change-skeleton'
import { useHealthJobLog, type JobLogFilter, type JobLogRow } from '@/app/hooks/use-health-tasks'
import { CopyButton } from './CopyButton'
import { kebabLabel } from './format'
import { Timestamp } from './Timestamp'
import { useHealthUrlState } from './useHealthUrlState'
import { taskDisplayName } from './ScheduledTasksTable'

// No "Succeeded": Payload deletes a job when it succeeds, so that filter can never return rows.
const JOB_STATUS_OPTIONS: Array<{ value: JobLogFilter; label: string }> = [
  { value: 'pending', label: 'Pending' },
  { value: 'processing', label: 'Running' },
  { value: 'stuck', label: 'Stuck (> 30 min)' },
  { value: 'failed', label: 'Failed' },
]

const DEFAULT_STATUS: JobLogFilter = 'failed'

function statusChip(job: JobLogRow) {
  if (job.stuck) return { label: 'Stuck', icon: AlertTriangle, cls: 'border-status-danger/20 bg-status-danger/10 text-status-danger' }
  switch (job.status) {
    case 'failed':
      return { label: 'Failed', icon: XCircle, cls: 'border-status-danger/20 bg-status-danger/10 text-status-danger' }
    case 'processing':
      return { label: 'Running', icon: Loader2, cls: 'border-border bg-muted text-muted-foreground' }
    case 'succeeded':
      return { label: 'Succeeded', icon: CheckCircle2, cls: 'border-status-success/20 bg-status-success/10 text-status-success' }
    default:
      return { label: 'Pending', icon: Layers, cls: 'border-border bg-muted text-muted-foreground' }
  }
}

function attemptErrorMessage(error: unknown): string {
  if (error == null) return '(no error payload recorded)'
  if (typeof error === 'string') return error
  if (typeof error === 'object' && typeof (error as { message?: unknown }).message === 'string') {
    return (error as { message: string }).message
  }
  return 'Failed (no message recorded)'
}

function durationBetween(fromIso: string, toIso: string): string {
  const ms = Math.max(0, Date.parse(toIso) - Date.parse(fromIso))
  if (Number.isNaN(ms)) return '—'
  const minutes = Math.floor(ms / 60_000)
  if (minutes < 1) return `${Math.round(ms / 1000)}s`
  if (minutes < 60) return `${minutes}m`
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`
}

function JobRowItem({ job, labels }: { job: JobLogRow; labels?: Record<string, string> }) {
  const [open, setOpen] = useState(false)
  const chip = statusChip(job)
  const Icon = chip.icon
  const panelId = `job-detail-${job.id}`
  const summary = job.errorMessage || (job.stuck ? 'Stuck processing for over 30 minutes' : '—')

  return (
    <Fragment>
      <tr className="align-top transition-colors hover:bg-muted/20">
        <td className="px-3 py-2">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls={panelId}
            className="flex items-center gap-1.5 rounded text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {open ? (
              <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
            )}
            <span className="font-mono text-[11px] text-foreground" title={job.id}>
              {job.id.length > 10 ? `…${job.id.slice(-8)}` : job.id}
            </span>
          </button>
        </td>
        <td className="px-3 py-2">
          <span className="block text-foreground">{taskDisplayName(job.taskSlug, labels)}</span>
          {job.taskSlug && <span className="block break-all font-mono text-[10px] text-muted-foreground">{job.taskSlug}</span>}
        </td>
        <td className="whitespace-nowrap px-3 py-2 text-foreground">{kebabLabel(job.queue)}</td>
        <td className="px-3 py-2">
          <span className={cn('inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-medium', chip.cls)}>
            <Icon className={cn('h-3 w-3', job.status === 'processing' && !job.stuck && 'animate-spin')} aria-hidden="true" />
            {chip.label}
          </span>
        </td>
        <td className="px-3 py-2 text-right tabular-nums">{job.totalTried}</td>
        <td className="whitespace-nowrap px-3 py-2"><Timestamp value={job.createdAt} /></td>
        <td className="whitespace-nowrap px-3 py-2"><Timestamp value={job.updatedAt} /></td>
        <td className="whitespace-nowrap px-3 py-2"><Timestamp value={job.completedAt} fallback="Not completed" /></td>
        <td className="max-w-[320px] px-3 py-2">
          <span className={cn('line-clamp-2 break-words', job.errorMessage || job.stuck ? 'text-status-danger' : 'text-muted-foreground')}>{summary}</span>
        </td>
      </tr>
      {open && (
        <tr id={panelId} className="bg-muted/10">
          <td colSpan={9} className="space-y-3 px-4 py-3 text-xs">
            {job.waitUntil && (
              <p className="text-muted-foreground">
                Scheduled for <Timestamp value={job.waitUntil} variant="inline" className="text-foreground" />
              </p>
            )}
            {job.stuck && (
              <p className="rounded border border-status-danger/30 bg-status-danger/5 px-3 py-2 text-[11px] text-muted-foreground">
                <span className="font-medium text-status-danger">
                  Processing for {durationBetween(job.updatedAt, new Date().toISOString())} with no result.
                </span>{' '}
                Payload records no progress inside one attempt. Most likely the worker crashed or restarted without marking it failed, or it is waiting on a
                dependency that never times out.
              </p>
            )}
            {job.error !== undefined && (
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">Error</p>
                  <CopyButton text={job.error === null ? undefined : JSON.stringify(job.error, null, 2)} ariaLabel="Copy job error" />
                </div>
                <pre className="max-h-40 overflow-auto whitespace-pre-wrap break-words rounded border bg-card p-2 text-[11px] text-status-danger">
                  {job.error === null ? '(no error payload recorded)' : JSON.stringify(job.error, null, 2)}
                </pre>
              </div>
            )}
            {job.input !== undefined && job.input !== null && (
              <div>
                <p className="mb-1 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">Input</p>
                <pre className="max-h-32 overflow-auto whitespace-pre-wrap break-words rounded border bg-card p-2 text-[11px] text-foreground">
                  {JSON.stringify(job.input, null, 2)}
                </pre>
              </div>
            )}
            {(job.attempts?.length ?? 0) > 0 ? (
              <div>
                <p className="mb-1 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">Attempts ({job.attempts.length})</p>
                <ul className="space-y-1">
                  {job.attempts.map((a, i) => (
                    <li
                      key={i}
                      className={cn(
                        'rounded border px-2 py-1.5',
                        a.state === 'failed' ? 'border-status-danger/20 bg-status-danger/5' : 'border-status-success/20 bg-status-success/5',
                      )}
                    >
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        {a.state === 'failed' ? (
                          <XCircle className="h-3 w-3 shrink-0 text-status-danger" aria-hidden="true" />
                        ) : (
                          <CheckCircle2 className="h-3 w-3 shrink-0 text-status-success" aria-hidden="true" />
                        )}
                        <span className="font-medium">{a.state === 'failed' ? 'Failed' : 'Succeeded'}</span>
                        <Timestamp value={a.executedAt} variant="inline" />
                        <span className="text-muted-foreground">· ran {durationBetween(a.executedAt, a.completedAt)}</span>
                      </div>
                      {a.state === 'failed' && <p className="mt-0.5 break-words text-status-danger">{attemptErrorMessage(a.error)}</p>}
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="text-muted-foreground">No earlier attempts recorded.</p>
            )}
          </td>
        </tr>
      )}
    </Fragment>
  )
}

function LogSkeleton() {
  return (
    <div className="space-y-2" aria-hidden="true">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="flex items-center gap-3 py-2">
          <Skeleton className="h-3.5 w-20" />
          <Skeleton className="h-3.5 w-1/4" />
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-3.5 flex-1" />
        </div>
      ))}
    </div>
  )
}

const EMPTY_TEXT: Record<JobLogFilter, string> = {
  failed: 'No failed jobs retained. Failed jobs are cleaned up automatically after 30 days, so an empty list means nothing has failed recently.',
  stuck: 'No jobs stuck. Nothing has been processing for more than 30 minutes.',
  processing: 'Nothing is running right now.',
  pending: 'No jobs are waiting in the queue.',
  succeeded: 'No jobs match this filter.',
}

export function TaskJobLog({
  queues,
  taskLabels,
  sectionRef,
}: {
  queues: string[]
  taskLabels?: Record<string, string>
  sectionRef: React.RefObject<HTMLDivElement | null>
}) {
  const url = useHealthUrlState()
  const queue = url.get('t_q') ?? 'all'
  const statusRaw = url.get('t_s')
  const status: JobLogFilter = JOB_STATUS_OPTIONS.some((o) => o.value === statusRaw) ? (statusRaw as JobLogFilter) : DEFAULT_STATUS
  const setQueue = (v: string) => url.set({ t_q: v === 'all' ? null : v })
  const setStatus = (v: JobLogFilter) => url.set({ t_s: v === DEFAULT_STATUS ? null : v })
  const queueOptions = Array.from(new Set([...queues, ...(queue !== 'all' ? [queue] : [])]))
  const logQuery = useHealthJobLog({ queue: queue === 'all' ? undefined : queue, status })
  const isFilterChanging = useFilterChangeSkeleton(`${queue}|${status}`, logQuery.isFetching)
  const showSkeleton = logQuery.isPending || isFilterChanging
  const isUpdating = logQuery.isFetching && !logQuery.isPending && !isFilterChanging
  const th = 'px-3 py-2 text-left text-[10px] font-medium uppercase tracking-wide text-muted-foreground whitespace-nowrap'

  return (
    <section ref={sectionRef} className="scroll-mt-6 space-y-3 rounded border bg-card p-4 sm:p-6" aria-labelledby="job-log-heading">
      <div className="flex flex-wrap items-center gap-2">
        <h3 id="job-log-heading" className="mr-1 flex items-center gap-1.5 text-sm font-semibold text-foreground">
          Failed and in-flight jobs
          {isUpdating && <Loader2 className="h-3 w-3 animate-spin" aria-label="Updating" />}
        </h3>
        <Select value={queue} onValueChange={setQueue}>
          <SelectTrigger className="h-8 w-[190px] text-xs" aria-label="Queue">
            <SelectValue placeholder="All queues" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All queues</SelectItem>
            {queueOptions.map((q) => (
              <SelectItem key={q} value={q}>
                {kebabLabel(q)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={status} onValueChange={(v) => setStatus(v as JobLogFilter)}>
          <SelectTrigger className="h-8 w-[150px] text-xs" aria-label="Job status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {JOB_STATUS_OPTIONS.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {showSkeleton ? (
        <LogSkeleton />
      ) : logQuery.isError ? (
        <p className="py-2 text-xs text-muted-foreground">
          Could not load jobs.{' '}
          <button type="button" onClick={() => logQuery.refetch()} className="text-primary hover:underline">
            Try again
          </button>
        </p>
      ) : !logQuery.data || logQuery.data.jobs.length === 0 ? (
        <p className="py-2 text-xs text-muted-foreground">{EMPTY_TEXT[status]}</p>
      ) : (
        <>
          <div className={cn('max-h-[28rem] overflow-auto transition-opacity', isUpdating && 'opacity-50')}>
            <table className="w-full min-w-[1000px] text-xs">
              <caption className="sr-only">Jobs matching the selected queue and status</caption>
              <thead className="sticky top-0 border-b bg-card">
                <tr>
                  <th scope="col" className={th}>Job</th>
                  <th scope="col" className={th}>Task</th>
                  <th scope="col" className={th}>Queue</th>
                  <th scope="col" className={th}>Status</th>
                  <th scope="col" className={cn(th, 'text-right')}>Attempts</th>
                  <th scope="col" className={th}>Created</th>
                  <th scope="col" className={th}>Last updated</th>
                  <th scope="col" className={th}>Completed</th>
                  <th scope="col" className={th}>Error</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {logQuery.data.jobs.map((job) => (
                  <JobRowItem key={job.id} job={job} labels={taskLabels} />
                ))}
              </tbody>
            </table>
          </div>
          {logQuery.data.truncated && (
            <p className="text-[11px] text-muted-foreground">
              Showing the {logQuery.data.jobs.length} most recently updated of {logQuery.data.totalInRange.toLocaleString()} matching jobs. Older ones are
              cut off, not missing.
            </p>
          )}
        </>
      )}
    </section>
  )
}
