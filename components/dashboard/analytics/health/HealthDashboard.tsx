'use client'

import { useIsFetching, useQueryClient, type Query } from '@tanstack/react-query'
import { Bug, HeartPulse, ListChecks, RefreshCw, Send } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'
import { useHealthMetrics, type HealthRange } from '@/app/hooks/use-health-metrics'
import { useHealthDependencies } from '@/app/hooks/use-health-dependencies'
import { useHealthTasks } from '@/app/hooks/use-health-tasks'
import { useHealthErrors, type ErrorRange } from '@/app/hooks/use-health-errors'
import type { DeliveryRange } from '@/app/hooks/use-health-delivery'
import type { CoverageRange } from '@/app/hooks/use-health-coverage'
import { HealthBanner } from './HealthBanner'
import { DataFreshnessLine } from './DataFreshnessLine'
import { ErrorsTab } from './ErrorsTab'
import { TasksTab } from './TasksTab'
import { DeliveryTab } from './DeliveryTab'
import { HealthOverviewTab } from './HealthOverviewTab'
import { PlatformTab } from './PlatformTab'
import { RangeFilterPills } from './RangeFilterPills'
import { useHealthUrlState } from './useHealthUrlState'
import {
  HEALTH_TAB_TRIGGER_CLASS,
  TAB_SUPPORTED_RANGES,
  errorsRangeFor,
  nearestSupportedRange,
  parseRange,
  parseTab,
  type HealthDashboardRange,
  type HealthDashboardTab,
} from './healthRange'

/** Every health-* query key shares this prefix on its first element — lets one predicate target all of them. */
function isHealthQuery(query: Query): boolean {
  return typeof query.queryKey[0] === 'string' && query.queryKey[0].startsWith('health')
}

const DISABLED_RANGE_REASON: Record<HealthDashboardTab, string> = {
  tasks: 'Tasks shows current queue state, not a time range',
  health: 'Health metrics cover up to 30 days (hourly snapshots are kept 31 days)',
  delivery: 'Delivery logs are retained for a maximum of 30 days',
  errors: 'Error groups have no hourly window',
  platform: 'Platform counters cover up to 30 days',
}

/**
 * Admin-only system health dashboard: a plain-English banner naming the worst
 * active issue, a shared "data as of" line, and five tabs each backed by its
 * own read endpoint — see payload-backend/docs/observability/OBSERVABILITY.md.
 *
 * Sub-tab (`htab`) and range (`hrange`) live in the URL — `htab`, not `tab`,
 * because AnalyticsView already owns `?tab=health` one level up.
 */
export function HealthDashboard() {
  const url = useHealthUrlState()
  const tab = parseTab(url.get('htab'))
  // A range the tab can't serve (hand-edited link) snaps rather than 400ing.
  const range = nearestSupportedRange(parseRange(url.get('hrange'), '1h'), TAB_SUPPORTED_RANGES[tab])
  const errorsRange = errorsRangeFor(range)

  // Fetched here purely to feed the banner and the freshness line, which must
  // reflect the worst issue across ALL domains regardless of the open tab.
  // react-query dedupes these with the owning tab's own identical queries.
  const health = useHealthMetrics('1h')
  const dependencies = useHealthDependencies('1h')
  const tasks = useHealthTasks()
  const serverErrors = useHealthErrors({
    resolved: 'unresolved',
    range: errorsRange,
    statusClass: '5xx',
    summary: true,
    limit: 200,
  })

  const queryClient = useQueryClient()
  const refreshingCount = useIsFetching({ predicate: isHealthQuery })
  const handleRefresh = () => {
    void queryClient.invalidateQueries({ predicate: isHealthQuery })
  }

  const handleTabChange = (value: string) => {
    const nextTab = parseTab(value)
    const supported = TAB_SUPPORTED_RANGES[nextTab]
    const nextRange = supported.length > 0 ? nearestSupportedRange(range, supported) : range
    url.set({ htab: nextTab === 'health' ? null : nextTab, hrange: nextRange === '1h' ? null : nextRange })
  }
  const handleRangeChange = (next: HealthDashboardRange) => {
    url.set({ hrange: next === '1h' ? null : next })
  }

  const tabs: Array<{ value: HealthDashboardTab; label: string; icon: typeof Bug }> = [
    { value: 'errors', label: 'Errors', icon: Bug },
    { value: 'tasks', label: 'Tasks', icon: ListChecks },
    { value: 'delivery', label: 'Delivery', icon: Send },
    { value: 'health', label: 'Health', icon: HeartPulse },
  ]

  return (
    // whitespace-normal is load-bearing: app/dashboard/layout.tsx sets `whitespace-nowrap` on the scroll container.
    <div className="space-y-6 whitespace-normal">
      <HealthBanner
        health={{ data: health.data, isLoading: health.isPending, isError: health.isError }}
        dependencies={{ data: dependencies.data, isLoading: dependencies.isPending, isError: dependencies.isError }}
        tasks={{ data: tasks.data, isLoading: tasks.isPending, isError: tasks.isError }}
        serverErrors={{ data: serverErrors.data, isLoading: serverErrors.isPending, isError: serverErrors.isError }}
        errorsRange={errorsRange}
      />

      <Tabs value={tab} onValueChange={handleTabChange} className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-0">
          <div className="w-full sm:w-auto overflow-x-auto scrollbar-hide -mb-px">
            <TabsList className="bg-transparent p-0 h-auto gap-6 rounded-none w-max min-w-full justify-start">
              {tabs.map(({ value, label, icon: Icon }) => (
                <TabsTrigger key={value} value={value} className={HEALTH_TAB_TRIGGER_CLASS}>
                  <Icon className="h-4 w-4" aria-hidden="true" /> {label}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          <div className="flex items-center gap-2 shrink-0 pb-3 sm:pb-0 overflow-x-auto">
            <RangeFilterPills
              value={range}
              onChange={handleRangeChange}
              supportedValues={TAB_SUPPORTED_RANGES[tab]}
              disabledReason={DISABLED_RANGE_REASON[tab]}
            />
            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshingCount > 0}
              aria-label="Refresh now"
              title="Refresh now"
              className="inline-flex items-center justify-center h-8 w-8 rounded-full border border-border/50 bg-background hover:bg-muted/50 text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <RefreshCw className={cn('h-4 w-4', refreshingCount > 0 && 'animate-spin')} aria-hidden="true" />
            </button>
          </div>
        </div>

        <DataFreshnessLine
          rollupStatus={health.data?.rollupStatus}
          isLoading={health.isPending}
          isError={health.isError}
          fetchedAt={health.dataUpdatedAt || undefined}
        />

        <TabsContent value="errors" className="outline-none">
          <ErrorsTab range={range as ErrorRange} />
        </TabsContent>
        <TabsContent value="tasks" className="outline-none">
          <TasksTab />
        </TabsContent>
        <TabsContent value="delivery" className="outline-none">
          <DeliveryTab range={range as DeliveryRange} />
        </TabsContent>
        <TabsContent value="health" className="outline-none">
          <HealthOverviewTab range={range as HealthRange} />
        </TabsContent>
        <TabsContent value="platform" className="outline-none">
          <PlatformTab range={range as CoverageRange} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
