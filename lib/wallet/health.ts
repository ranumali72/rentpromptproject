// The wallet's one-line verdict, worked out from the live overview. Pure (no framework or alias imports at runtime) so it
// can be unit-tested with node. The few number/date formatters it needs are small local mirrors of lib/wallet/format.ts,
// kept here because node's test runner cannot resolve extensionless relative imports.
import type { WalletOverview } from '@/components/dashboard/analytics/wallet/types'

export type HealthTone = 'ok' | 'warn' | 'bad' | 'info' | 'muted'

export interface HealthCheck {
  id: 'totals' | 'nightly' | 'stuck'
  tone: HealthTone
  title: string
  result: string
  info: string
}

export interface WalletHealth {
  tone: HealthTone
  title: string
  body: string
  action?: string
  checks: HealthCheck[]
  paused: boolean
}

/** The wallet check runs every 6 hours, so it is "overdue" after 14 h (two missed runs plus slack). */
export const CHECK_OVERDUE_MS = 14 * 3_600_000
/** A live snapshot is not a locked reading, so tiny differences under traffic are noise; a whole Joule is not. */
export const LIVE_GAP_TOLERANCE = 1

const num = (n: unknown) => (Number.isFinite(Number(n)) ? Number(n) : 0)

function joules(n: number, digits = 2): string {
  const v = Number(num(n).toFixed(digits))
  return (v === 0 ? 0 : v).toLocaleString('en-IN', { maximumFractionDigits: digits })
}

function signed(n: number, digits = 2): string {
  const v = Number(num(n).toFixed(digits))
  if (v === 0) return '0'
  return `${v > 0 ? '+' : '-'}${joules(Math.abs(v), digits)}`
}

function age(seconds: number | null | undefined): string {
  const s = Math.max(0, Math.round(num(seconds)))
  if (s < 60) return `${s}s`
  const m = Math.floor(s / 60)
  if (m < 60) return `${m}m`
  const h = Math.floor(m / 60)
  if (h < 24) return m % 60 ? `${h}h ${m % 60}m` : `${h}h`
  const d = Math.floor(h / 24)
  return h % 24 ? `${d}d ${h % 24}h` : `${d}d`
}

function dateTime(value: string | null | undefined, tz: string): string {
  if (!value) return '—'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return '—'
  try {
    return new Intl.DateTimeFormat('en-GB', { timeZone: tz, day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }).format(d)
  } catch {
    return d.toISOString()
  }
}

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many)

const INFO = {
  totals: 'We add up what users hold, what is held for bounties and the platform reserve, and compare it with every Joule that exists. They should be equal to within 1 Joule.',
  nightly: 'Every 6 hours (00:00, 06:00, 12:00 and 18:00 UTC) the system re-adds every balance and compares it with the transaction record. It confirms the live totals are not hiding a mistake. You can also press "Run check now".',
  stuck: 'A payment is written in two quick steps. If the second step is interrupted, a background job finishes it within about a minute. Anything older is stuck.',
} as const

