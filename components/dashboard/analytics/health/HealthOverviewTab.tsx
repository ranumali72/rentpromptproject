'use client'

import { useRef, useState } from 'react'
import { AlertTriangle, Clock, RefreshCw, X } from 'lucide-react'
import { useHealthMetrics, type HealthRange } from '@/app/hooks/use-health-metrics'
import { useHealthDependencies, type DependencyHistoryRange } from '@/app/hooks/use-health-dependencies'
import { useFilterChangeSkeleton } from '@/app/hooks/use-filter-change-skeleton'
import { HealthKpiRow } from './HealthKpiRow'
import { ServiceStatusStrip, DOMAIN_LABELS } from './ServiceStatusStrip'
import { HealthTrendChart } from './HealthTrendChart'
import { DependencyTable } from './DependencyTable'
import { DependencyPanel } from './DependencyPanel'
import { EndpointHealthTable } from './EndpointHealthTable'
import { RecentErrorsList } from './RecentErrorsList'

/**
 * The Health sub-tab: request traffic, latency, dependency history, and
 * per-endpoint budgets. This is what `HealthDashboard` rendered on its own
 * before the Errors/Tasks/Delivery tabs were split out alongside it.
 */
export function HealthOverviewTab({ range }: { range: HealthRange }) {
  const [selectedDomain, setSelectedDomain] = useState<string | null>(null)
  // Independent from the tab-wide `range` above — see the comment on
  // DependencyRangePills in DependencyTable.tsx for why: useHealthMetrics
  // can't go past 7d, but dependency history genuinely supports 30d, and
  // tying the two together would make that permanently unreachable.
  const [dependencyRange, setDependencyRange] = useState<DependencyHistoryRange>('24h')
  const endpointsRef = useRef<HTMLDivElement>(null)

  // Selecting a domain filters the Endpoints table well below the fold — with
  // no scroll, the only feedback at the click site is a subtle selection
  // ring, which reads as "nothing happened." Bringing the (now-filtered)
  // table into view makes the effect visible instead of invisible.
  const handleSelectDomain = (domain: string | null) => {
    setSelectedDomain(domain)
    if (domain) {
      requestAnimationFrame(() => {
        endpointsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      })
    }
  }

  const { data, isLoading, isError, error, dataUpdatedAt, refetch, isFetching } = useHealthMetrics(range)
  const dependenciesQuery = useHealthDependencies(dependencyRange)
  // True right after the shared range filter changes, until this settles —
  // renders the KPI row, trend chart, and endpoint table as skeletons
  // instead of quietly revalidating the previous range's numbers underneath
  // a spinner. Deliberately excludes dependenciesQuery — that section has
  // its own independent range control and its own skeleton trigger below.
  const isFilterChanging = useFilterChangeSkeleton(range, isFetching)
  const isDependencyRangeChanging = useFilterChangeSkeleton(dependencyRange, dependenciesQuery.isFetching)

  const isForbidden = (error as any)?.response?.status === 403

  if (isError) {
    return (
      <div className="rounded-xl border border-status-danger/20 bg-status-danger/5 p-6 text-center space-y-2">
        <AlertTriangle className="h-6 w-6 text-status-danger mx-auto" />
        <p className="text-sm font-medium text-secondary-foreground">
          {isForbidden ? 'Admin access required.' : 'Could not load health data.'}
        </p>
        {!isForbidden && (
          <button
            onClick={() => refetch()}
            className="text-xs text-primary hover:underline inline-flex items-center gap-1"
          >
            <RefreshCw className="h-3 w-3" /> Try again
          </button>
        )}
      </div>
    )
  }

  const redisNote = data && data.timeseries.length === 0 && range !== '1h'

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <Clock className="h-3.5 w-3.5" />
        {dataUpdatedAt ? <span>Updated {new Date(dataUpdatedAt).toLocaleTimeString()}</span> : 'Loading…'}
      </div>

      <HealthKpiRow data={data} isLoading={isLoading || isFilterChanging} />

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2 px-1">
          <h3 className="text-sm font-semibold text-secondary-foreground">Service status</h3>
          {selectedDomain && (
            <button
              type="button"
              onClick={() => handleSelectDomain(null)}
              className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-medium text-primary hover:bg-primary/15"
            >
              Filtering endpoints by {DOMAIN_LABELS[selectedDomain] ?? selectedDomain}
              <X className="h-3 w-3" />
            </button>
          )}
        </div>
        <ServiceStatusStrip
          endpoints={data?.endpoints ?? []}
          selectedDomain={selectedDomain}
          onSelectDomain={handleSelectDomain}
        />
      </div>

      <HealthTrendChart data={data?.timeseries} range={range} isLoading={isLoading || isFilterChanging} />

      {redisNote && (
        <div className="rounded-lg border border-status-warning/20 bg-status-warning/5 px-4 py-3 text-xs text-status-warning flex items-start gap-2">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
          <span className="min-w-0 flex-1 break-words">
            No historical data for this range. This usually means Redis — the rollup job's only data
            source — isn't reachable. Check the <code className="font-mono">redisSink</code> field on{' '}
            <code className="font-mono">GET /api/health</code>, or switch to "Last hour" for live data.
          </span>
        </div>
      )}

      <DependencyTable
        data={dependenciesQuery.data}
        isLoading={dependenciesQuery.isLoading || isDependencyRangeChanging}
        range={dependencyRange}
        onRangeChange={setDependencyRange}
      />

      <DependencyPanel providers={data?.providers} isLoading={isLoading || isFilterChanging} range={range} />

      <div ref={endpointsRef} className="scroll-mt-4">
        <EndpointHealthTable
          endpoints={data?.endpoints}
          recentErrors={data?.recentErrors ?? []}
          isLoading={isLoading || isFilterChanging}
          domainFilter={selectedDomain}
        />
      </div>

      <div className="rounded-xl border bg-card p-4 sm:p-6 shadow-sm">
        <h3 className="text-sm font-semibold text-secondary-foreground mb-3">
          Recent errors {data?.recentErrors?.length ? `(${data.recentErrors.length})` : ''}
        </h3>
        <RecentErrorsList errors={data?.recentErrors ?? []} />
      </div>
    </div>
  )
}
