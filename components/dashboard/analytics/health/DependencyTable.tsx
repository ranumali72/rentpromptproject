'use client'

import { useState } from 'react'
import { ChevronDown, ChevronRight, AlertTriangle, Database, Zap, HardDrive, Bell, Mail, BarChart3, type LucideIcon } from 'lucide-react'
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, YAxis } from 'recharts'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { DependencyStatusBadge, dependencySeverity, type DependencyState } from './HealthStatusBadge'
import type { DependencyHistorySummary, HealthDependenciesResponse, DependencyHistoryRange } from '@/app/hooks/use-health-dependencies'

const DEPENDENCY_RANGE_OPTIONS: Array<{ value: DependencyHistoryRange; label: string }> = [
  { value: '1h', label: '1h' },
  { value: '24h', label: '24h' },
  { value: '7d', label: '7d' },
  { value: '30d', label: '30d' },
]

const NAME_LABELS: Record<string, string> = {
  mongodb: 'MongoDB',
  redis: 'Redis',
  r2: 'Cloudflare R2',
  pusher: 'Pusher',
  resend: 'Resend',
  posthog: 'PostHog',
}

const NAME_ICONS: Record<string, LucideIcon> = {
  mongodb: Database,
  redis: Zap,
  r2: HardDrive,
  pusher: Bell,
  resend: Mail,
  posthog: BarChart3,
}

/** CSS custom properties (not Tailwind classes) — recharts fill/stroke props need a literal color string. Kept in sync with the --status-* tokens in app/globals.css. */
const STATE_BAR_COLOR: Record<string, string> = {
  ok: 'hsl(var(--status-success))',
  degraded: 'hsl(var(--status-warning))',
  unreachable: 'hsl(var(--status-danger))',
  disabled: 'hsl(var(--muted-foreground))',
  unknown: 'hsl(var(--status-info))',
}


function uptimeColor(pct: number): string {
  if (pct >= 99.9) return 'text-status-success'
  if (pct >= 99) return 'text-status-warning'
  return 'text-status-danger'
}

