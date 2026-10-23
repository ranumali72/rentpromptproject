'use client'

import { useState } from 'react'
import { AlertTriangle, TrendingDown, ChevronDown, ChevronRight } from 'lucide-react'
import type { EndpointHealthRow, HealthMetricsResponse } from '@/app/hooks/use-health-metrics'
import { HealthStatusBadge } from './HealthStatusBadge'
import { RouteSourceBadge } from './RouteSourceBadge'
import { describeRoute } from './routeSource'
import { Timestamp } from './Timestamp'
import { cn } from '@/lib/utils'
import { formatMs } from './format'

/** Method + route as visitors know it (no internal /web marker) with the system badge; the raw key stays in the tooltip. */
function RouteLine({ route, method }: { route: string; method: string }) {
  return (
    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
      <RouteSourceBadge route={route} method={method} />
      <span className="font-mono text-xs break-all" title={`Route key: ${route}`}>
        <span className="text-muted-foreground mr-1">{method}</span>
        <span className="text-foreground">{describeRoute(route, method).displayRoute}</span>
      </span>
    </span>
  )
}

function CriticalFixCard({ ep, slowRequests }: { ep: any; slowRequests: any[] }) {
  const [isOpen, setIsOpen] = useState(false)
  const recentForEp = slowRequests.filter((r) => r.route === ep.route && r.method === ep.method)
  const hasDetails = (ep.reasons && ep.reasons.length > 0) || recentForEp.length > 0

  return (
    <li className="rounded border bg-card/50 flex flex-col overflow-hidden transition-colors">
      <button
        type="button"
        onClick={() => hasDetails && setIsOpen(!isOpen)}
        disabled={!hasDetails}
        className={cn(
          'flex items-center justify-between p-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white w-full',
          hasDetails ? 'hover:bg-muted/30 cursor-pointer' : 'cursor-default'
        )}
      >
        <div className="flex flex-col gap-1.5 min-w-0 pr-2">
          <RouteLine route={ep.route} method={ep.method} />
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <HealthStatusBadge state={ep.state as any} size="sm" />
          {hasDetails && (
            isOpen ? <ChevronDown className="h-4 w-4 text-muted-foreground" /> : <ChevronRight className="h-4 w-4 text-muted-foreground" />
          )}
        </div>
      </button>

      {isOpen && hasDetails && (
        <div className="p-3 pt-0 border-t border-border/50 bg-muted/5 space-y-2 mt-1">
          {ep.reasons && ep.reasons.length > 0 && (
            <p className="text-[11px] text-muted-foreground bg-muted/30 px-2 py-1.5 rounded line-clamp-2">
              {ep.reasons[0]}
            </p>
          )}
          {recentForEp.length > 0 && (
            <div className="space-y-1.5 pt-1">
              <p className="text-[9px] font-medium uppercase tracking-wide text-muted-foreground">Recent Slow Hits</p>
              {recentForEp.slice(0, 3).map((req, i) => (
                <div key={i} className="flex items-center justify-between text-[10px] bg-background/50 rounded px-1.5 py-1">
                  <div className="flex items-center gap-2">
                    <span className="text-status-warning font-mono">{formatMs(req.durationMs)}</span>
                    {req.requestId && (
                      <span className="text-muted-foreground font-mono truncate max-w-[100px]" title={req.requestId}>
                        req:{req.requestId}
                      </span>
                    )}
                  </div>
                  <Timestamp value={req.at} className="items-end text-right text-muted-foreground whitespace-nowrap" />
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </li>
  )
}

function OptimizationCandidateCard({ ep, slowRequests }: { ep: any; slowRequests: any[] }) {
  const [isOpen, setIsOpen] = useState(false)
  const recentForEp = slowRequests.filter((r) => r.route === ep.route && r.method === ep.method)
  const hasDetails = recentForEp.length > 0

  return (
    <li className="rounded border bg-card/50 flex flex-col overflow-hidden transition-colors">
      <button
        type="button"
        onClick={() => hasDetails && setIsOpen(!isOpen)}
        disabled={!hasDetails}
        className={cn(
          'flex items-start justify-between p-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white w-full',
          hasDetails ? 'hover:bg-muted/30 cursor-pointer' : 'cursor-default'
        )}
      >
        <div className="flex flex-col gap-1 min-w-0 pr-2">
          <RouteLine route={ep.route} method={ep.method} />
          <div className="flex items-center gap-2 text-[11px] text-muted-foreground mt-1">
            <span>{ep.count.toLocaleString()} requests</span>
            <span>p99: {formatMs(ep.p99)}</span>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1.5 shrink-0">
          <span className="text-xs font-medium tabular-nums bg-muted/50 px-2 py-0.5 rounded">
            p95: {formatMs(ep.p95)}
          </span>
          {hasDetails && (
            <div className="mt-1 flex items-center justify-end">
              {isOpen ? <ChevronDown className="h-4 w-4 text-muted-foreground" /> : <ChevronRight className="h-4 w-4 text-muted-foreground" />}
            </div>
          )}
        </div>
      </button>

      {isOpen && hasDetails && (
        <div className="p-3 pt-2 border-t border-border/50 bg-muted/5">
          <div className="space-y-1.5">
            <p className="text-[9px] font-medium uppercase tracking-wide text-muted-foreground">Recent Slow Hits</p>
            {recentForEp.slice(0, 3).map((req, i) => (
              <div key={i} className="flex items-center justify-between text-[10px] bg-background/50 rounded px-1.5 py-1">
                <div className="flex items-center gap-2">
                  <span className="text-status-warning font-mono">{formatMs(req.durationMs)}</span>
                  {req.requestId && (
                    <span className="text-muted-foreground font-mono truncate max-w-[100px]" title={req.requestId}>
                      req:{req.requestId}
                    </span>
                  )}
                </div>
                <Timestamp value={req.at} className="items-end text-right text-muted-foreground whitespace-nowrap" />
              </div>
            ))}
          </div>
        </div>
      )}
    </li>
  )
}

export function HealthActionItems({
  data,
}: {
  data?: HealthMetricsResponse
}) {
  if (!data) return null

  const unhealthy = data.unhealthyEndpoints ?? []
  const slowest = data.slowestEndpoints ?? []
  const slowRequests = data.recentSlowRequests ?? []

  if (unhealthy.length === 0 && slowest.length === 0) {
    return null
  }

  return (
    <div className="rounded-xl border border-border bg-card/40 backdrop-blur-md shadow-sm overflow-hidden mb-6">
      <div className="bg-muted/30 px-5 py-3 border-b flex items-center gap-2">
        <AlertTriangle className="h-4 w-4 text-status-warning" />
        <h3 className="text-sm font-semibold text-foreground">Action Items</h3>
        <span className="text-xs text-muted-foreground ml-2">
          Endpoints needing attention based on the selected time range.
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x">
        {/* Unhealthy Endpoints Column */}
        <div className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <h4 className="text-sm font-medium text-foreground">Unhealthy Endpoints</h4>
            <span className="bg-status-danger/10 text-status-danger text-[10px] font-bold px-2 py-0.5 rounded-full">
              {unhealthy.length}
            </span>
          </div>
          <p className="text-xs text-muted-foreground mb-4">
            These endpoints are currently failing their latency or error budgets.
          </p>

          {unhealthy.length === 0 ? (
            <div className="text-xs text-muted-foreground italic py-2">No critical issues!</div>
          ) : (
            <ul className="space-y-3">
              {unhealthy.slice(0, 5).map((ep) => (
                <CriticalFixCard key={`${ep.method}-${ep.route}`} ep={ep} slowRequests={slowRequests} />
              ))}
            </ul>
          )}
        </div>

        {/* Slowest Endpoints Column */}
        <div className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <h4 className="text-sm font-medium text-foreground flex items-center gap-1.5">
              <TrendingDown className="h-4 w-4 text-status-warning" />
              Slowest Endpoints
            </h4>
          </div>
          <p className="text-xs text-muted-foreground mb-4">
            The slowest endpoints across the platform. Good targets for refactoring.
          </p>

          {slowest.length === 0 ? (
            <div className="text-xs text-muted-foreground italic py-2">No data available.</div>
          ) : (
            <ul className="space-y-3">
              {slowest.slice(0, 5).map((ep) => (
                <OptimizationCandidateCard key={`${ep.method}-${ep.route}`} ep={ep} slowRequests={slowRequests} />
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
