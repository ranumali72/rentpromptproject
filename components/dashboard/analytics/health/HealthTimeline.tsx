'use client'

import { useMemo, useState } from 'react'
import { AlertTriangle, CheckCircle2, ChevronDown, Info, OctagonAlert, RotateCcw } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import {
  useHealthTimeline,
  type TimelineEvent,
  type TimelineRange,
  type TimelineSeverity,
} from '@/app/hooks/use-health-timeline'
import { MetricInfo } from './MetricInfo'
import { Timestamp } from './Timestamp'
import { formatExactDateTime } from './format'

const SEVERITY: Record<TimelineSeverity, { label: string; icon: typeof Info; text: string; dot: string }> = {
  unhealthy: { label: 'Unhealthy', icon: OctagonAlert, text: 'text-status-danger', dot: 'bg-status-danger' },
  degraded: { label: 'Degraded', icon: AlertTriangle, text: 'text-status-warning', dot: 'bg-status-warning' },
  healthy: { label: 'Healthy', icon: CheckCircle2, text: 'text-status-success', dot: 'bg-status-success' },
  info: { label: 'Info', icon: Info, text: 'text-muted-foreground', dot: 'bg-muted-foreground' },
}

type Filter = 'all' | 'alert' | 'error' | 'dependency'
/** Events shown per step; "Show more" reveals this many again. */
const PAGE_SIZE = 10

const FILTERS: Array<{ key: Filter; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'alert', label: 'Alerts' },
  { key: 'error', label: 'Errors' },
  { key: 'dependency', label: 'Dependencies' },
]

/** The timeline only serves 24h / 7d / 30d; the Health tab's 1h (and custom) show the 24h window. */
function timelineRangeFor(range: string): TimelineRange {
  return range === '7d' || range === '30d' ? range : '24h'
}