export function walletHealth(o: WalletOverview, now: Date = new Date(), tz = 'UTC'): WalletHealth {
  const r = o.reconciliation
  const outbox = o.outbox
  const paused = o.walletStatus === 'frozen'

  const liveGap = num(o.supply.unaccounted)
  const liveOff = Math.abs(liveGap) >= LIVE_GAP_TOLERANCE
  const drift = r.status === 'drift'
  const totalsBad = drift || liveOff
  // When only the nightly run found the gap, show its figure; otherwise the live one.
  const gap = liveOff ? liveGap : num(r.gap)

  const lastRunMs = r.lastRunAt ? new Date(r.lastRunAt).getTime() : NaN
  const checkAgeMs = Number.isFinite(lastRunMs) ? now.getTime() - lastRunMs : null
  const overdue = (r.status === 'balanced' || r.status === 'drift') && checkAgeMs !== null && checkAgeMs > CHECK_OVERDUE_MS
  const failed = r.status === 'error'
  const never = r.status === 'never_run' || (r.lastRunAt == null && !failed)

  const totals: HealthCheck = {
    id: 'totals',
    tone: totalsBad ? 'bad' : 'ok',
    title: 'Totals match',
    result: totalsBad ? `Off by ${signed(gap, 2)} Joules right now.` : 'Every Joule is accounted for.',
    info: INFO.totals,
  }

  const nightly: HealthCheck = {
    id: 'nightly',
    tone: failed || overdue ? 'warn' : never ? 'muted' : 'ok',
    title: 'Regular check ran',
    result: failed
      ? 'Last run failed.'
      : never
        ? "Hasn't run yet."
        : overdue
          ? `Last run ${age((checkAgeMs ?? 0) / 1000)} ago. It should run every 6 hours.`
          : `Last run ${dateTime(r.lastRunAt, tz)}.`,
    info: INFO.nightly,
  }

  const stuckCount = num(outbox.count)
  const stuck: HealthCheck = {
    id: 'stuck',
    tone: stuckCount === 0 ? 'ok' : outbox.stalled ? 'bad' : 'info',
    title: 'Nothing stuck',
    result:
      stuckCount === 0
        ? 'Every payment has been recorded.'
        : outbox.stalled
          ? `${stuckCount} ${plural(stuckCount, 'payment', 'payments')} stuck for ${age(outbox.oldestAgeSeconds)}.`
          : `${stuckCount} ${plural(stuckCount, 'payment', 'payments')} finishing up.`,
    info: INFO.stuck,
  }

  const checks = [totals, nightly, stuck]
  const base = { checks, paused }

  if (totalsBad) {
    return {
      ...base,
      tone: 'bad',
      title: "Action needed: the totals don't match.",
      body: `Users + bounties + reserve come to ${joules(Math.abs(gap), 2)} Joules ${gap < 0 ? 'fewer' : 'more'} than all Joules in existence.`,
      action: 'Open Health checks and look for stuck or negative items. If they are clear, ask an engineer to investigate. Do not approve new Joules until this is explained.',
    }
  }
  if (failed) {
    return { ...base, tone: 'warn', title: "Needs a look: the last check didn't finish.", body: 'The automatic check could not finish, so the totals are unverified.', action: 'Press "Run check now". If it fails again, ask an engineer to check the wallet job.' }
  }
  if (never) {
    return { ...base, tone: 'muted', title: 'Not checked yet.', body: 'The first automatic check runs within 6 hours. You can also press "Run check now".' }
  }
  if (outbox.stalled && stuckCount > 0) {
    return {
      ...base,
      tone: 'warn',
      title: 'Needs a look: some payments are stuck.',
      body: `${stuckCount} ${plural(stuckCount, 'payment has', 'payments have')} been waiting longer than expected.`,
      action: 'Open Health checks, then ask an engineer to check the background job that finishes payments.',
    }
  }
  if (overdue) {
    return { ...base, tone: 'warn', title: "Needs a look: the regular check is overdue.", body: 'The totals matched last time, but the automatic check has not run in over 14 hours.', action: 'Press "Run check now". If it keeps being overdue, ask an engineer to check that the wallet job is running.' }
  }
  if (paused) {
    return {
      ...base,
      tone: 'warn',
      title: 'Needs a look: the wallet is paused.',
      body: 'Free Joules, admin grants and creating new Joules are blocked. Purchases and spending continue.',
      action: 'Resume it only after the reason for the pause is resolved.',
    }
  }
  if (stuckCount > 0) {
    return { ...base, tone: 'info', title: 'All good: a few payments are finishing up.', body: 'They normally finish within a minute.' }
  }
  return { ...base, tone: 'ok', title: 'All good: every Joule is accounted for.', body: `Checked ${dateTime(r.lastRunAt, tz)} and the live totals agree.` }
}
