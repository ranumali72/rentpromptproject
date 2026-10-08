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

export type HealthDashboardTab = 'errors' | 'tasks' | 'delivery' | 'health' | 'platform'

// 'platform' is intentionally not listed: the tab is hidden until the instrumented backend is deployed and
// the health-rollup job is healthy (PlatformTab.tsx is kept). A stale ?htab=platform falls back to 'health'.
export const HEALTH_TABS: HealthDashboardTab[] = ['errors', 'tasks', 'delivery', 'health']

export const RANGE_ORDER: HealthDashboardRange[] = ['1h', '24h', '7d', '30d', 'all']

export const RANGE_LABELS: Record<HealthDashboardRange, string> = {
  '1h': '1h',
  '24h': '24h',
  '7d': '7d',
  '30d': '30d',
  all: 'All',
}

/** Long form for sentences ("in the last 24 hours"). */
export const RANGE_PHRASE: Record<HealthDashboardRange, string> = {
  '1h': 'in the last hour',
  '24h': 'in the last 24 hours',
  '7d': 'in the last 7 days',
  '30d': 'in the last 30 days',
  all: 'all time',
}

/**
 * What each sub-tab's own backend endpoint(s) actually accept — see
 * getHealthErrors.ts's RANGE_MS (24h/7d/30d/all), getHealthDelivery.ts
 * (RANGE_24H_7D_30D), getHealthMetrics.ts and getHealthCoverage.ts
 * (RANGE_1H_24H_7D_30D). Tasks has no time dimension at all — it's current
 * queue state, not a windowed query.
 */
export const TAB_SUPPORTED_RANGES: Record<HealthDashboardTab, HealthDashboardRange[]> = {
  errors: ['24h', '7d', '30d', 'all'],
  tasks: [],
  delivery: ['24h', '7d', '30d'],
  health: ['1h', '24h', '7d', '30d'],
  platform: ['1h', '24h', '7d', '30d'],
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

export function parseRange(raw: string | null, fallback: HealthDashboardRange = '1h'): HealthDashboardRange {
  return (RANGE_ORDER as string[]).includes(raw ?? '') ? (raw as HealthDashboardRange) : fallback
}

export function parseTab(raw: string | null): HealthDashboardTab {
  return (HEALTH_TABS as string[]).includes(raw ?? '') ? (raw as HealthDashboardTab) : 'health'
}

/**
 * The Errors API has no `1h` window, so anything on the Health side that asks
 * "which error groups for this range" (banner, endpoint detail) uses the same
 * snapping the Errors tab itself would — the numbers always agree with what
 * clicking through to Errors shows.
 */
export function errorsRangeFor(range: HealthDashboardRange): '24h' | '7d' | '30d' | 'all' {
  return nearestSupportedRange(range, TAB_SUPPORTED_RANGES.errors) as '24h' | '7d' | '30d' | 'all'
}

/** Shared visual style for the Health dashboard's sub-tab triggers (was repeated inline 4×). */
export const HEALTH_TAB_TRIGGER_CLASS =
  'gap-2 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-1 pb-3 text-sm font-medium text-muted-foreground hover:text-foreground data-[state=active]:text-foreground transition-all duration-200'
