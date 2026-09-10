'use client'

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Skeleton } from '@/components/ui/skeleton'
import { MetricInfo } from './MetricInfo'
import type { TimeseriesPoint } from '@/app/hooks/use-health-metrics'

function formatBucketLabel(iso: string, range: string): string {
  const date = new Date(iso)
  if (range === '1h') return date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
  if (range === '24h') return date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  const point = payload[0]?.payload
  return (
    <div className="bg-popover border text-popover-foreground rounded p-3 text-sm space-y-1">
      <p className="font-semibold">{label}</p>
      <div className="flex items-center gap-2">
        <span className="text-muted-foreground">Requests:</span>
        <span className="font-medium">{point?.requestCount?.toLocaleString() ?? 0}</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-muted-foreground">5xx errors:</span>
        <span className={`font-medium ${point?.serverErrorCount > 0 ? 'text-status-danger' : ''}`}>
          {point?.serverErrorCount?.toLocaleString() ?? 0}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-muted-foreground">p95 latency:</span>
        <span className="font-medium">{point?.p95 ?? 0}ms</span>
      </div>
    </div>
  )
}

export function HealthTrendChart({
  data,
  range,
  isLoading,
}: {
  data?: TimeseriesPoint[]
  range: string
  isLoading: boolean
}) {
  if (isLoading || !data) {
    return (
      <div className="w-full rounded border bg-card p-4 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <Skeleton className="h-4 w-48" />
          <div className="flex items-center gap-3">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-3 w-16" />
          </div>
        </div>
        <Skeleton className="h-[260px] w-full rounded" />
      </div>
    )
  }

  const chartData = data.map((d) => ({ ...d, label: formatBucketLabel(d.bucketStart, range) }))
  const hasTraffic = chartData.some((d) => d.requestCount > 0)

  return (
    <div className="w-full rounded border bg-card p-4 sm:p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-foreground flex items-center gap-1">
          Request volume &amp; error rate
          <MetricInfo label="Request volume and error rate">
            Two lines, two different scales overlaid on one chart: Requests (left axis) is total traffic per bucket;
            5xx errors (right axis) is server-error count per bucket, always a much smaller number. They don't share
            a scale — compare shape and timing between them, not the raw heights.
          </MetricInfo>
        </h3>
        <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-primary" /> Requests
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-status-danger" /> 5xx errors
          </span>
        </div>
      </div>
      {!hasTraffic ? (
        <div className="h-64 flex items-center justify-center text-sm text-muted-foreground">
          No traffic recorded in this window.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={chartData} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
            <defs>
              <linearGradient id="healthRequests" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.35} />
                <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11 }}
              className="fill-muted-foreground"
              tickLine={false}
              axisLine={false}
              minTickGap={24}
            />
            <YAxis
              yAxisId="requests"
              tick={{ fontSize: 11 }}
              className="fill-muted-foreground"
              tickLine={false}
              axisLine={false}
              width={40}
            />
            <YAxis
              yAxisId="errors"
              orientation="right"
              tick={{ fontSize: 11 }}
              className="fill-muted-foreground"
              tickLine={false}
              axisLine={false}
              width={30}
              allowDecimals={false}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              yAxisId="requests"
              type="monotone"
              dataKey="requestCount"
              stroke="hsl(var(--primary))"
              strokeWidth={2}
              fill="url(#healthRequests)"
            />
            <Area
              yAxisId="errors"
              type="monotone"
              dataKey="serverErrorCount"
              stroke="hsl(var(--status-danger))"
              strokeWidth={2}
              fill="hsl(var(--status-danger))"
              fillOpacity={0.12}
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
