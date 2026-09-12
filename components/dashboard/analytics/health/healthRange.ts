/**
 * Shared auto-refresh cadence for every health-* query. Was 30s/60s per hook;
 * measured load from that was already negligible (admin-only, paused whenever
 * the tab isn't focused, unmounts entirely off this page) — 5 minutes trades
 * a little live-monitoring immediacy for meaningfully fewer background
 * requests, on the explicit understanding that the manual refresh button
 * (HealthDashboard.tsx's handleRefresh) still forces an immediate refetch
 * any time an admin actually wants the current state, regardless of this timer.
 */
export const HEALTH_POLL_INTERVAL_MS = 5 * 60_000

export type HealthDashboardRange = '1h' | '24h' | '7d' | '30d' | 'all'

export type HealthDashboardTab = 'errors' | 'tasks' | 'delivery' | 'health'

export const RANGE_ORDER: HealthDashboardRange[] = ['1h', '24h', '7d', '30d', 'all']

export const RANGE_LABELS: Record<HealthDashboardRange, string> = {
  '1h': '1h',
  '24h': '24h',
  '7d': '7d',
  '30d': '30d',
  all: 'All',
}

/**
 * What each sub-tab's own backend endpoint(s) actually accept — see
 * getHealthErrors.ts's RANGE_MS, getHealthDelivery.ts's resolveRange, and
 * getHealthMetrics.ts's resolveRange (which 400s on anything outside
 * 1h/24h/7d/custom) for the source of truth. Tasks has no time dimension at
 * all — it's current queue state, not a windowed query.
 */
export const TAB_SUPPORTED_RANGES: Record<HealthDashboardTab, HealthDashboardRange[]> = {
  errors: ['24h', '7d', '30d', 'all'],
  tasks: [],
  delivery: ['24h', '7d', '30d'],
  health: ['1h', '24h', '7d'],
}

/**
 * Snaps to the closest range a tab can actually serve, so switching tabs
 * never leaves the shared filter selected on a value that tab would silently
 * reinterpret (Errors treats an unrecognized range as "all time") or reject
 * outright (Delivery and Health 400 on one).
 */
export function nearestSupportedRange(range: HealthDashboardRange, supported: HealthDashboardRange[]): HealthDashboardRange {
  if (supported.length === 0 || supported.includes(range)) return range
  const idx = RANGE_ORDER.indexOf(range)
  return supported.reduce((best, candidate) =>
    Math.abs(RANGE_ORDER.indexOf(candidate) - idx) < Math.abs(RANGE_ORDER.indexOf(best) - idx) ? candidate : best,
  )
}
