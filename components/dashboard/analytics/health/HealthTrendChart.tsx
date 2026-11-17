'use client'

import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Info } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { MetricInfo } from './MetricInfo'
import { formatMs, viewerTimezoneLabel } from './format'
import type { TimeseriesPoint } from '@/app/hooks/use-health-metrics'

const TICK = { fontSize: 12 }

function sameLocalDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

/** Axis labels in the viewer's local time; short ranges that cross midnight get the date too. */
export function makeBucketLabeler(points: TimeseriesPoint[], range: string): (iso: string) => string {
  const first = points[0] ? new Date(points[0].bucketStart) : null
  const last = points.length ? new Date(points[points.length - 1].bucketStart) : null
  const crossesMidnight = Boolean(first && last && !sameLocalDay(first, last))
  return (iso: string) => {
    const d = new Date(iso)
    const time = d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
    const day = d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' })
    if (range === '1h' || range === '24h') return crossesMidnight ? `${day} ${time}` : time
    if (range === '7d') return `${day} ${d.toLocaleTimeString(undefined, { hour: '2-digit' })}`
    return day
  }
}

interface ChartPoint extends TimeseriesPoint {
  label: string
  full: string
  /** 5xx as a share of requests in the bucket; null (a gap, not 0%) when the bucket had no traffic. */
  serverErrorRatePct: number | null
  p95OrNull: number | null
}

const TrafficTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null
  const p: ChartPoint | undefined = payload[0]?.payload
  if (!p) return null
  return (
    <div className="bg-popover border text-popover-foreground rounded p-3 text-xs space-y-1">
      <p className="font-semibold">{p.full}</p>
      <p>
        <span className="text-muted-foreground">Requests: </span>
        <span className="font-medium">{p.requestCount.toLocaleString()}</span>
      </p>
      <p>
        <span className="text-muted-foreground">5xx: </span>
        <span className={`font-medium ${p.serverErrorCount > 0 ? 'text-status-danger' : ''}`}>
          {p.serverErrorCount.toLocaleString()}
          {p.serverErrorRatePct !== null ? ` (${p.serverErrorRatePct.toFixed(2)}%)` : ''}
        </span>
      </p>
      <p>
        <span className="text-muted-foreground">p95: </span>
        <span className="font-medium">{p.requestCount > 0 ? formatMs(p.p95) : '—'}</span>
      </p>
    </div>
  )
}

function LegendSwatch({ kind, label }: { kind: 'area' | 'dashed' | 'line'; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <svg width="18" height="8" aria-hidden="true">
        {kind === 'area' && <rect x="0" y="1" width="18" height="6" rx="1" fill="hsl(var(--primary))" fillOpacity={0.35} stroke="hsl(var(--primary))" />}
        {kind === 'dashed' && <line x1="0" y1="4" x2="18" y2="4" stroke="hsl(var(--status-danger))" strokeWidth="2" strokeDasharray="4 3" />}
        {kind === 'line' && <line x1="0" y1="4" x2="18" y2="4" stroke="hsl(var(--status-warning))" strokeWidth="2" />}
      </svg>
      {label}
    </span>
  )
}

