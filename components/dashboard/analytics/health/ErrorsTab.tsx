'use client'

import { AlertCircle, ChevronRight, Clock, Layers, Loader2, RotateCcw, X } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { useFilterChangeSkeleton } from '@/app/hooks/use-filter-change-skeleton'
import {
  useHealthErrors,
  type ErrorGroupRow,
  type ErrorKind,
  type ErrorRange,
  type ErrorResolutionFilter,
  type ErrorStatusClass,
} from '@/app/hooks/use-health-errors'
import { KpiTile, KpiTileSkeleton } from './KpiTile'
import { Timestamp } from './Timestamp'
import { RouteSourceBadge } from './RouteSourceBadge'
import { describeRoute } from './routeSource'
import { statusColor } from './format'
import { RANGE_PHRASE } from './healthRange'
import { ErrorGroupActions } from './ErrorGroupActions'
import { ErrorGroupBadges } from './ErrorGroupBadges'
import { ErrorDetailDrawer } from './ErrorDetailDrawer'
import { FilterTextInput, FilterToggle, Pager } from './FilterControls'
import { parsePage, useDebouncedUrlText, useHealthUrlState } from './useHealthUrlState'

const PAGE_SIZE = 50
const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'BROWSER'] as const
const RESOLUTIONS: ErrorResolutionFilter[] = ['unresolved', 'resolved', 'all']
const STATUS_CLASSES: ErrorStatusClass[] = ['5xx', '4xx', 'browser']
const KINDS: ErrorKind[] = ['server', 'client', 'frontend']

/** Every Errors-tab URL key — cleared together by "Clear filters", and reset `e_page` when any changes. */
const FILTER_KEYS = ['e_route', 'e_method', 'e_class', 'e_kind', 'e_q', 'e_req', 'e_reg', 'e_snoozed'] as const

function pick<T extends string>(raw: string | null, allowed: readonly T[]): T | undefined {
  return (allowed as readonly string[]).includes(raw ?? '') ? (raw as T) : undefined
}

function ErrorGroupSkeleton() {
  return (
    <div className="rounded border bg-card/50 px-3 py-3 space-y-2">
      <div className="flex items-center gap-2">
        <Skeleton className="h-3.5 w-8 rounded" />
        <Skeleton className="h-3.5 w-10 rounded" />
        <Skeleton className="h-3.5 w-44 rounded" />
      </div>
      <Skeleton className="h-3 w-3/4 rounded" />
      <Skeleton className="h-3 w-1/3 rounded" />
    </div>
  )
}

function ErrorGroupCard({ group, onOpen }: { group: ErrorGroupRow; onOpen: () => void }) {
  const needsAttention = !group.resolved && group.status >= 500
  const displayRoute = group.displayRoute ?? describeRoute(group.route, group.method).displayRoute
  return (
    <div
      className={cn(
        'rounded border bg-card/50 transition-colors',
        needsAttention && 'border-status-danger/30 bg-status-danger/5',
      )}
    >
      <div className="flex flex-col gap-3 px-3 py-3 sm:flex-row sm:items-start">
        <button
          type="button"
          onClick={onOpen}
          className="min-w-0 flex-1 text-left rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label={`Open details for ${group.method} ${displayRoute}: ${group.message}`}
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className={cn('text-xs font-semibold tabular-nums', statusColor(group.status))}>{group.status || 'Browser'}</span>
            <RouteSourceBadge route={group.route} method={group.method} />
            <span className="font-mono text-xs text-muted-foreground">{group.method}</span>
            <span className="font-mono text-xs text-foreground min-w-0 break-all" title={`Route key: ${group.route}`}>
              {displayRoute}
            </span>
            <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
          </div>
          <p className="mt-1 text-xs text-muted-foreground break-words line-clamp-2">{group.message}</p>
          <div className="mt-1.5">
            <ErrorGroupBadges group={group} rangeCount />
          </div>
          <dl className="mt-2 flex flex-wrap gap-x-6 gap-y-1.5 text-xs">
            <div>
              <dt className="text-[11px] text-muted-foreground">First seen</dt>
              <dd className="text-foreground">
                <Timestamp value={group.firstSeenAt} />
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-muted-foreground">Last seen</dt>
              <dd className="text-foreground">
                <Timestamp value={group.lastSeenAt} />
              </dd>
            </div>
          </dl>
        </button>
        <ErrorGroupActions group={group} className="sm:justify-end" />
      </div>
    </div>
  )
}

