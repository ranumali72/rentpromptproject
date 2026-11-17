'use client'

import { useRef } from 'react'
import { AlertTriangle, RefreshCw, X } from 'lucide-react'
import { useHealthMetrics, type HealthRange } from '@/app/hooks/use-health-metrics'
import { useHealthDependencies, type DependencyHistoryRange } from '@/app/hooks/use-health-dependencies'
import { useFilterChangeSkeleton } from '@/app/hooks/use-filter-change-skeleton'
import { HealthKpiRow } from './HealthKpiRow'
import { ServiceStatusStrip, DOMAIN_LABELS } from './ServiceStatusStrip'
import { HealthTrendChart } from './HealthTrendChart'
import { HealthTimeline } from './HealthTimeline'
import { DependencyTable } from './DependencyTable'
import { DependencyPanel } from './DependencyPanel'
import { EndpointHealthTable } from './EndpointHealthTable'
import { RecentErrorsList } from './RecentErrorsList'
import { RecentSlowRequestsList } from './RecentSlowRequestsList'
import { HealthActionItems } from './HealthActionItems'
import { MetricInfo } from './MetricInfo'
import { httpStatusOf } from './healthApi'
import { errorsRangeFor, type HealthDashboardRange } from './healthRange'
import { useHealthUrlState } from './useHealthUrlState'

/**
 * The Health sub-tab: request traffic, latency, dependency history, and
 * per-endpoint budgets.
 */
export function HealthOverviewTab({ range }: { range: HealthRange }) {
  const url = useHealthUrlState()
  const selectedDomain = url.get('ep_dom')
  const endpointsRef = useRef<HTMLDivElement>(null)
  const errorsRange = errorsRangeFor(range === 'custom' ? '24h' : (range as HealthDashboardRange))

  // Selecting a domain filters the Endpoints table well below the fold — scroll it into view so the effect is visible.
  const handleSelectDomain = (domain: string | null) => {
    url.set({ ep_dom: domain, ep_page: null })
    if (domain) {
      requestAnimationFrame(() => {
        endpointsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      })
    }
  }

  const { data, isPending: isLoading, isError, error, refetch, isFetching } = useHealthMetrics(range)
  const dependenciesQuery = useHealthDependencies(range as DependencyHistoryRange)
  const isFilterChanging = useFilterChangeSkeleton(range, isFetching)
  const isForbidden = httpStatusOf(error) === 403

  if (isError) {
    return (
      <div className="rounded-xl border border-status-danger/30 bg-status-danger/10 p-6 text-center space-y-2">
        <AlertTriangle className="h-6 w-6 text-status-danger mx-auto" aria-hidden="true" />
        <p className="text-sm font-medium text-foreground">{isForbidden ? 'Admin access required.' : 'Could not load health data.'}</p>
        {!isForbidden && (
          <button onClick={() => refetch()} className="text-xs text-primary hover:underline inline-flex items-center gap-1">
            <RefreshCw className="h-3 w-3" aria-hidden="true" /> Try again
          </button>
        )}
      </div>
    )
  }

  const noHistory = data && data.timeseries.length === 0 && range !== '1h'
  const liveScope = 'Live (this server, last 50)'

  return (
    <div className="space-y-8">
      <HealthKpiRow data={data} isLoading={isLoading || isFilterChanging} />

      {!isLoading && !isFilterChanging && <HealthActionItems data={data} />}

      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <h3 className="text-base font-semibold text-foreground flex items-center gap-1.5">
            System components health
            <MetricInfo label="System components health">
              The overall health of each platform area (Identity, Commerce, AI Runtime…). Click an area to filter the
              endpoints table below.
            </MetricInfo>
          </h3>
          {selectedDomain && (
            <button
              type="button"
              onClick={() => handleSelectDomain(null)}
              className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary hover:bg-primary/15 transition-colors"
            >
              Filtering endpoints by {DOMAIN_LABELS[selectedDomain] ?? selectedDomain}
              <X className="h-3 w-3" aria-hidden="true" />
              <span className="sr-only">Clear domain filter</span>
            </button>
          )}
        </div>
        <ServiceStatusStrip endpoints={data?.endpoints ?? []} selectedDomain={selectedDomain} onSelectDomain={handleSelectDomain} />
      </div>

      <HealthTimeline range={range} />

      <HealthTrendChart
        data={data?.timeseries}
        range={range}
        isLoading={isLoading || isFilterChanging}
        resolution={data?.resolution}
        source={data?.source}
        approximate={data?.approximate}
      />

      {noHistory && (
        <div className="rounded-xl border border-status-warning/30 bg-status-warning/10 px-5 py-4 text-xs text-status-warning flex items-start gap-3">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span className="min-w-0 flex-1 break-words leading-relaxed">
            No historical data for this range. This usually means the health-rollup job isn&apos;t writing snapshots —
            check the data-freshness line above and <code className="font-mono bg-status-warning/20 px-1 rounded">GET /api/health</code>,
            or switch to 1h for live data.
          </span>
        </div>
      )}

      <DependencyTable data={dependenciesQuery.data} isLoading={dependenciesQuery.isPending || isFilterChanging} range={range as DependencyHistoryRange} />

      <DependencyPanel providers={data?.providers} isLoading={isLoading || isFilterChanging} range={range} />

      <div ref={endpointsRef} className="scroll-mt-6">
        <EndpointHealthTable
          endpoints={data?.endpoints}
          isLoading={isLoading || isFilterChanging}
          domainFilter={selectedDomain}
          onDomainFilterChange={handleSelectDomain}
          errorsRange={errorsRange}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="rounded-xl border bg-card/40 shadow-sm p-5 sm:p-6">
          <h3 className="text-base font-semibold text-foreground mb-1 flex items-center gap-1.5">
            Recent errors {data?.recentErrors?.length ? `(${data.recentErrors.length})` : ''}
            <MetricInfo label="Recent errors">
              The newest errors held in memory by the server that answered this request — not persisted, not
              cluster-wide, and not limited to the selected range. For grouped, persisted errors use the Errors tab.
            </MetricInfo>
          </h3>
          <p className="text-xs text-muted-foreground mb-4">{liveScope}</p>
          <RecentErrorsList errors={data?.recentErrors ?? []} />
        </div>

        <div className="rounded-xl border bg-card/40 shadow-sm p-5 sm:p-6">
          <h3 className="text-base font-semibold text-foreground mb-1 flex items-center gap-1.5">
            Recent slow API calls {data?.recentSlowRequests?.length ? `(${data.recentSlowRequests.length})` : ''}
            <MetricInfo label="Recent slow API calls">
              The newest slower-than-normal requests held in memory by the server that answered — per instance, not
              the selected range.
            </MetricInfo>
          </h3>
          <p className="text-xs text-muted-foreground mb-4">{liveScope}</p>
          <RecentSlowRequestsList requests={data?.recentSlowRequests ?? []} />
        </div>
      </div>
    </div>
  )
}