function LatencyHistoryChart({ history }: { history: DependencyHistorySummary['history'] }) {
  if (history.length === 0) {
    return <p className="text-xs text-muted-foreground py-4 text-center">No probe history in this window yet.</p>
  }

  const chartData = history.map((p, i) => ({
    i,
    checkedAt: p.checkedAt,
    latencyMs: p.latencyMs ?? 0,
    state: p.state,
  }))

  // Pusher, Resend and PostHog are config-only checks — probing a send-only
  // service means actually sending something, which costs money and reaches a
  // real person, so `dependencies.ts` deliberately never times them. They
  // therefore have state history but no latency, and a latency chart of all
  // zeros renders as an empty box that reads as "broken" rather than "not
  // applicable." Show the state timeline instead: same 31 real checks, just
  // the dimension that actually exists for them.
  const hasLatency = history.some((p) => typeof p.latencyMs === 'number')
  if (!hasLatency) {
    return (
      <div className="space-y-1.5">
        <div className="flex h-8 w-full items-stretch gap-px overflow-hidden rounded">
          {chartData.map((entry) => (
            <div
              key={entry.i}
              className="flex-1 rounded-[1px]"
              style={{ backgroundColor: STATE_BAR_COLOR[entry.state] ?? STATE_BAR_COLOR.unknown }}
              title={`${new Date(entry.checkedAt).toLocaleString()} — ${entry.state}`}
            />
          ))}
        </div>
        <p className="text-[10px] text-muted-foreground">
          State over time. Not latency — this dependency is send-only, so it is never timed.
        </p>
      </div>
    )
  }

  return (
    <div className="h-20 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
          <YAxis hide domain={[0, 'dataMax']} />
          <Tooltip
            cursor={{ fill: 'hsl(var(--muted))', opacity: 0.4 }}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null
              const p = payload[0]?.payload as (typeof chartData)[number]
              return (
                <div className="bg-popover border text-popover-foreground shadow-md rounded-lg px-3 py-2 text-xs space-y-0.5">
                  <p className="font-medium">{new Date(p.checkedAt).toLocaleString()}</p>
                  <p className="text-muted-foreground">
                    {p.state} · {p.latencyMs}ms
                  </p>
                </div>
              )
            }}
          />
          <Bar dataKey="latencyMs" radius={[1, 1, 0, 0]}>
            {chartData.map((entry, i) => (
              <Cell key={i} fill={STATE_BAR_COLOR[entry.state] ?? STATE_BAR_COLOR.unknown} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

function DependencyRow({ dep }: { dep: DependencyHistorySummary }) {
  const [open, setOpen] = useState(false)
  const uptimePct = dep.uptimePct
  const Icon = NAME_ICONS[dep.name] ?? Database
  const isBad = dep.currentState === 'unreachable'
  const isSlow = dep.currentState === 'degraded'

  return (
    <div
      className={cn(
        'rounded-lg border bg-card/50 overflow-hidden transition-colors',
        !open && isBad && 'border-status-danger/30 bg-status-danger/5',
        !open && isSlow && 'border-status-warning/30 bg-status-warning/5',
      )}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center gap-3 px-3 py-2.5 text-left hover:bg-muted/40 transition-colors"
      >
        {open ? (
          <ChevronDown className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
        ) : (
          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
        )}
        <Icon className="h-3.5 w-3.5 text-muted-foreground shrink-0" aria-hidden="true" />
        <div className="flex items-center gap-2 min-w-0 flex-1 flex-wrap">
          <span className="text-xs font-medium text-secondary-foreground truncate">
            {NAME_LABELS[dep.name] ?? dep.name}
          </span>
          {dep.critical && (
            <span className="text-[10px] font-medium text-status-info bg-status-info/10 rounded-full px-1.5 py-0.5">
              Core
            </span>
          )}
          {dep.isFlapping && (
            <span className="inline-flex items-center gap-1 text-[10px] font-medium text-status-warning bg-status-warning/10 rounded-full px-1.5 py-0.5">
              <AlertTriangle className="h-2.5 w-2.5" /> Flapping
            </span>
          )}
        </div>
        <div className="flex items-center gap-4 shrink-0">
          <div className="text-right">
            <p className={cn('text-xs font-semibold tabular-nums', uptimeColor(uptimePct))}>{uptimePct.toFixed(2)}%</p>
            <p className="text-[10px] text-muted-foreground">uptime</p>
          </div>
          {dep.currentLatencyMs !== undefined && (
            <span className="text-[10px] text-muted-foreground tabular-nums w-12 text-right">
              {dep.currentLatencyMs}ms
            </span>
          )}
          <DependencyStatusBadge state={dep.currentState} />
        </div>
      </button>

      {open && (
        <div className="border-t px-3 py-3 space-y-3 bg-muted/10">
          {dep.impact && (
            <p className="text-xs text-secondary-foreground bg-status-warning/5 border border-status-warning/20 rounded-lg px-3 py-2">
              {dep.impact}
            </p>
          )}
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <p className="min-w-0 text-[11px] font-medium text-muted-foreground">
                {dep.history.some((p) => typeof p.latencyMs === 'number') ? 'Latency history' : 'State history'}
              </p>
              <p className="text-[10px] text-muted-foreground tabular-nums shrink-0">{dep.totalChecks} checks</p>
            </div>
            <LatencyHistoryChart history={dep.history} />
          </div>
          {dep.currentDetail && <p className="text-[11px] text-muted-foreground">{dep.currentDetail}</p>}
        </div>
      )}
    </div>
  )
}

/** Mirrors DependencyRow's collapsed layout — chevron/icon/name on the left, uptime + latency + status badge on the right — so the loading state reads as these exact rows loading. */
function DependencyRowSkeleton() {
  return (
    <div className="rounded-lg border bg-card/50 overflow-hidden">
      <div className="flex items-center gap-3 px-3 py-2.5">
        <Skeleton className="h-3.5 w-3.5 rounded-sm shrink-0" />
        <Skeleton className="h-3.5 w-3.5 rounded-full shrink-0" />
        <Skeleton className="h-3 w-24 rounded flex-1" />
        <div className="flex items-center gap-4 shrink-0">
          <div className="text-right space-y-1">
            <Skeleton className="h-3 w-10 ml-auto" />
            <Skeleton className="h-2 w-8 ml-auto" />
          </div>
          <Skeleton className="h-4 w-16 rounded-full" />
        </div>
      </div>
    </div>
  )
}

/**
 * Independent from the tab-wide range filter above it — deliberately.
 * `useHealthMetrics` (which drives the rest of this tab) 400s on anything
 * past 7d, but `useHealthDependencies` supports a genuine 30-day view; tying
 * this table to the tab-wide filter would make that 30-day capability
 * permanently unreachable from the UI even though the backend already
 * serves it.
 */
function DependencyRangePills({ value, onChange }: { value: DependencyHistoryRange; onChange: (v: DependencyHistoryRange) => void }) {
  return (
    <div role="radiogroup" aria-label="Dependency history range" className="inline-flex items-center gap-0.5 rounded-full border bg-muted/40 p-0.5 shrink-0">
      {DEPENDENCY_RANGE_OPTIONS.map((opt) => (
        <button
          key={opt.value}
          type="button"
          role="radio"
          aria-checked={value === opt.value}
          onClick={() => onChange(opt.value)}
          className={cn(
            'px-2 py-0.5 rounded-full text-[10px] font-medium whitespace-nowrap transition-colors',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
            value === opt.value
              ? 'bg-primary text-primary-foreground shadow-sm'
              : 'text-muted-foreground hover:text-secondary-foreground hover:bg-background/80',
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}

export function DependencyTable({
  data,
  isLoading,
  range,
  onRangeChange,
}: {
  data?: HealthDependenciesResponse
  isLoading: boolean
  range: DependencyHistoryRange
  onRangeChange: (range: DependencyHistoryRange) => void
}) {
  if (isLoading || !data) {
    return (
      <div className="rounded-xl border bg-card p-4 sm:p-6 shadow-sm space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Skeleton className="h-4 w-24" />
            <DependencyRangePills value={range} onChange={onRangeChange} />
          </div>
          <Skeleton className="h-3 w-28" />
        </div>
        <div className="space-y-2">
          {[...Array(4)].map((_, i) => (
            <DependencyRowSkeleton key={i} />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-xl border bg-card p-4 sm:p-6 shadow-sm space-y-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-secondary-foreground">Dependencies</h3>
          <DependencyRangePills value={range} onChange={onRangeChange} />
        </div>
        <p className="text-[11px] text-muted-foreground">{data.checksInWindow} probes in this window</p>
      </div>
      {data.truncated && (
        // Never let a capped window pass as a full one — uptime % and "current"
        // state below describe only the portion actually read back.
        <p className="flex items-start gap-1.5 text-[11px] text-status-warning bg-status-warning/5 border border-status-warning/20 rounded-lg px-2.5 py-1.5">
          <AlertTriangle className="h-3 w-3 shrink-0 mt-0.5" />
          <span className="min-w-0 flex-1 break-words">
            This range holds more probes than one request returns. Figures below cover{' '}
            {new Date(data.effectiveFrom).toLocaleString()} onward, not the full range.
          </span>
        </p>
      )}
      <div className="space-y-2">
        {data.dependencies.length === 0 ? (
          <p className="text-xs text-muted-foreground py-3">No dependency history yet for this window.</p>
        ) : (
          // Worst first — see DEPENDENCY_SEVERITY. Stable sort keeps same-severity ties in their original order.
          [...data.dependencies]
            .sort((a, b) => dependencySeverity(b.currentState) - dependencySeverity(a.currentState))
            .map((dep) => <DependencyRow key={dep.name} dep={dep} />)
        )}
      </div>
    </div>
  )
}