export function ErrorsTab({ range }: { range: ErrorRange }) {
  const url = useHealthUrlState()
  const resolved = pick(url.get('e_res'), RESOLUTIONS) ?? 'unresolved'
  const page = parsePage(url.get('e_page'))
  const method = pick(url.get('e_method'), METHODS)
  const statusClass = pick(url.get('e_class'), STATUS_CLASSES)
  const kind = pick(url.get('e_kind'), KINDS)
  const regressed = url.get('e_reg') === '1'
  const includeIgnored = url.get('e_snoozed') === '1'
  const openGroupId = url.get('e_group')
  const routeParam = url.get('e_route') ?? ''
  const qParam = url.get('e_q') ?? ''
  const reqParam = url.get('e_req') ?? ''

  const [routeText, setRouteText] = useDebouncedUrlText('e_route', { e_page: null })
  const [qText, setQText] = useDebouncedUrlText('e_q', { e_page: null })
  const [reqText, setReqText] = useDebouncedUrlText('e_req', { e_page: null })

  // The API ignores a route that doesn't start with "/" and a malformed request id — say so instead of silently showing everything.
  const routeFilter = routeParam ? (routeParam.startsWith('/') ? routeParam : `/${routeParam}`) : undefined
  const requestIdValid = !reqParam || /^[A-Za-z0-9_-]{1,64}$/.test(reqParam)

  const params = {
    resolved,
    range,
    page,
    limit: PAGE_SIZE,
    route: routeFilter,
    method,
    statusClass,
    kind,
    q: qParam || undefined,
    requestId: requestIdValid ? reqParam || undefined : undefined,
    regressed,
    includeIgnored,
  }
  const { data, isPending: isLoading, isFetching, isError, refetch } = useHealthErrors(params)
  const filterKey = JSON.stringify({ ...params })
  const isFilterChanging = useFilterChangeSkeleton(filterKey, isFetching)
  const showSkeleton = isLoading || !data || isFilterChanging
  const isUpdating = isFetching && !isLoading && !isFilterChanging
  const totalPages = data ? Math.max(1, Math.ceil(data.totalDocs / data.limit)) : 1

  const setFilter = (updates: Record<string, string | null>) => url.set({ ...updates, e_page: null })
  const activeFilters = FILTER_KEYS.some((k) => url.get(k))
  const clearFilters = () => {
    setRouteText('')
    setQText('')
    setReqText('')
    url.set({ ...Object.fromEntries(FILTER_KEYS.map((k) => [k, null])), e_page: null })
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {showSkeleton ? (
          [...Array(5)].map((_, i) => <KpiTileSkeleton key={i} />)
        ) : (
          <>
            <KpiTile
              label="Unresolved groups"
              value={data.kpis.groups.toLocaleString()}
              icon={Layers}
              color="bg-muted text-muted-foreground"
              info={`Unique unresolved, un-snoozed error types active ${RANGE_PHRASE[range]}. The same error happening 500 times counts once.`}
            />
            <KpiTile
              label="Lifetime occurrences"
              value={data.kpis.occurrences.toLocaleString()}
              icon={AlertCircle}
              color={data.kpis.occurrences > 0 ? 'bg-status-warning/10 text-status-warning' : 'bg-status-success/10 text-status-success'}
              info="Total times those unresolved groups have ever happened (lifetime, not just this range). Each row below shows its in-range count."
            />
            <KpiTile
              label="New (24h)"
              value={data.kpis.newLast24h}
              icon={Clock}
              color={data.kpis.newLast24h > 0 ? 'bg-status-warning/10 text-status-warning' : 'bg-status-success/10 text-status-success'}
              info="Groups seen for the very first time in the last 24 hours."
            />
            <KpiTile
              label="Server errors (5xx)"
              value={data.kpis.serverErrors}
              icon={AlertCircle}
              color={data.kpis.serverErrors > 0 ? 'bg-status-danger/10 text-status-danger' : 'bg-status-success/10 text-status-success'}
              info="Unresolved groups with a 5xx status — real bugs, not bad input."
            />
            <KpiTile
              label="Regressed"
              value={data.kpis.regressed ?? '—'}
              icon={RotateCcw}
              color={(data.kpis.regressed ?? 0) > 0 ? 'bg-status-danger/10 text-status-danger' : 'bg-muted text-muted-foreground'}
              info="Groups that were resolved and then happened again."
            />
          </>
        )}
      </div>

      <div className="rounded border bg-card p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-foreground flex items-center gap-1.5">
            Tracked error groups {data ? `(${data.totalDocs.toLocaleString()})` : ''}
            {isUpdating && <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" aria-label="Updating" />}
          </h3>
          <Select value={resolved} onValueChange={(v) => setFilter({ e_res: v === 'unresolved' ? null : v })}>
            <SelectTrigger className="h-8 w-[150px] text-xs" aria-label="Resolution">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="unresolved">Unresolved</SelectItem>
              <SelectItem value="resolved">Resolved</SelectItem>
              <SelectItem value="all">All</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Filter bar — every filter is applied by the server, not to the current page. */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <FilterTextInput label="Route starts with" placeholder="/api/route…" value={routeText} onChange={setRouteText} mono />
          <FilterTextInput label="Search message" value={qText} onChange={setQText} />
          <FilterTextInput
            label="Request id"
            value={reqText}
            onChange={setReqText}
            mono
            invalidHint={requestIdValid ? undefined : 'Letters, digits, - and _ only (max 64).'}
          />
          <div className="flex flex-wrap items-center gap-2">
            <Select value={method ?? 'all'} onValueChange={(v) => setFilter({ e_method: v === 'all' ? null : v })}>
              <SelectTrigger className="h-8 w-[110px] text-xs" aria-label="Method">
                <SelectValue placeholder="Method" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Any method</SelectItem>
                {METHODS.map((m) => (
                  <SelectItem key={m} value={m}>
                    {m}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={statusClass ?? 'all'} onValueChange={(v) => setFilter({ e_class: v === 'all' ? null : v })}>
              <SelectTrigger className="h-8 w-[110px] text-xs" aria-label="Status class">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Any status</SelectItem>
                <SelectItem value="5xx">5xx</SelectItem>
                <SelectItem value="4xx">4xx</SelectItem>
                <SelectItem value="browser">Browser</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select value={kind ?? 'all'} onValueChange={(v) => setFilter({ e_kind: v === 'all' ? null : v })}>
            <SelectTrigger className="h-8 w-[190px] text-xs" aria-label="Error kind">
              <SelectValue placeholder="Kind" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Any kind</SelectItem>
              <SelectItem value="server">Server errors (5xx)</SelectItem>
              <SelectItem value="client">Client errors (&lt;500)</SelectItem>
              <SelectItem value="frontend">Browser errors</SelectItem>
            </SelectContent>
          </Select>
          <FilterToggle checked={regressed} onChange={(v) => setFilter({ e_reg: v ? '1' : null })}>
            Regressed only
          </FilterToggle>
          <FilterToggle checked={includeIgnored} onChange={(v) => setFilter({ e_snoozed: v ? '1' : null })}>
            Show snoozed
          </FilterToggle>
          {activeFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex h-8 items-center gap-1 rounded-md px-2 text-xs text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" /> Clear filters
            </button>
          )}
        </div>

        {isError ? (
          <div className="text-center py-6 space-y-2">
            <p className="text-sm text-muted-foreground">Could not load errors.</p>
            <button
              onClick={() => refetch()}
              className="text-xs text-primary hover:underline inline-flex items-center gap-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" /> Try again
            </button>
          </div>
        ) : showSkeleton ? (
          <div className="space-y-2">
            {[...Array(4)].map((_, i) => (
              <ErrorGroupSkeleton key={i} />
            ))}
          </div>
        ) : data.groups.length === 0 && data.page > 1 ? (
          // Resolving the last group on a page (or a hand-edited e_page) leaves an empty page while earlier pages still have rows.
          <div className="text-center py-6 space-y-2">
            <p className="text-sm text-muted-foreground">This page is empty — the groups on it were resolved or removed.</p>
            <button
              onClick={() => url.set({ e_page: null }, { replace: true })}
              className="text-sm text-primary hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Back to page 1
            </button>
          </div>
        ) : data.groups.length === 0 ? (
          <p className="text-sm text-muted-foreground py-6 text-center">
            {activeFilters ? 'No error groups match these filters.' : resolved === 'unresolved' ? 'No unresolved errors — nice.' : 'Nothing here.'}
          </p>
        ) : (
          <>
            <p className="text-xs text-muted-foreground">
              Counts marked “in range” are occurrences {RANGE_PHRASE[range]}, from the newest 30 stored per group — “30+” means at least that many.
            </p>
            <div className={cn('space-y-2 transition-opacity', isUpdating && 'opacity-50')}>
              {data.groups.map((group) => (
                <ErrorGroupCard key={group.id} group={group} onOpen={() => url.set({ e_group: group.id })} />
              ))}
            </div>
            <Pager
              page={data.page}
              totalPages={totalPages}
              summary={`Page ${data.page} of ${totalPages} — ${data.totalDocs.toLocaleString()} groups`}
              onPage={(p) => url.set({ e_page: p === 1 ? null : p })}
            />
          </>
        )}
      </div>

      <ErrorDetailDrawer id={openGroupId} onClose={() => url.set({ e_group: null }, { replace: true })} />
    </div>
  )
}
