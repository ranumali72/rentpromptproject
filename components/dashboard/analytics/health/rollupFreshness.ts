import type { RollupStatus } from '@/app/hooks/use-health-metrics'
import { humanDuration } from './format'

/** Past this since the last successful rollup, every historical number is treated as stale (critical). */
export const ROLLUP_STALE_CRITICAL_MS = 15 * 60_000
/** The backend's own threshold (rollupHeartbeat.ts) — between this and critical it's "delayed" (warning). */
export const ROLLUP_STALE_WARNING_MS = 5 * 60_000

export type FreshnessLevel = 'fresh' | 'delayed' | 'stale' | 'unknown'

export interface RollupFreshness {
  level: FreshnessLevel
  /** Last successful rollup, when known. */
  asOf?: string
  /** ms since asOf (or since the last run when no success was ever recorded). */
  ageMs?: number
  /** "6d 2h" */
  ageText?: string
  consecutiveFailures: number
  lastError?: string
}

/**
 * Reads the health-rollup heartbeat the way an on-call admin needs it: how
 * old is the data behind every historical number? Computed against the
 * viewer's clock from `lastSuccessAt` (falls back to `staleMinutes`), never
 * from the backend's own `state`, which only flips after 5 minutes and says
 * nothing about how bad it is.
 */
export function rollupFreshness(status: RollupStatus | undefined, now: number = Date.now()): RollupFreshness {
  if (!status) return { level: 'unknown', consecutiveFailures: 0 }
  const consecutiveFailures = status.consecutiveFailures ?? 0
  const reference = status.lastSuccessAt ?? status.lastRunAt
  let ageMs: number | undefined
  if (reference) {
    const t = Date.parse(reference)
    if (Number.isFinite(t)) ageMs = Math.max(0, now - t)
  }
  if (ageMs === undefined && typeof status.staleMinutes === 'number') ageMs = status.staleMinutes * 60_000

  if (ageMs === undefined) {
    // No heartbeat recorded yet (fresh deploy) — not an alarm, but not "fresh" either.
    return { level: 'unknown', consecutiveFailures, lastError: status.lastError }
  }
  const level: FreshnessLevel =
    ageMs > ROLLUP_STALE_CRITICAL_MS ? 'stale' : ageMs > ROLLUP_STALE_WARNING_MS ? 'delayed' : 'fresh'
  return {
    level,
    asOf: status.lastSuccessAt,
    ageMs,
    ageText: humanDuration(ageMs),
    consecutiveFailures,
    lastError: status.lastError,
  }
}
