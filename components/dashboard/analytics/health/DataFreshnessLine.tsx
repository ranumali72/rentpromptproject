'use client'

import { AlertOctagon, AlertTriangle, Clock, HelpCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { RollupStatus } from '@/app/hooks/use-health-metrics'
import { formatLocalDateTime, viewerTimezoneLabel } from './format'
import { rollupFreshness } from './rollupFreshness'

/**
 * One line shown under the tab bar on EVERY Health sub-tab: how current the
 * rolled-up data is. A stale rollup silently freezes every historical view,
 * so the age is always visible — not only on the tab that happens to own it.
 */
export function DataFreshnessLine({
  rollupStatus,
  isLoading,
  isError,
  fetchedAt,
}: {
  rollupStatus?: RollupStatus
  isLoading: boolean
  isError: boolean
  /** When the dashboard last heard from the backend at all (react-query dataUpdatedAt). */
  fetchedAt?: number
}) {
  const tz = viewerTimezoneLabel()

  if (isLoading || isError) {
    return (
      <p className="flex items-center gap-2 text-xs text-muted-foreground" role="status">
        <HelpCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        {isError ? 'Data freshness unknown — health data could not be loaded.' : 'Checking data freshness…'}
      </p>
    )
  }

  const f = rollupFreshness(rollupStatus)
  const fetched = fetchedAt ? ` · page refreshed ${new Date(fetchedAt).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}` : ''

  if (f.level === 'unknown') {
    return (
      <p className="flex items-center gap-2 text-xs text-muted-foreground" role="status">
        <HelpCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        No rollup heartbeat recorded yet — historical views fill in once the health-rollup job has run.{fetched}
      </p>
    )
  }

  const Icon = f.level === 'stale' ? AlertOctagon : f.level === 'delayed' ? AlertTriangle : Clock
  return (
    <div
      role="status"
      className={cn(
        'flex flex-wrap items-center gap-x-2 gap-y-1 text-xs',
        f.level === 'fresh' && 'text-muted-foreground',
        f.level === 'delayed' && 'text-status-warning',
        f.level === 'stale' && 'rounded-lg border border-status-danger/30 bg-status-danger/10 px-3 py-2 text-status-danger font-medium',
      )}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>
        {f.level === 'stale' ? 'Stale: ' : f.level === 'delayed' ? 'Delayed: ' : ''}
        Data as of {formatLocalDateTime(f.asOf)} {tz} ({f.ageText} ago){fetched}
      </span>
      {f.consecutiveFailures > 0 && (
        <span className="text-status-danger">
          · {f.consecutiveFailures} consecutive rollup failure{f.consecutiveFailures === 1 ? '' : 's'}
          {f.lastError ? `: ${f.lastError}` : ''}
        </span>
      )}
    </div>
  )
}
