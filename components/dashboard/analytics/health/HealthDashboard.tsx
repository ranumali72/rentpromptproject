'use client'

import { useState } from 'react'
import { useIsFetching, useQueryClient, type Query } from '@tanstack/react-query'
import { Bug, HeartPulse, ListChecks, RefreshCw, Send } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'
import { useHealthMetrics } from '@/app/hooks/use-health-metrics'
import { useHealthDependencies } from '@/app/hooks/use-health-dependencies'
import { useHealthTasks } from '@/app/hooks/use-health-tasks'
import { useHealthErrors } from '@/app/hooks/use-health-errors'
import type { ErrorRange } from '@/app/hooks/use-health-errors'
import type { DeliveryRange } from '@/app/hooks/use-health-delivery'
import type { HealthRange } from '@/app/hooks/use-health-metrics'
import { HealthBanner } from './HealthBanner'
import { ErrorsTab } from './ErrorsTab'
import { TasksTab } from './TasksTab'
import { DeliveryTab } from './DeliveryTab'
import { HealthOverviewTab } from './HealthOverviewTab'
import { RangeFilterPills } from './RangeFilterPills'
import { TAB_SUPPORTED_RANGES, nearestSupportedRange, type HealthDashboardRange, type HealthDashboardTab } from './healthRange'

/** Every health-* query key (health-metrics, health-errors, health-delivery, health-email-log, ...) shares this prefix on its first element — lets one predicate target all of them without hardcoding each hook's exact key. */
function isHealthQuery(query: Query): boolean {
  return typeof query.queryKey[0] === 'string' && query.queryKey[0].startsWith('health')
}

/**
 * Admin-only system health dashboard: a plain-English banner naming the worst
 * active issue, above four tabs (Errors, Tasks, Delivery, Health) each backed
 * by its own read endpoint — see payload-backend/docs/observability/OBSERVABILITY.md.
 */
export function HealthDashboard() {
  // Fetched here (in addition to inside each tab) purely to feed the banner,
  // which must reflect the worst issue across ALL domains regardless of which
  // tab is currently open. Each hook is already cached by react-query, so the
  // owning tab's own fetch reuses this result rather than duplicating it.
  const health = useHealthMetrics('1h')
  const dependencies = useHealthDependencies('1h')
  const tasks = useHealthTasks()
  const errors = useHealthErrors('unresolved')

  // Every health-* query polls on its own timer (30s-60s, some sub-lists not
  // at all — see each hook's own refetchInterval), which is often too slow
  // when an admin wants to confirm "is this still happening right now." One
  // button forces every currently-mounted health query to refetch immediately,
  // regardless of which tab is open.
  const queryClient = useQueryClient()
  const refreshingCount = useIsFetching({ predicate: isHealthQuery })
  const handleRefresh = () => {
    queryClient.invalidateQueries({ predicate: isHealthQuery })
  }

  // Defaults to Health, not Errors — this sub-tab is what "System Health"
  // already showed before Errors/Tasks/Delivery existed, and the E2E suite
  // plus admin muscle memory both depend on that content being visible the
  // moment this section opens, with the new tabs one click away.
  const [tab, setTab] = useState<HealthDashboardTab>('health')
  const [range, setRange] = useState<HealthDashboardRange>('1h')

  // One filter, shared by all four tabs, lives in the tab bar itself. Each
  // tab's backend accepts a different subset of ranges (see healthRange.ts),
  // so switching to a tab that can't serve the currently selected range snaps
  // it to the closest one that tab supports, rather than silently
  // reinterpreting or 400ing on the value underneath the active pill.
  const handleTabChange = (value: string) => {
    const nextTab = value as HealthDashboardTab
    setTab(nextTab)
    const supported = TAB_SUPPORTED_RANGES[nextTab]
    if (supported.length > 0 && !supported.includes(range)) {
      setRange(nearestSupportedRange(range, supported))
    }
  }

  return (
    // whitespace-normal is deliberate and load-bearing: the dashboard scroll
    // container (app/dashboard/layout.tsx) sets `whitespace-nowrap`, which every
    // descendant inherits — so text here refuses to wrap at spaces no matter what
    // `break-words`/`min-w-0` are applied further down, and long messages get
    // clipped instead. Resetting it here scopes the fix to this feature rather
    // than changing a layout shared by every /dashboard page.
    <div className="space-y-6 whitespace-normal">
      <HealthBanner health={health.data} dependencies={dependencies.data} tasks={tasks.data} errors={errors.data} />

      <Tabs value={tab} onValueChange={handleTabChange} className="space-y-6">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <TabsList>
            <TabsTrigger value="errors" className="gap-1.5">
              <Bug className="h-3.5 w-3.5" /> Errors
            </TabsTrigger>
            <TabsTrigger value="tasks" className="gap-1.5">
              <ListChecks className="h-3.5 w-3.5" /> Tasks
            </TabsTrigger>
            <TabsTrigger value="delivery" className="gap-1.5">
              <Send className="h-3.5 w-3.5" /> Delivery
            </TabsTrigger>
            <TabsTrigger value="health" className="gap-1.5">
              <HeartPulse className="h-3.5 w-3.5" /> Health
            </TabsTrigger>
          </TabsList>

          <div className="flex items-center gap-2 shrink-0">
            <RangeFilterPills
              value={range}
              onChange={setRange}
              supportedValues={TAB_SUPPORTED_RANGES[tab]}
              disabledReason={tab === 'tasks' ? 'Tasks shows current queue state, not a time range' : undefined}
            />
            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshingCount > 0}
              aria-label="Refresh now"
              title="Refresh now"
              className="inline-flex items-center justify-center h-7 w-7 rounded-full border text-muted-foreground hover:text-secondary-foreground hover:bg-muted/40 disabled:opacity-50 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <RefreshCw className={cn('h-3.5 w-3.5', refreshingCount > 0 && 'animate-spin')} />
            </button>
          </div>
        </div>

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
      </Tabs>
    </div>
  )
}
