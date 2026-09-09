'use client'

import { Fragment, useMemo, useState } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { HealthStatusBadge, HEALTH_CONFIG, healthRank } from './HealthStatusBadge'
import type { EndpointHealthRow, RecentErrorRow } from '@/app/hooks/use-health-metrics'
import { RecentErrorsList } from './RecentErrorsList'
import { StatTile } from './StatTile'
import { cn } from '@/lib/utils'

type SortKey = 'severity' | 'count' | 'p95'

function formatMs(ms: number): string {
  return ms >= 1000 ? `${(ms / 1000).toFixed(1)}s` : `${ms}ms`
}

function EndpointDetail({ endpoint, recentErrors }: { endpoint: EndpointHealthRow; recentErrors: RecentErrorRow[] }) {
  const scoped = recentErrors.filter((e) => e.route === endpoint.route)
  const stateConfig = HEALTH_CONFIG[endpoint.state] ?? HEALTH_CONFIG.healthy
  const ReasonIcon = stateConfig.icon
  const errorRate = endpoint.count ? (endpoint.serverErrorCount / endpoint.count) * 100 : 0

  return (
    <div className="px-4 py-5 sm:px-6 bg-muted/10 border-t space-y-5">
      {/* lg:, not sm: — a global rule in app/globals.css force-locks any
          element carrying the literal `grid-cols-2` class to 2 columns below
          768px `!important`, which silently defeats `sm:grid-cols-4` between
          640-768px. Jumping straight to `lg:` keeps every breakpoint's actual
          rendered column count matching what this file declares. */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        <StatTile
          label="p50 / p95 / p99"
          value={`${formatMs(endpoint.p50)} / ${formatMs(endpoint.p95)} / ${formatMs(endpoint.p99)}`}
        />
        <StatTile
          label="Error rate"
          value={`${errorRate.toFixed(1)}%`}
          sub={`${endpoint.serverErrorCount.toLocaleString()} of ${endpoint.count.toLocaleString()} requests`}
          tone={endpoint.serverErrorCount > 0 ? 'critical' : 'neutral'}
        />
        <StatTile
          label="Timeouts"
          value={endpoint.timeoutCount.toLocaleString()}
          tone={endpoint.timeoutCount > 0 ? 'warning' : 'neutral'}
        />
        <StatTile label="Class budget" value={endpoint.class} capitalize />
      </div>

      {endpoint.reasons.length > 0 && (
        <div className={cn('rounded-lg border px-3.5 py-3', stateConfig.className)}>
          <div className="flex items-center gap-1.5 text-xs font-semibold">
            <ReasonIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Why it's {endpoint.state}
          </div>
          <ul className="mt-1.5 space-y-1 pl-5 text-xs list-disc marker:opacity-60">
            {endpoint.reasons.map((reason, i) => (
              <li key={i} className="opacity-90">
                {reason}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div>
        <div className="mb-2 flex items-center gap-2">
          <p className="text-xs font-semibold text-secondary-foreground">Recent errors</p>
          {scoped.length > 0 && (
            <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium tabular-nums text-muted-foreground">
              {scoped.length}
            </span>
          )}
        </div>
        <RecentErrorsList errors={scoped} emptyLabel="No recent errors on this endpoint." compact />
      </div>
    </div>
  )
}

export function EndpointHealthTable({
  endpoints,
  recentErrors,
  isLoading,
  domainFilter,
}: {
  endpoints?: EndpointHealthRow[]
  recentErrors: RecentErrorRow[]
  isLoading: boolean
  domainFilter: string | null
}) {
  const [sortKey, setSortKey] = useState<SortKey>('severity')
  const [expandedKey, setExpandedKey] = useState<string | null>(null)

  const rows = useMemo(() => {
    const filtered = (endpoints ?? []).filter((e) => !domainFilter || e.class === domainFilter)
    const sorted = [...filtered]
    if (sortKey === 'severity') {
      sorted.sort((a, b) => healthRank(b.state) - healthRank(a.state) || b.count - a.count)
    } else if (sortKey === 'count') {
      sorted.sort((a, b) => b.count - a.count)
    } else {
      sorted.sort((a, b) => b.p95 - a.p95)
    }
    return sorted
  }, [endpoints, domainFilter, sortKey])

  if (isLoading) {
    return (
      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b">
          <Skeleton className="h-4 w-20" />
          <div className="flex items-center gap-1">
            <Skeleton className="h-6 w-16 rounded-md" />
            <Skeleton className="h-6 w-14 rounded-md" />
            <Skeleton className="h-6 w-14 rounded-md" />
          </div>
        </div>

        {/* Desktop: mirrors the real table's column layout exactly. */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-muted-foreground border-b">
                <th className="px-6 py-2.5 font-medium">Endpoint</th>
                <th className="px-3 py-2.5 font-medium">Status</th>
                <th className="px-3 py-2.5 font-medium text-right">Requests</th>
                <th className="px-3 py-2.5 font-medium text-right">Errors</th>
                <th className="px-3 py-2.5 font-medium text-right">p95</th>
                <th className="px-6 py-2.5 font-medium w-8" />
              </tr>
            </thead>
            <tbody>
              {[...Array(5)].map((_, i) => (
                <tr key={i} className="border-b last:border-b-0">
                  <td className="px-6 py-3">
                    <Skeleton className="h-3.5 w-40" />
                  </td>
                  <td className="px-3 py-3">
                    <Skeleton className="h-5 w-16 rounded-full" />
                  </td>
                  <td className="px-3 py-3 text-right">
                    <Skeleton className="h-3.5 w-10 ml-auto" />
                  </td>
                  <td className="px-3 py-3 text-right">
                    <Skeleton className="h-3.5 w-6 ml-auto" />
                  </td>
                  <td className="px-3 py-3 text-right">
                    <Skeleton className="h-3.5 w-10 ml-auto" />
                  </td>
                  <td className="px-6 py-3">
                    <Skeleton className="h-4 w-4" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile: mirrors the real stacked-card layout. */}
        <div className="sm:hidden divide-y">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="px-4 py-3 flex flex-col gap-2">
              <div className="flex items-start justify-between gap-2">
                <Skeleton className="h-3.5 w-2/3" />
                <Skeleton className="h-4 w-4 shrink-0" />
              </div>
              <div className="flex items-center justify-between gap-2">
                <Skeleton className="h-5 w-16 rounded-full" />
                <Skeleton className="h-3 w-20" />
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
      <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b">
        <h3 className="text-sm font-semibold text-secondary-foreground">
          Endpoints{domainFilter && <span className="text-muted-foreground font-normal capitalize"> · {domainFilter}</span>}
        </h3>
        <div className="flex items-center gap-1 text-xs">
          {(['severity', 'count', 'p95'] as SortKey[]).map((key) => (
            <button
              key={key}
              onClick={() => setSortKey(key)}
              className={cn(
                'px-2.5 py-1 rounded-md transition-colors',
                sortKey === key
                  ? 'bg-primary/10 text-primary font-medium'
                  : 'text-muted-foreground hover:bg-muted/50',
              )}
            >
              {key === 'severity' ? 'Severity' : key === 'count' ? 'Traffic' : 'Latency'}
            </button>
          ))}
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="px-4 sm:px-6 py-8 text-sm text-muted-foreground text-center">
          No endpoints matched this filter in the selected window.
        </p>
      ) : (
        <>
          {/* Desktop: table. Hidden below sm to avoid a horizontally-cramped, hard-to-read table on phones. */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-muted-foreground border-b">
                  <th className="px-6 py-2.5 font-medium">Endpoint</th>
                  <th className="px-3 py-2.5 font-medium">Status</th>
                  <th className="px-3 py-2.5 font-medium text-right">Requests</th>
                  <th className="px-3 py-2.5 font-medium text-right">Errors</th>
                  <th className="px-3 py-2.5 font-medium text-right">p95</th>
                  <th className="px-6 py-2.5 font-medium w-8" />
                </tr>
              </thead>
              <tbody>
                {rows.map((ep) => {
                  const key = `${ep.method} ${ep.route}`
                  const isOpen = expandedKey === key
                  const toggle = () => setExpandedKey(isOpen ? null : key)
                  const isBad = ep.state === 'unhealthy' || ep.state === 'down'
                  const isSlow = ep.state === 'degraded'
                  return (
                    <Fragment key={key}>
                      <tr
                        onClick={toggle}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            toggle()
                          }
                        }}
                        tabIndex={0}
                        role="button"
                        aria-expanded={isOpen}
                        className={cn(
                          'border-b last:border-b-0 cursor-pointer transition-colors hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary',
                          isOpen && 'bg-muted/20',
                          !isOpen && isBad && 'bg-status-danger/5',
                          !isOpen && isSlow && 'bg-status-warning/5',
                        )}
                      >
                        <td className="px-6 py-3 font-mono text-xs">
                          <span className="text-muted-foreground mr-1.5">{ep.method}</span>
                          <span className="text-secondary-foreground">{ep.route}</span>
                        </td>
                        <td className="px-3 py-3">
                          <HealthStatusBadge state={ep.state} size="sm" />
                        </td>
                        <td className="px-3 py-3 text-right tabular-nums">{ep.count.toLocaleString()}</td>
                        <td className="px-3 py-3 text-right tabular-nums">
                          {ep.serverErrorCount > 0 ? (
                            <span className="text-status-danger font-medium">{ep.serverErrorCount}</span>
                          ) : (
                            <span className="text-muted-foreground">0</span>
                          )}
                        </td>
                        <td className="px-3 py-3 text-right tabular-nums">{formatMs(ep.p95)}</td>
                        <td className="px-6 py-3 text-muted-foreground">
                          {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                        </td>
                      </tr>
                      {isOpen && (
                        <tr>
                          <td colSpan={6} className="p-0">
                            <EndpointDetail endpoint={ep} recentErrors={recentErrors} />
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile: stacked cards — a table this dense breaks below sm. */}
          <div className="sm:hidden divide-y">
            {rows.map((ep) => {
              const key = `${ep.method} ${ep.route}`
              const isOpen = expandedKey === key
              const isBad = ep.state === 'unhealthy' || ep.state === 'down'
              const isSlow = ep.state === 'degraded'
              return (
                <div key={key} className={cn(isBad && 'bg-status-danger/5', isSlow && 'bg-status-warning/5')}>
                  <button
                    type="button"
                    onClick={() => setExpandedKey(isOpen ? null : key)}
                    className="w-full text-left px-4 py-3 flex flex-col gap-2 active:bg-muted/30"
                    aria-expanded={isOpen}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-mono text-xs break-all">
                        <span className="text-muted-foreground mr-1">{ep.method}</span>
                        <span className="text-secondary-foreground">{ep.route}</span>
                      </span>
                      {isOpen ? (
                        <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                      ) : (
                        <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <HealthStatusBadge state={ep.state} size="sm" />
                      <div className="flex items-center gap-3 text-xs text-muted-foreground tabular-nums">
                        <span>{ep.count.toLocaleString()} req</span>
                        <span>{formatMs(ep.p95)}</span>
                        {ep.serverErrorCount > 0 && (
                          <span className="text-status-danger font-medium">{ep.serverErrorCount} err</span>
                        )}
                      </div>
                    </div>
                  </button>
                  {isOpen && <EndpointDetail endpoint={ep} recentErrors={recentErrors} />}
                </div>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
