'use client'

import { useRef } from 'react'
import { AlertTriangle, CheckCircle2, Clock, ListChecks, Percent, RotateCcw, Timer, XCircle } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { HealthStatusBadge } from './HealthStatusBadge'
import { KpiTile, KpiTileSkeleton } from './KpiTile'
import { useHealthTasks, type HealthTasksResponse, type TaskQueueRow } from '@/app/hooks/use-health-tasks'
import { formatPct, formatExactDateTime, kebabLabel, viewerTimezoneLabel } from './format'
import { useHealthUrlState } from './useHealthUrlState'
import { ScheduledTasksTable } from './ScheduledTasksTable'
import { TaskJobLog } from './TaskJobLog'
import { timeAgo } from './timeAgo'

function QueueCardSkeleton() {
  return (
    <div className="space-y-3 rounded border bg-card/50 p-4">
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
    </div>
  )
}

function QueueCard({ queue, selected, onSelect }: { queue: TaskQueueRow; selected: boolean; onSelect: () => void }) {
  // recentFailed (24h) matches the backend verdict; retained failed jobs alone would badge a queue degraded for 30 days.
  const state: 'healthy' | 'degraded' | 'unhealthy' =
    queue.stuck > 0 ? 'unhealthy' : (queue.recentFailed ?? queue.failed) > 0 ? 'degraded' : 'healthy'
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      title="Show this queue's jobs in the log below"
      className={cn(
        'w-full space-y-3 rounded border bg-card/50 p-4 text-left transition-colors hover:bg-muted/30',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        state === 'unhealthy' && 'border-status-danger/30 bg-status-danger/5',
        state === 'degraded' && 'border-status-warning/30 bg-status-warning/5',
        selected && 'ring-2 ring-primary/60',
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-sm font-medium text-foreground">{kebabLabel(queue.queue)}</h4>
        <HealthStatusBadge state={state} size="sm" />
      </div>
      <div className="grid grid-cols-4 gap-2 text-center">
        <div>
          <p className="text-lg font-bold tabular-nums text-foreground">{queue.pending}</p>
          <p className="text-[10px] text-muted-foreground">pending</p>
        </div>
        <div>
          <p className="text-lg font-bold tabular-nums text-foreground">{queue.processing}</p>
          <p className="text-[10px] text-muted-foreground">running</p>
        </div>
        <div>
          <p className={cn('text-lg font-bold tabular-nums', queue.stuck > 0 ? 'text-status-danger' : 'text-foreground')}>{queue.stuck}</p>
          <p className="text-[10px] text-muted-foreground">stuck</p>
        </div>
        <div>
          <p className={cn('text-lg font-bold tabular-nums', queue.failed > 0 ? 'text-status-danger' : 'text-foreground')}>{queue.failed}</p>
          <p className="text-[10px] text-muted-foreground">failed</p>
        </div>
      </div>
      <p className="flex items-center justify-between border-t pt-1 text-[10px] text-muted-foreground">
        <span>
          {queue.recentFailed !== undefined ? `${queue.recentFailed} failed in last 24h` : 'Failed jobs kept for 30 days'}
        </span>
        {selected && <span>Filtering log below</span>}
      </p>
    </button>
  )
}

function sumRuns(data: HealthTasksResponse) {
  const list = data.runs?.available ? data.runs.last24h : null
  if (!list) return null
  const runs = list.reduce((s, r) => s + r.runs, 0)
  const ok = list.reduce((s, r) => s + r.ok, 0)
  const failed = list.reduce((s, r) => s + r.failed, 0)
  const failingTasks = list.filter((r) => r.failed > 0).length
  return { runs, rate: ok + failed > 0 ? ok / (ok + failed) : null, failingTasks, taskCount: list.length }
}

export function TasksTab() {
  const { data, isPending: isLoading, isError, refetch, dataUpdatedAt } = useHealthTasks()
  const url = useHealthUrlState()
  const selectedQueue = url.get('t_q')
  const logRef = useRef<HTMLDivElement>(null)
  const selectQueue = (queue: string) => {
    url.set({ t_q: selectedQueue === queue ? null : queue })
    requestAnimationFrame(() => logRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }

  if (isError) {
    return (
      <div className="space-y-2 rounded border border-status-danger/20 bg-status-danger/5 p-6 text-center">
        <XCircle className="mx-auto h-6 w-6 text-status-danger" aria-hidden="true" />
        <p className="text-sm font-medium text-foreground">Could not load task health.</p>
        <button
          type="button"
          onClick={() => refetch()}
          className="inline-flex items-center gap-1 rounded text-xs text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <RotateCcw className="h-3 w-3" aria-hidden="true" /> Try again
        </button>
      </div>
    )
  }

  const loading = isLoading || !data
  const tasks = data?.tasks ?? []
  const totals = data ? sumRuns(data) : null
  const overdueCount = tasks.filter((t) => t.overdue === true).length
  const historyOk = Boolean(data?.runs?.available)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-2">
        {loading ? (
          <>
            <Skeleton className="h-6 w-24 rounded-full" />
            <Skeleton className="h-3 w-64" />
          </>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-3">
              <h3 className="text-sm font-semibold text-foreground">Background jobs</h3>
              <HealthStatusBadge state={data.state} size="md" />
            </div>
            {data.reasons.length > 0 && (
              <ul className="space-y-0.5 text-xs text-foreground">
                {data.reasons.map((r, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0 text-status-warning" aria-hidden="true" />
                    <span className="min-w-0 break-words">{r}</span>
                  </li>
                ))}
              </ul>
            )}
            <p className="text-xs text-muted-foreground">
              Checked {formatExactDateTime(data.checkedAt)} {viewerTimezoneLabel(new Date(data.checkedAt))} ({timeAgo(data.checkedAt)})
              {dataUpdatedAt
                ? ` · page refreshed ${new Date(dataUpdatedAt).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}`
                : ''}
              {historyOk && data.runs ? ` · run history keeps ${data.runs.retentionDays} days` : ''}
            </p>
          </>
        )}
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {loading ? (
          [...Array(5)].map((_, i) => <KpiTileSkeleton key={i} />)
        ) : (
          <>
            <KpiTile
              label="Tasks tracked"
              value={tasks.length}
              icon={ListChecks}
              color="bg-muted text-muted-foreground"
              info="Scheduled tasks the backend expects to run on a cron."
            />
            <KpiTile
              label="Runs (24h)"
              value={totals ? totals.runs.toLocaleString() : '—'}
              icon={Timer}
              color="bg-muted text-muted-foreground"
              info={totals ? 'Total recorded runs across all scheduled tasks in the last 24 hours.' : 'Run history unavailable.'}
            />
            <KpiTile
              label="Tasks with failures (24h)"
              value={totals ? totals.failingTasks : '—'}
              icon={Percent}
              color={
                !totals
                  ? 'bg-muted text-muted-foreground'
                  : totals.failingTasks > 0
                    ? 'bg-status-danger/10 text-status-danger'
                    : 'bg-status-success/10 text-status-success'
              }
              info={
                totals
                  ? `Tasks with at least one failed run in the last 24 hours (of ${totals.taskCount} that ran). Overall, ${formatPct(totals.rate)} of runs succeeded — a busy task that runs every minute weighs most in that figure, so check the table for the task itself.`
                  : 'Run history unavailable.'
              }
            />
            <KpiTile
              label="Stuck now"
              value={data.totals.stuck}
              icon={data.totals.stuck > 0 ? AlertTriangle : CheckCircle2}
              color={data.totals.stuck > 0 ? 'bg-status-danger/10 text-status-danger' : 'bg-status-success/10 text-status-success'}
              info="Jobs processing for over 30 minutes. A wedged job silently stops doing its work."
            />
            <KpiTile
              label="Overdue tasks"
              value={overdueCount}
              icon={overdueCount > 0 ? Clock : CheckCircle2}
              color={overdueCount > 0 ? 'bg-status-danger/10 text-status-danger' : 'bg-status-success/10 text-status-success'}
              info="Tasks whose last success is older than twice their interval plus 10 minutes."
            />
          </>
        )}
      </div>

      {/* Scheduled tasks */}
      {loading ? (
        <div className="space-y-3 rounded border bg-card p-4 sm:p-6" aria-hidden="true">
          <Skeleton className="h-4 w-32" />
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      ) : tasks.length > 0 ? (
        <ScheduledTasksTable tasks={tasks} runs={data.runs} taskLabels={data.taskLabels} />
      ) : (
        <p className="rounded border bg-card p-4 text-xs text-muted-foreground">
          No scheduled task data was returned. The backend may be an older version that does not report per-task freshness.
        </p>
      )}

      {/* Queues */}
      <div className="space-y-3">
        <h3 className="px-1 text-sm font-semibold text-foreground">Queues</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {loading
            ? [...Array(4)].map((_, i) => <QueueCardSkeleton key={i} />)
            : data.queues.map((q) => (
                <QueueCard key={q.queue} queue={q} selected={selectedQueue === q.queue} onSelect={() => selectQueue(q.queue)} />
              ))}
        </div>
        <p className="px-1 text-[11px] text-muted-foreground">
          Counts are live jobs only. Payload deletes a job when it succeeds, so completed work is shown in the run history above, not here.
        </p>
      </div>

      <TaskJobLog queues={data?.queues.map((q) => q.queue) ?? []} taskLabels={data?.taskLabels} sectionRef={logRef} />
    </div>
  )
}
