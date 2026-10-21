'use client'

import { Fragment, useMemo } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronDown, ChevronRight, ExternalLink } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { HealthStatusBadge, HEALTH_CONFIG, healthRank } from './HealthStatusBadge'
import { DOMAIN_LABELS } from './ServiceStatusStrip'
import type { EndpointHealthRow } from '@/app/hooks/use-health-metrics'
import { useHealthErrors } from '@/app/hooks/use-health-errors'
import { StatTile } from './StatTile'
import { MetricInfo } from './MetricInfo'
import { FilterTextInput, Pager } from './FilterControls'
import { formatMs, formatPct, statusColor } from './format'
import { RouteSourceBadge } from './RouteSourceBadge'
import { describeRoute } from './routeSource'
import { Timestamp } from './Timestamp'
import { RANGE_PHRASE, type HealthDashboardRange } from './healthRange'
import { parsePage, useDebouncedUrlText, useHealthUrlState } from './useHealthUrlState'
import { cn } from '@/lib/utils'

type SortKey = 'severity' | 'count' | 'errorRate' | 'p50' | 'p95' | 'p99' | 'max'
const SORT_KEYS: SortKey[] = ['severity', 'count', 'errorRate', 'p50', 'p95', 'p99', 'max']
const SORT_LABELS: Record<SortKey, string> = {
  severity: 'Severity',
  count: 'Requests',
  errorRate: 'Error %',
  p50: 'p50',
  p95: 'p95',
  p99: 'p99',
  max: 'Max',
}

/** Client-side pagination — the full endpoint list already arrives with the rest of the dashboard payload. */
const PAGE_SIZE = 20

function errorRate(e: EndpointHealthRow): number {
  return e.count ? e.serverErrorCount / e.count : 0
}

function sortValue(e: EndpointHealthRow, key: SortKey): number {
  switch (key) {
    case 'count':
      return e.count
    case 'errorRate':
      return errorRate(e)
    case 'p50':
      return e.p50
    case 'p95':
      return e.p95
    case 'p99':
      return e.p99
    case 'max':
      return e.max ?? e.p99
    default:
      return healthRank(e.state)
  }
}

/**
 * Persisted error groups for exactly this method + route over the dashboard's
 * range — not the answering server's in-memory buffer, which only ever held
 * the last 50 errors of one instance.
 */