const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`

function dayHeading(d: Date): string {
  const now = new Date()
  if (dayKey(d) === dayKey(now)) return 'Today'
  const yesterday = new Date(now)
  yesterday.setDate(now.getDate() - 1)
  if (dayKey(d) === dayKey(yesterday)) return 'Yesterday'
  return d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
}

function EventItem({ event }: { event: TimelineEvent }) {
  const [open, setOpen] = useState(false)
  const sev = SEVERITY[event.severity] ?? SEVERITY.info
  const Icon = sev.icon
  const longDetail = (event.detail?.length ?? 0) > 140 || (event.detail?.includes('\n') ?? false)
  return (
    <li className="relative pl-7 pb-5 last:pb-0">
      <span className="absolute left-[7px] top-2 bottom-0 w-px bg-border" aria-hidden="true" />
      <span className={cn('absolute left-0 top-1.5 h-[15px] w-[15px] rounded-full border-2 border-background', sev.dot)} aria-hidden="true" />
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
          <Timestamp value={event.at} variant="inline" className="text-foreground" />
          <span className={cn('inline-flex items-center gap-1 font-medium', sev.text)}>
            <Icon className="h-3.5 w-3.5" aria-hidden="true" /> {sev.label}
          </span>
        </div>
        <p className="text-sm font-medium text-foreground break-words">{event.title}</p>
        {event.detail && (
          <div>
            <p className={cn('text-xs text-muted-foreground break-words whitespace-pre-wrap', !open && 'line-clamp-2')}>{event.detail}</p>
            {longDetail && (
              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                className="text-xs text-primary hover:underline"
              >
                {open ? 'Show less' : 'Show more'}
              </button>
            )}
          </div>
        )}
        {(event.route || event.sourceLabel) && (
          <div className="flex flex-wrap items-center gap-1.5">
            {event.route && <code className="font-mono text-xs text-foreground break-all">{event.route}</code>}
            {event.sourceLabel && (
              <span className="rounded-full border bg-muted/40 px-2 py-0.5 text-[10px] font-medium text-muted-foreground whitespace-nowrap">
                {event.sourceLabel}
              </span>
            )}
          </div>
        )}
      </div>
    </li>
  )
}

/** Incident timeline: alerts, error groups and dependency state changes, newest first, grouped by day. */
export function HealthTimeline({ range }: { range: string }) {
  const tlRange = timelineRangeFor(range)
  const { data, isPending, isError, refetch, isFetching } = useHealthTimeline(tlRange)
  const [filter, setFilter] = useState<Filter>('all')
  const [collapsed, setCollapsed] = useState(false)
  // A new range or filter is a new list: start again from the first page.
  const [paging, setPaging] = useState({ range: tlRange, limit: PAGE_SIZE })
  const limit = paging.range === tlRange ? paging.limit : PAGE_SIZE
  const setLimit = (next: number) => setPaging({ range: tlRange, limit: next })
  const selectFilter = (next: Filter) => {
    setFilter(next)
    setLimit(PAGE_SIZE)
  }

  const sorted = useMemo(
    () => [...(data?.events ?? [])].sort((a, b) => Date.parse(b.at) - Date.parse(a.at)),
    [data?.events],
  )
  const counts = useMemo(() => {
    const c: Record<Filter, number> = { all: sorted.length, alert: 0, error: 0, dependency: 0 }
    for (const e of sorted) {
      const k = e.type.split('.')[0] as Filter
      if (k in c) c[k] += 1
    }
    return c
  }, [sorted])
  const visible = useMemo(() => (filter === 'all' ? sorted : sorted.filter((e) => e.type.startsWith(`${filter}.`))), [sorted, filter])
  const shown = useMemo(() => visible.slice(0, limit), [visible, limit])
  const remaining = visible.length - shown.length
  const groups = useMemo(() => {
    const out: Array<{ key: string; heading: string; events: TimelineEvent[] }> = []
    for (const e of shown) {
      const d = new Date(e.at)
      const key = Number.isNaN(d.getTime()) ? 'unknown' : dayKey(d)
      const last = out[out.length - 1]
      if (last && last.key === key) last.events.push(e)
      else out.push({ key, heading: key === 'unknown' ? 'Unknown date' : dayHeading(d), events: [e] })
    }
    return out
  }, [shown])

  // Dependency checks are kept for fewer days than the longest range; the API says how far back they really go.
  const dependencyLimited = Boolean(data?.dependencyHistoryFrom && data.from && Date.parse(data.dependencyHistoryFrom) > Date.parse(data.from))

  return (
    <section aria-labelledby="health-timeline-heading" className={cn('rounded-xl border bg-card/50 shadow-sm p-5 sm:p-6 space-y-4', isFetching && !isPending && 'opacity-90')}>
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
        <h3 id="health-timeline-heading" className="text-base font-semibold text-foreground flex items-center gap-1.5">
          Incident timeline
          <MetricInfo label="Incident timeline">
            Alerts that fired or resolved, error groups seen for the first time, regressed or resolved, and dependency
            state changes — newest first.
          </MetricInfo>
        </h3>
        <p className="text-xs text-muted-foreground">
          What changed and when, over the last {tlRange === '24h' ? '24 hours' : tlRange === '7d' ? '7 days' : '30 days'}.
          {range === '1h' && ' Timeline shows at least the last 24 hours.'}
          {range === 'custom' && ' The timeline shows the last 24 hours, not the custom window.'}
          {collapsed && data && ` ${sorted.length} event${sorted.length === 1 ? '' : 's'} recorded.`}
        </p>
       </div>
        <button
          type="button"
          onClick={() => setCollapsed((v) => !v)}
          aria-expanded={!collapsed}
          aria-controls="health-timeline-body"
          className="inline-flex shrink-0 items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground"
        >
          {collapsed ? 'Expand' : 'Collapse'}
          <ChevronDown className={cn('h-3.5 w-3.5 transition-transform', !collapsed && 'rotate-180')} aria-hidden="true" />
        </button>
      </div>

      <div id="health-timeline-body" hidden={collapsed} className="space-y-4">

      {isError ? (
        <div className="rounded-lg border border-status-danger/30 bg-status-danger/10 p-4 text-center space-y-2" role="alert">
          <p className="text-sm font-medium text-foreground">Could not load the incident timeline.</p>
          <button onClick={() => refetch()} className="text-xs text-primary hover:underline inline-flex items-center gap-1">
            <RotateCcw className="h-3 w-3" aria-hidden="true" /> Try again
          </button>
        </div>
      ) : isPending ? (
        <div className="space-y-4" aria-busy="true" aria-label="Loading incident timeline">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex gap-3">
              <Skeleton className="h-4 w-4 rounded-full shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3 w-48 max-w-full" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <>
          {(!data.dependenciesAvailable || data.truncated || dependencyLimited) && (
            <div className="space-y-1 rounded-lg border border-status-warning/30 bg-status-warning/10 px-3 py-2 text-xs text-status-warning">
              {!data.dependenciesAvailable && (
                <p className="flex items-start gap-1.5">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                  Dependency history couldn&apos;t be read, so dependency changes are missing from this timeline.
                </p>
              )}
              {data.dependenciesAvailable && dependencyLimited && (
                <p className="flex items-start gap-1.5">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                  Dependency changes are only kept from {formatExactDateTime(data.dependencyHistoryFrom)}, so earlier ones are missing.
                </p>
              )}
              {data.truncated && (
                <p className="flex items-start gap-1.5">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                  Only the newest events are shown; older ones in this period were left out.
                </p>
              )}
            </div>
          )}

          {sorted.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">No incidents were recorded in this period.</p>
          ) : (
            <>
              <div role="group" aria-label="Filter timeline by type" className="flex flex-wrap gap-2">
                {FILTERS.map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => selectFilter(f.key)}
                    aria-pressed={filter === f.key}
                    className={cn(
                      'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                      filter === f.key ? 'border-primary bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-muted/50',
                    )}
                  >
                    {f.label} <span className="tabular-nums">({counts[f.key]})</span>
                  </button>
                ))}
              </div>

              {groups.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">
                  No {FILTERS.find((f) => f.key === filter)?.label.toLowerCase()} events in this period.
                </p>
              ) : (
                <div className="space-y-5">
                  {groups.map((g) => (
                    <div key={g.key}>
                      <h4 className="sticky top-0 z-10 -mx-1 mb-3 bg-card/95 px-1 py-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground backdrop-blur">
                        {g.heading}
                      </h4>
                      <ol className="list-none">
                        {g.events.map((e, i) => (
                          <EventItem key={`${e.at}-${e.type}-${i}`} event={e} />
                        ))}
                      </ol>
                    </div>
                  ))}
                </div>
              )}

              {(remaining > 0 || limit > PAGE_SIZE) && (
                <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-xs text-muted-foreground">
                  <span className="tabular-nums">
                    Showing {shown.length} of {visible.length}
                  </span>
                  <div className="flex items-center gap-2">
                    {remaining > 0 && (
                      <button
                        type="button"
                        onClick={() => setLimit(limit + PAGE_SIZE)}
                        className="rounded-full border px-3 py-1 font-medium text-foreground transition-colors hover:bg-muted/50"
                      >
                        Show {Math.min(PAGE_SIZE, remaining)} more
                      </button>
                    )}
                    {limit > PAGE_SIZE && (
                      <button
                        type="button"
                        onClick={() => setLimit(PAGE_SIZE)}
                        className="rounded-full border px-3 py-1 font-medium text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground"
                      >
                        Show less
                      </button>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </>
      )}
      </div>
    </section>
  )
}
