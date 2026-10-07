'use client'

import { AlertOctagon, AlertTriangle, CheckCircle2, HelpCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { HealthMetricsResponse } from '@/app/hooks/use-health-metrics'
import type { HealthDependenciesResponse } from '@/app/hooks/use-health-dependencies'
import type { HealthTasksResponse } from '@/app/hooks/use-health-tasks'
import type { HealthErrorsResponse } from '@/app/hooks/use-health-errors'
import { RANGE_PHRASE, type HealthDashboardRange } from './healthRange'
import { formatLocalDateTime } from './format'
import { rollupFreshness } from './rollupFreshness'

type Severity = 'critical' | 'warning' | 'ok' | 'unknown'

interface BannerCandidate {
  severity: Severity
  message: string
}

const RANK: Record<Severity, number> = { ok: 0, unknown: 1, warning: 2, critical: 3 }

/** First wins on ties — callers push the most important candidate of a severity first. */
function worstOf(candidates: BannerCandidate[], fallback: BannerCandidate): BannerCandidate {
  return candidates.reduce((worst, c) => (RANK[c.severity] > RANK[worst.severity] ? c : worst), fallback)
}

/** The state of one feed the banner reads — loading and failed are distinct from "loaded, nothing wrong". */
export interface BannerFeed<T> {
  data?: T
  isLoading: boolean
  isError: boolean
}

/**
 * One plain-English sentence naming the single worst active issue across all
 * domains, so an admin never has to visit five tabs to learn there's a
 * problem. Never green unless every feed actually loaded: while loading, or
 * when a feed failed, it says "Status unknown" in neutral grey — a broken
 * dashboard must not read as a healthy platform.
 */
export function HealthBanner({
  health,
  dependencies,
  tasks,
  serverErrors,
  errorsRange,
}: {
  health: BannerFeed<HealthMetricsResponse>
  dependencies: BannerFeed<HealthDependenciesResponse>
  tasks: BannerFeed<HealthTasksResponse>
  /** Unresolved 5xx groups only (statusClass=5xx), over `errorsRange` — the same window the Errors tab uses. */
  serverErrors: BannerFeed<HealthErrorsResponse>
  errorsRange: HealthDashboardRange
}) {
  const candidates: BannerCandidate[] = []
  const failedFeeds: string[] = []
  const loadingFeeds: string[] = []
  const track = (name: string, feed: BannerFeed<unknown>) => {
    if (feed.isError) failedFeeds.push(name)
    else if (feed.isLoading || feed.data === undefined) loadingFeeds.push(name)
  }
  track('platform metrics', health)
  track('dependencies', dependencies)
  track('background tasks', tasks)
  track('errors', serverErrors)

  // Stale rollup first: every historical number is frozen while it lasts.
  const fresh = rollupFreshness(health.data?.rollupStatus)
  if (fresh.level === 'stale') {
    candidates.push({
      severity: 'critical',
      message: `No new data for ${fresh.ageText} — the health-rollup job last succeeded ${formatLocalDateTime(fresh.asOf)}. Historical views are frozen until it runs again.`,
    })
  } else if (fresh.consecutiveFailures > 0) {
    candidates.push({
      severity: 'warning',
      message: `The health-rollup job has failed ${fresh.consecutiveFailures} time${fresh.consecutiveFailures === 1 ? '' : 's'} in a row${fresh.lastError ? ` (${fresh.lastError})` : ''}.`,
    })
  } else if (fresh.level === 'delayed') {
    candidates.push({ severity: 'warning', message: `Health data is ${fresh.ageText} behind — the rollup job is running late.` })
  }

  const dep = dependencies.data
  if (dep?.banner?.message) {
    candidates.push({ severity: dep.banner.critical ? 'critical' : 'warning', message: dep.banner.message })
  }

  const t = tasks.data
  if (t && t.state !== 'healthy' && (t.reasons?.length ?? 0) > 0) {
    candidates.push({
      severity: t.state === 'unhealthy' || t.state === 'down' ? 'critical' : 'warning',
      message: `Background tasks: ${t.reasons[0]}.`,
    })
  }

  // 5xx groups and their in-range occurrences only — never 4xx or browser
  // errors, and never lifetime counts, so this sentence matches the Errors tab.
  const se = serverErrors.data
  if (se && se.totalDocs > 0) {
    const groups = se.groups ?? []
    const occurrences = groups.reduce((sum, g) => sum + (g.countInRange ?? 0), 0)
    const lowerBound = groups.some((g) => g.countInRangeCapped) || se.totalDocs > groups.length
    const n = se.totalDocs
    candidates.push({
      severity: n >= 5 ? 'critical' : 'warning',
      message: `${n} unresolved server error${n === 1 ? '' : 's'} (5xx) ${RANGE_PHRASE[errorsRange]}, ${occurrences.toLocaleString()}${lowerBound ? '+' : ''} occurrence${occurrences === 1 && !lowerBound ? '' : 's'}.`,
    })
  }

  const h = health.data
  if (h && h.status !== 'healthy') {
    const n = h.unhealthyEndpoints?.length ?? 0
    candidates.push({
      severity: h.status === 'down' || h.status === 'unhealthy' ? 'critical' : 'warning',
      message: `Platform status is ${h.status} over the last hour — ${n} endpoint${n === 1 ? '' : 's'} outside ${n === 1 ? 'its' : 'their'} latency/error budget.`,
    })
  }

  let fallback: BannerCandidate
  if (failedFeeds.length > 0) {
    fallback = { severity: 'unknown', message: `Status unknown — could not load ${failedFeeds.join(', ')}.` }
  } else if (loadingFeeds.length > 0) {
    fallback = { severity: 'unknown', message: 'Status unknown — loading health data…' }
  } else {
    fallback = { severity: 'ok', message: 'All systems normal — no active issues across errors, tasks, delivery or dependencies.' }
  }
  const worst = worstOf(candidates, fallback)
  // A real issue outranks "unknown", but say so when other feeds are missing — the picture may be worse.
  const incomplete = worst !== fallback && failedFeeds.length > 0 ? ` (Could not load ${failedFeeds.join(', ')}.)` : ''

  const config: Record<Severity, { icon: typeof CheckCircle2; className: string; label: string }> = {
    critical: {
      icon: AlertOctagon,
      label: 'Critical',
      className: 'border-status-danger/30 bg-status-danger/10 text-status-danger shadow-sm shadow-status-danger/5',
    },
    warning: {
      icon: AlertTriangle,
      label: 'Warning',
      className: 'border-status-warning/30 bg-status-warning/10 text-status-warning shadow-sm shadow-status-warning/5',
    },
    unknown: {
      icon: HelpCircle,
      label: 'Unknown',
      className: 'border-border bg-muted/40 text-muted-foreground',
    },
    ok: {
      icon: CheckCircle2,
      label: 'OK',
      className: 'border-status-success/30 bg-status-success/10 text-status-success shadow-sm shadow-status-success/5',
    },
  }
  const { icon: Icon, className, label } = config[worst.severity]

  return (
    <div
      role={worst.severity === 'critical' ? 'alert' : 'status'}
      aria-live="polite"
      className={cn('flex items-center gap-3.5 rounded-xl border px-4 sm:px-5 py-4 transition-colors', className)}
    >
      <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
      {/* min-w-0 is load-bearing: a flex child defaults to min-width:auto and would push the text out instead of wrapping. */}
      <p className="min-w-0 flex-1 text-sm font-medium leading-snug break-words">
        <span className="sr-only">{label}: </span>
        {worst.message}
        {incomplete}
      </p>
    </div>
  )
}