function EndpointRecentErrors({
  endpoint,
  errorsRange,
}: {
  endpoint: EndpointHealthRow
  errorsRange: '24h' | '7d' | '30d' | 'all'
}) {
  const url = useHealthUrlState()
  const { data, isPending, isError } = useHealthErrors({
    resolved: 'all',
    range: errorsRange,
    route: endpoint.route,
    method: endpoint.method,
    summary: true,
    limit: 20,
  })
  // `route` is a prefix filter server-side — keep only this exact route.
  const groups = (data?.groups ?? []).filter((g) => g.route === endpoint.route && g.method === endpoint.method)

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <p className="text-xs font-semibold text-foreground">Error groups {RANGE_PHRASE[errorsRange]}</p>
        {groups.length > 0 && (
          <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium tabular-nums text-muted-foreground">{groups.length}</span>
        )}
      </div>
      {isPending ? (
        <Skeleton className="h-12 w-full" />
      ) : isError ? (
        <p className="text-xs text-muted-foreground">Could not load error groups for this endpoint.</p>
      ) : groups.length === 0 ? (
        <p className="text-xs text-muted-foreground">No recorded errors on this endpoint {RANGE_PHRASE[errorsRange]}.</p>
      ) : (
        <ul className="space-y-2">
          {groups.map((g) => (
            <li key={g.id} className="rounded border bg-card/50 p-2.5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className={cn('font-semibold tabular-nums', statusColor(g.status))}>{g.status || 'Browser'}</span>
                    <span className="text-muted-foreground">{g.errorType}</span>
                    {g.resolved && <span className="text-status-success">Resolved</span>}
                    {g.regressedAt && <span className="text-status-danger font-medium">Regressed</span>}
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground break-words">{g.message}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {(g.countInRange ?? g.count).toLocaleString()}
                    {g.countInRangeCapped ? '+' : ''} in range · last seen <Timestamp value={g.lastSeenAt} variant="inline" />
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => url.set({ htab: 'errors', hrange: errorsRange, e_group: g.id })}
                  className="inline-flex shrink-0 items-center gap-1 text-xs text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
                >
                  Open <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function EndpointDetail({ endpoint, errorsRange }: { endpoint: EndpointHealthRow; errorsRange: '24h' | '7d' | '30d' | 'all' }) {
  const stateConfig = HEALTH_CONFIG[endpoint.state] ?? HEALTH_CONFIG.healthy
  const ReasonIcon = stateConfig.icon

  return (
    <div className="px-4 py-5 sm:px-6 bg-muted/10 border-t space-y-5">
      {/* lg:, not sm: — app/globals.css force-locks `grid-cols-2` below 768px. */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        <StatTile
          label="p50 / p95 / p99"
          value={`${formatMs(endpoint.p50)} / ${formatMs(endpoint.p95)} / ${formatMs(endpoint.p99)}`}
          info="Response time percentiles for this endpoint. p50 is typical; p95 is the slow tail a real user hit; p99 is the worst case most requests never see."
        />
        <StatTile
          label="Avg / max"
          value={`${formatMs(endpoint.avg)} / ${formatMs(endpoint.max)}`}
          info="Mean response time and the single slowest request in the range."
        />
        <StatTile
          label="5xx rate"
          value={formatPct(errorRate(endpoint))}
          sub={`${endpoint.serverErrorCount.toLocaleString()} of ${endpoint.count.toLocaleString()} requests`}
          tone={endpoint.serverErrorCount > 0 ? 'critical' : 'neutral'}
          info="Share of this endpoint's requests that returned a 5xx, judged against its class budget."
        />
        <StatTile
          label="Timeouts · class"
          value={`${endpoint.timeoutCount.toLocaleString()} · ${DOMAIN_LABELS[endpoint.class] ?? endpoint.class}`}
          tone={endpoint.timeoutCount > 0 ? 'warning' : 'neutral'}
          info="Requests that hit the outbound timeout, and which latency/error budget class this route is judged against."
        />
      </div>

      {endpoint.reasons.length > 0 && (
        <div className={cn('rounded border px-3.5 py-3', stateConfig.className)}>
          <div className="flex items-center gap-1.5 text-xs font-semibold">
            <ReasonIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Why it&apos;s {endpoint.state}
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

      <EndpointRecentErrors endpoint={endpoint} errorsRange={errorsRange} />
    </div>
  )
}

function SortHeader({
  k,
  sortKey,
  dir,
  onSort,
  info,
  align = 'right',
}: {
  k: SortKey
  sortKey: SortKey
  dir: 'asc' | 'desc'
  onSort: (k: SortKey) => void
  info?: string
  align?: 'left' | 'right'
}) {
  const active = sortKey === k
  const Icon = active ? (dir === 'asc' ? ArrowUp : ArrowDown) : ArrowUpDown
  return (
    <th
      scope="col"
      aria-sort={active ? (dir === 'asc' ? 'ascending' : 'descending') : 'none'}
      className={cn('px-3 py-2.5 font-medium', align === 'right' && 'text-right')}
    >
      <span className={cn('inline-flex items-center gap-1', align === 'right' && 'justify-end')}>
        <button
          type="button"
          onClick={() => onSort(k)}
          className={cn(
            'inline-flex items-center gap-1 rounded hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            active && 'text-foreground',
          )}
        >
          {SORT_LABELS[k]}
          <Icon className="h-3 w-3" aria-hidden="true" />
        </button>
        {info && <MetricInfo label={SORT_LABELS[k]}>{info}</MetricInfo>}
      </span>
    </th>
  )
}

export function EndpointHealthTable({
  endpoints,
  isLoading,
  domainFilter,
  onDomainFilterChange,
  errorsRange,
}: {
  endpoints?: EndpointHealthRow[]
  isLoading: boolean
  domainFilter: string | null
  onDomainFilterChange?: (domain: string | null) => void
  /** The Errors-API window matching the dashboard range (the Errors API has no 1h). */
  errorsRange: '24h' | '7d' | '30d' | 'all'
}) {
  const url = useHealthUrlState()
  const sortKey = (SORT_KEYS as string[]).includes(url.get('ep_sort') ?? '') ? (url.get('ep_sort') as SortKey) : 'severity'
  const dir: 'asc' | 'desc' = url.get('ep_dir') === 'asc' ? 'asc' : 'desc'
  const statusFilter = url.get('ep_state')
  const expandedKey = url.get('ep_open')
  const page = parsePage(url.get('ep_page'))
  const search = (url.get('ep_q') ?? '').trim().toLowerCase()
  const [searchText, setSearchText] = useDebouncedUrlText('ep_q', { ep_page: null }, 250)

  const availableDomains = useMemo(() => {
    const set = new Set((endpoints ?? []).map((e) => e.class))
    return Array.from(set).sort((a, b) => {
      if (a === 'default') return 1
      if (b === 'default') return -1
      return (DOMAIN_LABELS[a] ?? a).localeCompare(DOMAIN_LABELS[b] ?? b)
    })
  }, [endpoints])

  const rows = useMemo(() => {
    const filtered = (endpoints ?? []).filter(
      (e) =>
        (!domainFilter || e.class === domainFilter) &&
        (!statusFilter || e.state === statusFilter) &&
        (!search || `${e.method} ${e.route} ${describeRoute(e.route, e.method).displayRoute}`.toLowerCase().includes(search)),
    )
    const sign = dir === 'asc' ? 1 : -1
    return [...filtered].sort(
      (a, b) => sign * (sortValue(a, sortKey) - sortValue(b, sortKey)) || b.count - a.count,
    )
  }, [endpoints, domainFilter, statusFilter, search, sortKey, dir])

  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pagedRows = rows.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const onSort = (k: SortKey) => {
    const nextDir = sortKey === k ? (dir === 'desc' ? 'asc' : 'desc') : 'desc'
    url.set({ ep_sort: k === 'severity' ? null : k, ep_dir: nextDir === 'desc' ? null : nextDir, ep_page: null }, { replace: true })
  }
  const toggle = (key: string) => url.set({ ep_open: expandedKey === key ? null : key }, { replace: true })
  const hasAvgMax = (endpoints ?? []).some((e) => typeof e.max === 'number')

  if (isLoading) {
    return (
      <div className="rounded border bg-card overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-8 w-48 rounded" />
        </div>
        <div className="divide-y">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
              <Skeleton className="h-3.5 w-1/2" />
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="rounded border bg-card overflow-hidden">
      <div className="flex flex-col gap-3 px-4 sm:px-6 py-4 border-b">
        <h3 className="text-sm font-semibold text-foreground">
          API endpoints{domainFilter && <span className="text-muted-foreground font-normal"> · {DOMAIN_LABELS[domainFilter] ?? domainFilter}</span>}
        </h3>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <FilterTextInput label="Search routes" placeholder="Search method or route…" value={searchText} onChange={setSearchText} className="w-full sm:w-64" mono />
          {onDomainFilterChange && availableDomains.length > 1 && (
            <Select value={domainFilter ?? 'all'} onValueChange={(v) => onDomainFilterChange(v === 'all' ? null : v)}>
              <SelectTrigger className="h-8 w-[150px] text-xs" aria-label="Domain">
                <SelectValue placeholder="All domains" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All domains</SelectItem>
                {availableDomains.map((d) => (
                  <SelectItem key={d} value={d}>
                    {DOMAIN_LABELS[d] ?? d}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <Select value={statusFilter ?? 'all'} onValueChange={(v) => url.set({ ep_state: v === 'all' ? null : v, ep_page: null })}>
            <SelectTrigger className="h-8 w-[140px] text-xs" aria-label="Status">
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
          {/* Phones have no table headers to click — sort from a dropdown instead. */}
          <Select value={`${sortKey}:${dir}`} onValueChange={(v) => {
            const [k, d] = v.split(':') as [SortKey, 'asc' | 'desc']
            url.set({ ep_sort: k === 'severity' ? null : k, ep_dir: d === 'desc' ? null : d, ep_page: null }, { replace: true })
          }}>
            <SelectTrigger className="h-8 w-[160px] text-xs sm:hidden" aria-label="Sort">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SORT_KEYS.map((k) => (
                <SelectItem key={k} value={`${k}:desc`}>
                  Sort: {SORT_LABELS[k]} ↓
                </SelectItem>
              ))}
              {SORT_KEYS.map((k) => (
                <SelectItem key={`${k}-a`} value={`${k}:asc`}>
                  Sort: {SORT_LABELS[k]} ↑
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="px-4 sm:px-6 py-8 text-sm text-muted-foreground text-center">No endpoints matched this filter in the selected window.</p>
      ) : (
        <>
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/30">
                <tr className="text-left text-xs text-muted-foreground border-b">
                  <th scope="col" className="px-6 py-2.5 font-medium">Endpoint</th>
                  <SortHeader k="severity" sortKey={sortKey} dir={dir} onSort={onSort} align="left" info="Health against the endpoint's latency/error budget. Open a row for the reason." />
                  <SortHeader k="count" sortKey={sortKey} dir={dir} onSort={onSort} />
                  <SortHeader k="errorRate" sortKey={sortKey} dir={dir} onSort={onSort} info="Share of requests that returned a 5xx. 4xx (bad input, not logged in) is not a server failure." />
                  <SortHeader k="p50" sortKey={sortKey} dir={dir} onSort={onSort} />
                  <SortHeader k="p95" sortKey={sortKey} dir={dir} onSort={onSort} info="95% of requests were faster than this." />
                  <SortHeader k="p99" sortKey={sortKey} dir={dir} onSort={onSort} />
                  {hasAvgMax && <SortHeader k="max" sortKey={sortKey} dir={dir} onSort={onSort} />}
                  <th scope="col" className="px-4 py-2.5 w-8">
                    <span className="sr-only">Details</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {pagedRows.map((ep) => {
                  const key = `${ep.method} ${ep.route}`
                  const isOpen = expandedKey === key
                  const isBad = ep.state === 'unhealthy' || ep.state === 'down'
                  const isSlow = ep.state === 'degraded'
                  return (
                    <Fragment key={key}>
                      <tr
                        onClick={() => toggle(key)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            toggle(key)
                          }
                        }}
                        tabIndex={0}
                        aria-expanded={isOpen}
                        className={cn(
                          'border-b last:border-b-0 cursor-pointer transition-colors hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary',
                          isOpen && 'bg-muted/20',
                          !isOpen && isBad && 'bg-status-danger/5',
                          !isOpen && isSlow && 'bg-status-warning/5',
                        )}
                      >
                        <td className="px-6 py-3 font-mono text-xs">
                          <RouteSourceBadge route={ep.route} method={ep.method} className="mr-2 align-middle" />
                          <span className="text-muted-foreground mr-1.5">{ep.method}</span>
                          <span className="text-foreground break-all" title={`Route key: ${ep.route}`}>
                            {describeRoute(ep.route, ep.method).displayRoute}
                          </span>
                        </td>
                        <td className="px-3 py-3">
                          <HealthStatusBadge state={ep.state} size="sm" />
                        </td>
                        <td className="px-3 py-3 text-right tabular-nums">{ep.count.toLocaleString()}</td>
                        <td className="px-3 py-3 text-right tabular-nums">
                          {ep.serverErrorCount > 0 ? (
                            <span className="text-status-danger font-medium">{formatPct(errorRate(ep), 2)}</span>
                          ) : (
                            <span className="text-muted-foreground">0%</span>
                          )}
                        </td>
                        <td className="px-3 py-3 text-right tabular-nums">{formatMs(ep.p50)}</td>
                        <td className="px-3 py-3 text-right tabular-nums">{formatMs(ep.p95)}</td>
                        <td className="px-3 py-3 text-right tabular-nums">{formatMs(ep.p99)}</td>
                        {hasAvgMax && <td className="px-3 py-3 text-right tabular-nums">{formatMs(ep.max)}</td>}
                        <td className="px-4 py-3 text-muted-foreground">
                          {isOpen ? <ChevronDown className="h-4 w-4" aria-hidden="true" /> : <ChevronRight className="h-4 w-4" aria-hidden="true" />}
                        </td>
                      </tr>
                      {isOpen && (
                        <tr>
                          <td colSpan={hasAvgMax ? 9 : 8} className="p-0">
                            <EndpointDetail endpoint={ep} errorsRange={errorsRange} />
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  )
                })}
              </tbody>
            </table>
          </div>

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
                    onClick={() => toggle(key)}
                    className="w-full text-left px-4 py-3 flex flex-col gap-2 active:bg-muted/30"
                    aria-expanded={isOpen}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="flex min-w-0 flex-col items-start gap-1">
                        <RouteSourceBadge route={ep.route} method={ep.method} />
                        <span className="font-mono text-xs break-all" title={`Route key: ${ep.route}`}>
                          <span className="text-muted-foreground mr-1">{ep.method}</span>
                          <span className="text-foreground">{describeRoute(ep.route, ep.method).displayRoute}</span>
                        </span>
                      </span>
                      {isOpen ? (
                        <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" aria-hidden="true" />
                      ) : (
                        <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" aria-hidden="true" />
                      )}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <HealthStatusBadge state={ep.state} size="sm" />
                      <div className="flex items-center gap-3 text-xs text-muted-foreground tabular-nums">
                        <span>{ep.count.toLocaleString()} req</span>
                        <span>p95 {formatMs(ep.p95)}</span>
                        {ep.serverErrorCount > 0 && <span className="text-status-danger font-medium">{formatPct(errorRate(ep), 1)} 5xx</span>}
                      </div>
                    </div>
                  </button>
                  {isOpen && <EndpointDetail endpoint={ep} errorsRange={errorsRange} />}
                </div>
              )
            })}
          </div>

          <div className="px-4 sm:px-6 pb-3">
            <Pager
              page={safePage}
              totalPages={totalPages}
              summary={`Page ${safePage} of ${totalPages} — ${rows.length.toLocaleString()} endpoint${rows.length === 1 ? '' : 's'}`}
              onPage={(p) => url.set({ ep_page: p === 1 ? null : p }, { replace: true })}
            />
          </div>
        </>
      )}
    </div>
  )
}
