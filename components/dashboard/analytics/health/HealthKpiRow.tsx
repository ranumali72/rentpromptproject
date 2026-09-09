'use client'

import { Activity, AlertCircle, Clock, Timer } from 'lucide-react'
import type { HealthMetricsResponse } from '@/app/hooks/use-health-metrics'
import { HealthStatusBadge } from './HealthStatusBadge'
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
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="rounded-xl border bg-card/50 p-5 shadow-sm border-l-4 border-l-border">
            <div className="flex items-center justify-between mb-2">
              <Skeleton className="h-3.5 w-20" />
              <Skeleton className="h-6 w-6 rounded-full" />
            </div>
            <Skeleton className="h-7 w-16" />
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
      color: 'bg-status-info/10 text-status-info',
      content: <HealthStatusBadge state={status} size="lg" />,
    },
    {
      id: 'requests',
      title: 'Request volume',
      icon: Timer,
      alert: null,
      color: 'bg-status-info/10 text-status-info',
      content: (
        <h2 className="text-2xl font-bold text-secondary-foreground tabular-nums">
          {totals.requestCount.toLocaleString()}
        </h2>
      ),
    },
    {
      id: 'errors',
      title: 'Error rate',
      icon: AlertCircle,
      alert: errorAlert,
      color: errorAlert === 'critical' ? 'bg-status-danger/10 text-status-danger' : errorAlert === 'warning' ? 'bg-status-warning/10 text-status-warning' : 'bg-status-success/10 text-status-success',
      content: (
        <h2 className="text-2xl font-bold text-secondary-foreground tabular-nums">
          {(totals.serverErrorRate * 100).toFixed(2)}%
          <span className="text-sm font-normal text-muted-foreground ml-1.5">
            {totals.serverErrorCount.toLocaleString()} 5xx
          </span>
        </h2>
      ),
    },
    {
      id: 'p95',
      title: 'Peak p95 latency',
      icon: Clock,
      alert: p95Alert,
      color: p95Alert === 'critical' ? 'bg-status-danger/10 text-status-danger' : p95Alert === 'warning' ? 'bg-status-warning/10 text-status-warning' : 'bg-status-success/10 text-status-success',
      content: (
        <h2 className="text-2xl font-bold text-secondary-foreground tabular-nums">
          {p95 >= 1000 ? `${(p95 / 1000).toFixed(1)}s` : `${p95}ms`}
        </h2>
      ),
    },
  ] as const

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {tiles.map((tile) => (
        <div
          key={tile.id}
          className={cn(
            'relative overflow-hidden rounded-xl border bg-card/50 p-5 shadow-sm backdrop-blur-sm transition-colors border-l-4',
            tile.alert === 'critical' && 'border-l-status-danger bg-status-danger/5',
            tile.alert === 'warning' && 'border-l-status-warning bg-status-warning/5',
            !tile.alert && 'border-l-border',
          )}
        >
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-medium text-muted-foreground">{tile.title}</p>
            <div className={`p-1.5 rounded-full ${tile.color}`}>
              <tile.icon className="h-3.5 w-3.5" />
            </div>
          </div>
          {tile.content}
        </div>
      ))}
    </div>
  )
}