export function HealthTrendChart({
  data,
  range,
  isLoading,
  resolution,
  source,
  approximate,
}: {
  data?: TimeseriesPoint[]
  range: string
  isLoading: boolean
  resolution?: 'minute' | 'hour'
  source?: 'redis' | 'snapshots' | 'instance'
  approximate?: boolean
}) {
  if (isLoading || !data) {
    return (
      <div className="w-full rounded border bg-card p-4 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <Skeleton className="h-4 w-48" />
          <Skeleton className="h-3 w-32" />
        </div>
        <Skeleton className="h-[240px] w-full rounded" />
        <Skeleton className="mt-4 h-[140px] w-full rounded" />
      </div>
    )
  }

  const label = makeBucketLabeler(data, range)
  const chartData: ChartPoint[] = data.map((d) => ({
    ...d,
    label: label(d.bucketStart),
    full: new Date(d.bucketStart).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }),
    serverErrorRatePct: d.requestCount > 0 ? (d.serverErrorCount / d.requestCount) * 100 : null,
    p95OrNull: d.requestCount > 0 ? d.p95 : null,
  }))
  const hasTraffic = chartData.some((d) => d.requestCount > 0)
  const tz = viewerTimezoneLabel()

  return (
    <div className="w-full rounded border bg-card p-4 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-foreground flex items-center gap-1">
            Traffic, 5xx rate &amp; p95 latency
            <MetricInfo label="Traffic, 5xx rate and p95 latency">
              Top: requests per bucket (left axis) with the share of those requests that returned a 5xx (right axis,
              %). Bottom: p95 latency per bucket — 95% of requests in that bucket were faster. Buckets with no traffic
              are gaps, not zeros.
            </MetricInfo>
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">Times in {tz}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          <LegendSwatch kind="area" label="Requests" />
          <LegendSwatch kind="dashed" label="5xx rate (%)" />
          <LegendSwatch kind="line" label="p95 latency" />
        </div>
      </div>

      {(resolution === 'hour' || source === 'instance' || approximate) && (
        <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
          <Info className="h-3.5 w-3.5 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            {resolution === 'hour' && 'Older data in this range is stored hourly, so each point covers at least an hour. '}
            {source === 'instance' && 'Redis is unavailable — showing only the server that answered, not the whole cluster. '}
            {approximate && 'Some percentiles are approximate (merged from truncated histograms).'}
          </span>
        </p>
      )}

      {!hasTraffic ? (
        <div className="h-64 flex items-center justify-center text-sm text-muted-foreground">No traffic recorded in this window.</div>
      ) : (
        <>
          <div role="img" aria-label="Requests and 5xx error rate over time">
            <ResponsiveContainer width="100%" height={240}>
              <ComposedChart data={chartData} margin={{ top: 4, right: 4, left: -8, bottom: 0 }}>
                <defs>
                  <linearGradient id="healthRequests" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" vertical={false} />
                <XAxis dataKey="label" tick={TICK} className="fill-muted-foreground" tickLine={false} axisLine={false} minTickGap={28} />
                <YAxis yAxisId="requests" tick={TICK} className="fill-muted-foreground" tickLine={false} axisLine={false} width={44} />
                <YAxis
                  yAxisId="rate"
                  orientation="right"
                  tick={TICK}
                  className="fill-muted-foreground"
                  tickLine={false}
                  axisLine={false}
                  width={44}
                  tickFormatter={(v: number) => `${Number(v.toFixed(1))}%`}
                />
                <Tooltip content={<TrafficTooltip />} />
                <Area yAxisId="requests" type="monotone" dataKey="requestCount" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#healthRequests)" />
                <Line
                  yAxisId="rate"
                  type="monotone"
                  dataKey="serverErrorRatePct"
                  stroke="hsl(var(--status-danger))"
                  strokeWidth={2}
                  strokeDasharray="4 3"
                  dot={false}
                  connectNulls={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <div role="img" aria-label="p95 latency over time">
            <ResponsiveContainer width="100%" height={140}>
              <LineChart data={chartData} margin={{ top: 4, right: 52, left: -8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" vertical={false} />
                <XAxis dataKey="label" tick={TICK} className="fill-muted-foreground" tickLine={false} axisLine={false} minTickGap={28} />
                <YAxis
                  tick={TICK}
                  className="fill-muted-foreground"
                  tickLine={false}
                  axisLine={false}
                  width={44}
                  tickFormatter={(v: number) => formatMs(v)}
                />
                <Tooltip content={<TrafficTooltip />} />
                <Line type="monotone" dataKey="p95OrNull" stroke="hsl(var(--status-warning))" strokeWidth={2} dot={false} connectNulls={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </div>
  )
}
