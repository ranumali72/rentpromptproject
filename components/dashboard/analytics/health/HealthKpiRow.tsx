'use client'

import { Activity, AlertCircle, Clock, Timer } from 'lucide-react'
import type { HealthMetricsResponse } from '@/app/hooks/use-health-metrics'
import { HealthStatusBadge } from './HealthStatusBadge'
import { MetricInfo } from './MetricInfo'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

function overallP95(endpoints: HealthMetricsResponse['endpoints']): number {
  if (endpoints.length === 0) return 0
  return Math.max(...endpoints.map((e) => e.p95))
}

export function HealthKpiRow({
  data,
  isLoading,
}: {
  data?: HealthMetricsResponse
  isLoading: boolean
}) {
  if (isLoading || !data) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="rounded-xl border bg-card/40 p-5 backdrop-blur-md">
            <div className="flex items-center justify-between mb-4">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-8 rounded-full" />
            </div>
            <Skeleton className="h-8 w-20 mb-1" />
            <Skeleton className="h-3 w-32" />
          </div>
        ))}
      </div>
    )
  }

  const { totals, endpoints, status } = data
  const p95 = overallP95(endpoints)

  // 'alert' surfaces a tile as the thing to look at first — a colored left
  // accent and tinted background, not just a small icon badge, so a real
  // problem is visible without reading every number on the row.
  const errorAlert = totals.serverErrorRate > 0.05 ? 'critical' : totals.serverErrorRate > 0.01 ? 'warning' : null
  const p95Alert = p95 > 2000 ? 'critical' : p95 > 500 ? 'warning' : null
  const statusAlert = status === 'down' || status === 'unhealthy' ? 'critical' : status === 'degraded' ? 'warning' : null

  const tiles = [
    {
      id: 'status',
      title: 'Platform status',
      icon: Activity,
      alert: statusAlert,
      color: 'bg-muted text-muted-foreground',
      content: <HealthStatusBadge state={status} size="lg" />,
      info: 'The worst state across every endpoint below, each judged against its own latency/error budget for its class (payment, AI generation, and a plain read all have different bars). One slow or failing endpoint is enough to turn this Degraded or Unhealthy.',
    },
    {
      id: 'requests',
      title: 'Request volume',
      icon: Timer,
      alert: null,
      color: 'bg-muted text-muted-foreground',
      content: (
        <h2 className="text-2xl font-bold text-foreground tabular-nums">
          {totals.requestCount.toLocaleString()}
        </h2>
      ),
      info: 'Total requests across every tracked endpoint in the selected time range.',
    },
    {
      id: 'errors',
      title: 'Error rate',
      icon: AlertCircle,
      alert: errorAlert,
      color: errorAlert === 'critical' ? 'bg-status-danger/10 text-status-danger' : errorAlert === 'warning' ? 'bg-status-warning/10 text-status-warning' : 'bg-status-success/10 text-status-success',
      content: (
        <h2 className="text-2xl font-bold text-foreground tabular-nums">
          {(totals.serverErrorRate * 100).toFixed(2)}%
          <span className="text-sm font-normal text-muted-foreground ml-1.5">
            {totals.serverErrorCount.toLocaleString()} 5xx
          </span>
        </h2>
      ),
      info: 'Share of requests that returned a 5xx — a genuine platform failure, not a 4xx client mistake (bad input, not logged in, not found). Flagged at 1% (warning) and 5% (critical).',
    },
    {
      id: 'p95',
      title: 'Peak p95 latency',
      icon: Clock,
      alert: p95Alert,
      color: p95Alert === 'critical' ? 'bg-status-danger/10 text-status-danger' : p95Alert === 'warning' ? 'bg-status-warning/10 text-status-warning' : 'bg-status-success/10 text-status-success',
      content: (
        <h2 className="text-2xl font-bold text-foreground tabular-nums">
          {p95 >= 1000 ? `${(p95 / 1000).toFixed(1)}s` : `${p95}ms`}
        </h2>
      ),
      info: 'The single SLOWEST endpoint\'s p95 (95th percentile) response time — not an average across endpoints. p95 means 95% of that endpoint\'s requests were faster than this number. Flagged at 500ms (warning) and 2s (critical).',
    },
  ] as const

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
      {tiles.map((tile) => (
        <div
          key={tile.id}
          className={cn(
            'group relative overflow-hidden rounded-xl border bg-card/40 p-5 backdrop-blur-md transition-all duration-300 hover:bg-card/60 hover:-translate-y-0.5 hover:shadow-lg',
            tile.alert === 'critical' && 'border-status-danger/30 bg-status-danger/5 hover:border-status-danger/50 shadow-status-danger/5',
            tile.alert === 'warning' && 'border-status-warning/30 bg-status-warning/5 hover:border-status-warning/50 shadow-status-warning/5',
            !tile.alert && 'border-border/50 hover:border-primary/20 shadow-black/5',
          )}
        >
          <div className="flex items-center justify-between mb-4">
            <p className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors">
              {tile.title}
              <MetricInfo label={tile.title}>{tile.info}</MetricInfo>
            </p>
            <div className={cn(`p-2.5 rounded-full transition-colors`, tile.color, !tile.alert && 'group-hover:bg-primary/10 group-hover:text-primary')}>
              <tile.icon className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2">
            {tile.content}
          </div>
        </div>
      ))}
    </div>
  )
}
