'use client'

import { Fragment, useMemo, useState } from 'react'
import { AlertTriangle, CheckCircle2, ChevronDown, ChevronRight, HelpCircle, XCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { HourlyRunPoint, JobRunHistory, TaskFreshness, TaskRunStats } from '@/app/hooks/use-health-tasks'
import { CopyButton } from './CopyButton'
import { formatMs, formatPct, kebabLabel } from './format'
import { Timestamp } from './Timestamp'
import { cronToWords } from './taskCron'

export function taskDisplayName(slug: string | undefined, labels?: Record<string, string>): string {
  if (!slug) return '(no task)'
  return labels?.[slug] ?? kebabLabel(slug)
}

function HourlyBars({ points, label }: { points: HourlyRunPoint[] | undefined; label: string }) {
  if (!points || points.length === 0) return <span className="text-xs text-muted-foreground">—</span>
  const max = Math.max(1, ...points.map((p) => p.ok + p.failed))
  const ok = points.reduce((s, p) => s + p.ok, 0)
  const failed = points.reduce((s, p) => s + p.failed, 0)
  return (
    <div role="img" aria-label={`${label}: ${ok} succeeded, ${failed} failed`} title={`${label}: ${ok} ok, ${failed} failed`}>
      <div className="flex h-6 items-end gap-px">
        {points.map((p) => {
          const total = p.ok + p.failed
          return (
            <div
              key={p.hour}
              className="flex w-1 flex-col justify-end"
              style={{ height: '100%' }}
              title={`${new Date(p.hour).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}: ${p.ok} ok, ${p.failed} failed`}
            >
              {total === 0 ? (
                <div className="h-px bg-border" />
              ) : (
                <>
                  {p.failed > 0 && <div className="bg-status-danger" style={{ height: `${(p.failed / max) * 100}%`, minHeight: 2 }} />}
                  {p.ok > 0 && <div className="bg-status-success" style={{ height: `${(p.ok / max) * 100}%`, minHeight: 2 }} />}
                </>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

type RowModel = {
  task: TaskFreshness
  name: string
  r24?: TaskRunStats
  r7?: TaskRunStats
  failedLast: boolean
  neverRan: boolean
  rank: number
}

function StatusChip({ row }: { row: RowModel }) {
  const t = row.task
  if (t.overdue === true) {
    return (
      <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-status-danger/20 bg-status-danger/10 px-2 py-0.5 text-xs font-medium text-status-danger">
        <AlertTriangle className="h-3 w-3" aria-hidden="true" /> Overdue
      </span>
    )
  }
  if (t.overdue === null) {
    return (
      <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border bg-muted px-2 py-0.5 text-xs text-muted-foreground">
        <HelpCircle className="h-3 w-3" aria-hidden="true" /> Unknown
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-status-success/20 bg-status-success/10 px-2 py-0.5 text-xs font-medium text-status-success">
      <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> On schedule
    </span>
  )
}

function Rate({ stats, historyOk }: { stats?: TaskRunStats; historyOk: boolean }) {
  if (!historyOk) return <span className="text-muted-foreground">—</span>
  if (!stats || stats.successRate === null) return <span className="text-muted-foreground">—</span>
  return (
    <span className="inline-flex flex-col leading-tight tabular-nums">
      <span>{formatPct(stats.successRate)}</span>
      {stats.failed > 0 && <span className="text-[11px] text-status-danger">{stats.failed} failed</span>}
    </span>
  )
}

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-0.5 text-[10px] text-muted-foreground">{label}</p>
      <div className="text-xs text-foreground">{children}</div>
    </div>
  )
}

export function ScheduledTasksTable({
  tasks,
  runs,
  taskLabels,
}: {
  tasks: TaskFreshness[]
  runs?: JobRunHistory
  taskLabels?: Record<string, string>
}) {
  const [openKeys, setOpenKeys] = useState<Set<string>>(new Set())
  const historyOk = Boolean(runs?.available)

  const rows = useMemo<RowModel[]>(() => {
    const by24 = new Map((runs?.last24h ?? []).map((r) => [r.task, r]))
    const by7 = new Map((runs?.last7d ?? []).map((r) => [r.task, r]))
    return tasks
      .map((task) => {
        const r24 = by24.get(task.task)
        const r7 = by7.get(task.task)
        const failedLast = Boolean(
          task.lastFailureAt && (!task.lastSuccessAt || Date.parse(task.lastFailureAt) > Date.parse(task.lastSuccessAt)),
        )
        const neverRan = !task.lastRunAt && !task.lastSuccessAt && !task.lastFailureAt && !(r7 && r7.runs > 0)
        const rank = task.overdue === true ? 0 : failedLast ? 1 : task.overdue === null ? 2 : 3
        return { task, name: taskDisplayName(task.task, taskLabels), r24, r7, failedLast, neverRan, rank }
      })
      .sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name))
  }, [tasks, runs, taskLabels])

  const toggle = (key: string) =>
    setOpenKeys((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })

  const th = 'px-3 py-2 text-left text-[10px] font-medium uppercase tracking-wide text-muted-foreground whitespace-nowrap'

  return (
    <section className="space-y-3 rounded border bg-card p-4 sm:p-6" aria-labelledby="scheduled-tasks-heading">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 id="scheduled-tasks-heading" className="text-sm font-semibold text-foreground">
          Scheduled tasks
        </h3>
        <p className="text-[11px] text-muted-foreground">
          Overdue or failing tasks first. Succeeded jobs are deleted by Payload, so run counts come from recorded run counters.
        </p>
      </div>

      {!historyOk && (
        <p className="flex items-center gap-2 rounded border bg-muted/30 px-3 py-2 text-xs text-muted-foreground" role="status">
          <HelpCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Run history unavailable — run counts, success rates and charts are not shown. Last success and failure times below are still current.
        </p>
      )}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[1180px] text-xs">
          <caption className="sr-only">Scheduled tasks with schedule, last run times and 24 hour run statistics</caption>
          <thead className="border-b">
            <tr>
              <th scope="col" className={th}>Task</th>
              <th scope="col" className={th}>Queue</th>
              <th scope="col" className={th}>Schedule</th>
              <th scope="col" className={th}>Last success</th>
              <th scope="col" className={th}>Last failure</th>
              <th scope="col" className={th}>Last took</th>
              <th scope="col" className={cn(th, 'text-right')}>Runs 24h</th>
              <th scope="col" className={th}>Success 24h</th>
              <th scope="col" className={th}>p95</th>
              <th scope="col" className={th}>Success 7d</th>
              <th scope="col" className={th}>Status</th>
              <th scope="col" className={th}>Hourly runs</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {rows.map((row) => {
              const t = row.task
              const key = `${t.queue}:${t.task}`
              const open = openKeys.has(key)
              const panelId = `task-detail-${key.replace(/[^a-zA-Z0-9_-]/g, '_')}`
              return (
                <Fragment key={key}>
                  <tr className={cn('align-top transition-colors hover:bg-muted/20', t.overdue === true && 'bg-status-danger/5')}>
                    <td className="px-3 py-2.5">
                      <button
                        type="button"
                        onClick={() => toggle(key)}
                        aria-expanded={open}
                        aria-controls={panelId}
                        className="flex items-start gap-1.5 rounded text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {open ? (
                          <ChevronDown className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                        ) : (
                          <ChevronRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                        )}
                        <span>
                          <span className="block text-sm font-medium text-foreground">{row.name}</span>
                          <span className="block break-all font-mono text-[10px] text-muted-foreground">{t.task}</span>
                        </span>
                      </button>
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap text-foreground">{kebabLabel(t.queue)}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap text-foreground">{cronToWords(t.cron)}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      {row.neverRan ? (
                        <span className="text-muted-foreground">No run recorded yet</span>
                      ) : (
                        <Timestamp value={t.lastSuccessAt} fallback="No success recorded" className={cn(t.overdue === true && 'text-status-danger')} />
                      )}
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      {row.failedLast && (
                        <span className="mb-0.5 inline-flex items-center gap-1 text-[11px] font-medium text-status-danger">
                          <XCircle className="h-3 w-3" aria-hidden="true" /> Last run failed
                        </span>
                      )}
                      <div>
                        <Timestamp value={t.lastFailureAt} fallback={row.neverRan ? '—' : 'None recorded'} />
                      </div>
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap tabular-nums">{formatMs(t.lastDurationMs)}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums">{historyOk ? (row.r24?.runs ?? 0).toLocaleString() : '—'}</td>
                    <td className="px-3 py-2.5"><Rate stats={row.r24} historyOk={historyOk} /></td>
                    <td className="px-3 py-2.5 whitespace-nowrap tabular-nums">{historyOk ? formatMs(row.r24?.p95Ms) : '—'}</td>
                    <td className="px-3 py-2.5"><Rate stats={row.r7} historyOk={historyOk} /></td>
                    <td className="px-3 py-2.5"><StatusChip row={row} /></td>
                    <td className="px-3 py-2.5">
                      {historyOk ? (
                        <HourlyBars points={runs?.hourly24h?.[t.task]} label={`Hourly runs, last 24 hours (${row.name})`} />
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                  </tr>
                  {open && (
                    <tr id={panelId} className="bg-muted/10">
                      <td colSpan={12} className="px-4 py-3">
                        <div className="space-y-3">
                          <div className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3 lg:grid-cols-6">
                            <Detail label="Last run">
                              <Timestamp value={t.lastRunAt ?? row.r7?.lastRunAt} fallback="No run recorded yet" />
                            </Detail>
                            <Detail label="Expected interval">
                              {t.expectedIntervalMinutes === null ? 'Unknown' : `${t.expectedIntervalMinutes} min`}
                            </Detail>
                            <Detail label="Cron"><code className="font-mono">{t.cron}</code></Detail>
                            <Detail label="Avg duration (24h)">{historyOk ? formatMs(row.r24?.avgMs) : '—'}</Detail>
                            <Detail label="p95 duration (24h)">{historyOk ? formatMs(row.r24?.p95Ms) : '—'}</Detail>
                            <Detail label="Max duration (24h)">{historyOk ? formatMs(row.r24?.maxMs) : '—'}</Detail>
                          </div>
                          {t.lastError ? (
                            <div>
                              <div className="mb-1 flex items-center justify-between">
                                <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">Last error</p>
                                <CopyButton text={t.lastError} ariaLabel={`Copy last error for ${row.name}`} />
                              </div>
                              <pre className="max-h-40 overflow-auto whitespace-pre-wrap break-words rounded border bg-card p-2 text-[11px] text-status-danger">
                                {t.lastError}
                              </pre>
                            </div>
                          ) : (
                            <p className="text-xs text-muted-foreground">No error recorded for this task.</p>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}
