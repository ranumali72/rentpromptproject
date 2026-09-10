'use client'

import { Fragment, useEffect, useMemo, useState } from 'react'
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { HealthStatusBadge, HEALTH_CONFIG, healthRank } from './HealthStatusBadge'
import { DOMAIN_LABELS } from './ServiceStatusStrip'
import type { EndpointHealthRow, RecentErrorRow } from '@/app/hooks/use-health-metrics'
import { RecentErrorsList } from './RecentErrorsList'
import { StatTile } from './StatTile'
import { MetricInfo } from './MetricInfo'
import { cn } from '@/lib/utils'

type SortKey = 'severity' | 'count' | 'p95'

/** Client-side pagination, not server-side — the full endpoint list is already fetched in one call alongside the rest of the dashboard payload (timeseries, dependencies, providers), so paging through it here is instant with no extra network round trip. Revisit if the route catalog ever grows large enough to make the FULL list itself an expensive payload, not just an expensive render. */
const PAGE_SIZE = 20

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
          info="Response time percentiles for this endpoint specifically. p50 is typical; p95 is what a real user in the slow tail waited; p99 is the worst-case most requests never see."
        />
        <StatTile
          label="Error rate"
          value={`${errorRate.toFixed(1)}%`}
          sub={`${endpoint.serverErrorCount.toLocaleString()} of ${endpoint.count.toLocaleString()} requests`}
          tone={endpoint.serverErrorCount > 0 ? 'critical' : 'neutral'}
          info="Share of this endpoint's requests that returned a 5xx server error, judged against its class budget below."
        />
        <StatTile
          label="Timeouts"
          value={endpoint.timeoutCount.toLocaleString()}
          tone={endpoint.timeoutCount > 0 ? 'warning' : 'neutral'}
          info="Requests that hit the outbound timeout before a response came back — the request failed to even get an answer, not just a slow one."
        />
        <StatTile
          label="Class budget"
          value={DOMAIN_LABELS[endpoint.class] ?? endpoint.class}
          info="Which latency/error-rate bar this route is judged against — a payment endpoint and a plain read have different budgets, since a slow payment matters more than a slow listing page."
        />
      </div>

      {endpoint.reasons.length > 0 && (
        <div className={cn('rounded border px-3.5 py-3', stateConfig.className)}>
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
          <p className="text-xs font-semibold text-foreground">Recent errors</p>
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
  onDomainFilterChange,
}: {
  endpoints?: EndpointHealthRow[]
  recentErrors: RecentErrorRow[]
  isLoading: boolean
  domainFilter: string | null
  /** Lets this table's own filter dropdown drive the SAME selection the Service status cards above set — so either control works and they never fall out of sync. Optional: omitting it just hides the dropdown (falls back to domainFilter being read-only here). */
  onDomainFilterChange?: (domain: string | null) => void
}) {
  const [sortKey, setSortKey] = useState<SortKey>('severity')
  const [expandedKey, setExpandedKey] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState<string | null>(null)
  const [page, setPage] = useState(1)

  // Only domains that actually have traffic this window — matching what
  // Service status shows above, so this dropdown never offers a choice that
  // would just return an empty table with no explanation.
  const availableDomains = useMemo(() => {
    const set = new Set((endpoints ?? []).map((e) => e.class))
    // Alphabetical, except 'default' ("Other") always sorts last — it's the
    // catch-all for anything unclassified, not a real domain to browse
    // alongside the rest.
    return Array.from(set).sort((a, b) => {
      if (a === 'default') return 1
      if (b === 'default') return -1
      return (DOMAIN_LABELS[a] ?? a).localeCompare(DOMAIN_LABELS[b] ?? b)
    })
  }, [endpoints])

  const rows = useMemo(() => {
    const filtered = (endpoints ?? []).filter((e) => {
      const matchDomain = !domainFilter || e.class === domainFilter
      const matchStatus = !statusFilter || e.state === statusFilter
      return matchDomain && matchStatus
    })
    const sorted = [...filtered]
    if (sortKey === 'severity') {
      sorted.sort((a, b) => healthRank(b.state) - healthRank(a.state) || b.count - a.count)
    } else if (sortKey === 'count') {
      sorted.sort((a, b) => b.count - a.count)
    } else {
      sorted.sort((a, b) => b.p95 - a.p95)
    }
    return sorted
  }, [endpoints, domainFilter, statusFilter, sortKey])

  // A filter/sort change can easily land the current page past the end of
  // the new (usually shorter) result set — reset rather than show a blank
  // "page 4 of 1" state.
  useEffect(() => setPage(1), [domainFilter, statusFilter, sortKey])

  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE))
  const pagedRows = useMemo(
    () => rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [rows, page],
  )

  if (isLoading) {
    return (
      <div className="rounded border bg-card overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b">
          <Skeleton className="h-4 w-20" />
          <div className="flex items-center gap-1">
            <Skeleton className="h-6 w-16 rounded" />
            <Skeleton className="h-6 w-14 rounded" />
            <Skeleton className="h-6 w-14 rounded" />
          </div>
        </div>

        {/* Desktop: mirrors the real table's column layout exactly. */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/30">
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
    <div className="rounded border bg-card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b">
        <h3 className="text-sm font-semibold text-foreground">
          API Endpoints Health{domainFilter && <span className="text-muted-foreground font-normal"> · {DOMAIN_LABELS[domainFilter] ?? domainFilter}</span>}
        </h3>
        <div className="flex items-center gap-2 text-xs">
          {onDomainFilterChange && availableDomains.length > 1 && (
            <Select
              value={domainFilter ?? 'all'}
              onValueChange={(v) => onDomainFilterChange(v === 'all' ? null : v)}
            >
              <SelectTrigger className="h-7 w-[140px] text-xs">
                <SelectValue placeholder="All" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                {availableDomains.map((d) => (
                  <SelectItem key={d} value={d}>
                    {DOMAIN_LABELS[d] ?? d}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <Select
            value={statusFilter ?? 'all'}
            onValueChange={(v) => setStatusFilter(v === 'all' ? null : v)}
          >
            <SelectTrigger className="h-7 w-[130px] text-xs">
              <SelectValue placeholder="Status: All" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Status: All</SelectItem>
              <SelectItem value="healthy">Healthy</SelectItem>
              <SelectItem value="degraded">Degraded</SelectItem>
              <SelectItem value="unhealthy">Unhealthy</SelectItem>
              <SelectItem value="down">Down</SelectItem>
            </SelectContent>
          </Select>
          {(['severity', 'count', 'p95'] as SortKey[]).map((key) => (
            <button
              key={key}
              onClick={() => setSortKey(key)}
              className={cn(
                'px-2.5 py-1 rounded transition-colors',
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
              <thead className="bg-muted/30">
                <tr className="text-left text-xs text-muted-foreground border-b">
                  <th className="px-6 py-2.5 font-medium">Endpoint</th>
                  <th className="px-3 py-2.5 font-medium">
                    <span className="inline-flex items-center gap-1">
                      Status
                      <MetricInfo label="Status">
                        The endpoint's health status, based on whether it is failing its latency or error rate budgets. Click a row to see the exact reason.
                      </MetricInfo>
                    </span>
                  </th>
                  <th className="px-3 py-2.5 font-medium text-right">Requests</th>
                  <th className="px-3 py-2.5 font-medium text-right">
                    <span className="inline-flex items-center gap-1">
                      Errors
                      <MetricInfo label="Errors">Number of 5xx server crashes. (We don't count 4xx errors like bad inputs or missing logins, since those aren't server failures).</MetricInfo>
                    </span>
                  </th>
                  <th className="px-3 py-2.5 font-medium text-right">
                    <span className="inline-flex items-center gap-1">
                      p95
                      <MetricInfo label="p95">95% of the requests to this endpoint were faster than this response time.</MetricInfo>
                    </span>
                  </th>
                  <th className="px-6 py-2.5 font-medium w-8" />
                </tr>
              </thead>
              <tbody>
                {pagedRows.map((ep) => {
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
                          <span className="text-foreground">{ep.route}</span>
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
            {pagedRows.map((ep) => {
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
                        <span className="text-foreground">{ep.route}</span>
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

          {totalPages > 1 && (
            <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3 border-t">
              <p className="text-[11px] text-muted-foreground">
                Page {page} of {totalPages} — {rows.length.toLocaleString()} endpoint{rows.length === 1 ? '' : 's'}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className="inline-flex items-center gap-1 rounded border px-2 py-1 text-xs text-foreground hover:bg-muted/40 disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <ChevronLeft className="h-3 w-3" /> Prev
                </button>
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page >= totalPages}
                  className="inline-flex items-center gap-1 rounded border px-2 py-1 text-xs text-foreground hover:bg-muted/40 disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Next <ChevronRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
