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
import { RecentSlowRequestsList } from './RecentSlowRequestsList'
import { HealthActionItems } from './HealthActionItems'
import { MetricInfo } from './MetricInfo'

/**
 * The Health sub-tab: request traffic, latency, dependency history, and
 * per-endpoint budgets. This is what `HealthDashboard` rendered on its own
 * before the Errors/Tasks/Delivery tabs were split out alongside it.
 */
export function HealthOverviewTab({ range }: { range: HealthRange }) {
  const [selectedDomain, setSelectedDomain] = useState<string | null>(null)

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

  const { data, isPending: isLoading, isError, error, dataUpdatedAt, refetch, isFetching } = useHealthMetrics(range)
  const dependenciesQuery = useHealthDependencies(range as DependencyHistoryRange)
  // True right after the shared range filter changes, until this settles —
  // renders the KPI row, trend chart, and endpoint table as skeletons
  // instead of quietly revalidating the previous range's numbers underneath
  // a spinner. Deliberately excludes dependenciesQuery — that section has
  // its own independent range control and its own skeleton trigger below.
  const isFilterChanging = useFilterChangeSkeleton(range, isFetching)


  const isForbidden = (error as any)?.response?.status === 403

  if (isError) {
    return (
      <div className="rounded-xl border border-status-danger/30 bg-status-danger/10 p-6 text-center space-y-2 shadow-sm shadow-status-danger/5 backdrop-blur-md">
        <AlertTriangle className="h-6 w-6 text-status-danger mx-auto" />
        <p className="text-sm font-medium text-foreground">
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
  // Surfaced above everything else on the page — a stale rollup means every
  // number below except "Last hour" could be quietly out of date, which is
  // exactly the failure mode this banner exists to make impossible to miss.
  const rollupStale = data?.rollupStatus?.state !== 'healthy'

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/30 w-fit px-3 py-1.5 rounded-full border border-border/50">
        <Clock className="h-3.5 w-3.5" />
        {dataUpdatedAt ? <span>Updated {new Date(dataUpdatedAt).toLocaleTimeString()}</span> : 'Loading…'}
      </div>

      {rollupStale && (
        <div className="rounded-xl border border-status-danger/30 bg-status-danger/10 px-5 py-4 text-xs text-status-danger flex items-start gap-3 shadow-sm shadow-status-danger/5 backdrop-blur-md">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
          <span className="min-w-0 flex-1 break-words leading-relaxed">
            <span className="font-semibold">The background job that updates this dashboard hasn't run</span>
            {typeof data?.rollupStatus?.staleMinutes === 'number'
              ? ` in ${data.rollupStatus.staleMinutes} minutes`
              : ' recently'}
            . Historical views ("Last 24 hours", "Last 7 days") may be showing stale data — "Last hour" still
            reflects live traffic. This usually means the health-rollup cron has stopped firing or Redis is
            unreachable.
          </span>
        </div>
      )}

      <HealthKpiRow data={data} isLoading={isLoading || isFilterChanging} />

      {!isLoading && !isFilterChanging && <HealthActionItems data={data} />}

      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2 px-1">
          <h3 className="text-base font-semibold text-foreground flex items-center gap-1.5">
            System Components Health
            <MetricInfo label="System Components Health">
              Shows the overall health of different platform areas (like Identity, Commerce, or AI Runtime). Click any area to filter the endpoints table below and see exactly what is failing.
            </MetricInfo>
          </h3>
          {selectedDomain && (
            <button
              type="button"
              onClick={() => handleSelectDomain(null)}
              className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-medium text-primary hover:bg-primary/15 transition-colors"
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
        <div className="rounded-xl border border-status-warning/30 bg-status-warning/10 px-5 py-4 text-xs text-status-warning flex items-start gap-3 shadow-sm shadow-status-warning/5 backdrop-blur-md">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
          <span className="min-w-0 flex-1 break-words leading-relaxed">
            No historical data for this range. This usually means Redis — the rollup job's only data
            source — isn't reachable. Check the <code className="font-mono bg-status-warning/20 px-1 rounded">redisSink</code> field on{' '}
            <code className="font-mono bg-status-warning/20 px-1 rounded">GET /api/health</code>, or switch to "Last hour" for live data.
          </span>
        </div>
      )}

      <DependencyTable
        data={dependenciesQuery.data}
        isLoading={dependenciesQuery.isPending || isFilterChanging}
        range={range as DependencyHistoryRange}
      />

      <DependencyPanel providers={data?.providers} isLoading={isLoading || isFilterChanging} range={range} />

      <div ref={endpointsRef} className="scroll-mt-6">
        <EndpointHealthTable
          endpoints={data?.endpoints}
          recentErrors={data?.recentErrors ?? []}
          isLoading={isLoading || isFilterChanging}
          domainFilter={selectedDomain}
          onDomainFilterChange={handleSelectDomain}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="rounded-xl border bg-card/40 backdrop-blur-md shadow-sm p-5 sm:p-6">
          <h3 className="text-base font-semibold text-foreground mb-4 flex items-center gap-1.5">
            Recent Error Feed {data?.recentErrors?.length ? `(${data.recentErrors.length})` : ''}
            <MetricInfo label="Recent Error Feed">
              A live, chronological feed of the most recent API errors. For grouped, trackable errors with full stack traces, check the "Errors" tab above.
            </MetricInfo>
          </h3>
          <RecentErrorsList errors={data?.recentErrors ?? []} />
        </div>

        <div className="rounded-xl border bg-card/40 backdrop-blur-md shadow-sm p-5 sm:p-6">
          <h3 className="text-base font-semibold text-foreground mb-4 flex items-center gap-1.5">
            Recent Slow API Calls {data?.recentSlowRequests?.length ? `(${data.recentSlowRequests.length})` : ''}
            <MetricInfo label="Recent Slow API Calls">
              A live feed of the most recent API requests that were slower than normal. Useful for spotting exactly when an endpoint started lagging.
            </MetricInfo>
          </h3>
          <RecentSlowRequestsList requests={data?.recentSlowRequests ?? []} />
        </div>
      </div>
    </div>
  )
}
