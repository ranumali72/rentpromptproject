'use client'

import { Coin } from '../admin/ui'
import { useMemo } from 'react'
import { fmtDate, fmtDateTime, fmtJoules, fmtSigned } from '@/lib/wallet/format'
import { useReconciliations } from './api'
import type { ReconRun } from './types'
import { BusyRegion, ErrorNote, Shimmer, StatusPill, type Tone } from './ui'

type Cell = { day: string; run: ReconRun | null }

const SEVERITY: Record<ReconRun['status'], number> = { balanced: 0, error: 1, drift: 2 }

const cellClass = (run: ReconRun | null) =>
  !run ? 'bg-muted-foreground/25' : run.status === 'balanced' ? 'bg-emerald-500' : run.status === 'drift' ? 'bg-red-500' : 'bg-amber-500'

const cellText = (day: string, run: ReconRun | null) =>
  !run
    ? `${day}: no check ran`
    : run.status === 'balanced'
      ? `${day}: totals matched`
      : run.status === 'drift'
        ? `${day}: gap of ${fmtJoules(Math.abs(run.gap), 2)} Joules`
        : `${day}: check failed`

const toneOf = (run: ReconRun): Tone => (run.status === 'balanced' ? 'ok' : run.status === 'drift' ? 'bad' : 'warn')

/**
 * The regular wallet check (every 6 hours) at a glance: the latest check broken down line by line, one small square per day
 * (oldest to newest, showing the worst check of that day), then the latest checks as an expandable list.
 * Takes the look-back window from the Health checks tab so the strip and the other checks agree.
 */
export function CheckHistory({ days, tz }: { days: 7 | 30 | 90; tz: string }) {
  const recon = useReconciliations({ kind: 'preset', preset: `${days}d` }, tz)
  const data = recon.data
  const busy = recon.isPlaceholderData

  const cells = useMemo<Cell[]>(() => {
    if (!data) return []
    const byDay = new Map<string, ReconRun>()
    for (const run of data.runs) {
      const day = fmtDate(run.runAt, tz)
      const cur = byDay.get(day)
      if (!cur || SEVERITY[run.status] > SEVERITY[cur.status]) byDay.set(day, run)
    }
    const now = recon.dataUpdatedAt
    const out: Cell[] = []
    const seen = new Set<string>()
    for (let i = days - 1; i >= 0; i--) {
      const day = fmtDate(new Date(now - i * 86_400_000), tz)
      if (seen.has(day)) continue
      seen.add(day)
      out.push({ day, run: byDay.get(day) ?? null })
    }
    return out
  }, [data, days, tz, recon.dataUpdatedAt])

  if (recon.isError && !data) return <ErrorNote error={recon.error} what="this check" onRetry={() => recon.refetch()} />
  if (!data) return <Shimmer className="h-32" />

  const { summary } = data
  const runs = [...data.runs].sort((a, b) => new Date(b.runAt).getTime() - new Date(a.runAt).getTime()).slice(0, 12)
  const latest = runs[0]

  return (
    <BusyRegion busy={busy} className="!space-y-3">
      {data.runs.length === 0 ? (
        <p className="text-sm text-muted-foreground">No wallet check has run in this period yet. Press “Run check now” above, or wait for the next scheduled one.</p>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-muted-foreground">
              {summary.runs} checks: {summary.balanced} matched · {summary.drift} found a gap · {summary.errors} failed
            </p>
            {summary.currentProblemStreak > 0 && (
              <StatusPill tone="bad">
                {summary.currentProblemStreak} check{summary.currentProblemStreak === 1 ? '' : 's'} in a row with a problem
              </StatusPill>
            )}
          </div>

          {latest && <LatestCheck run={latest} tz={tz} />}

          <p className="pt-1 text-xs font-medium text-muted-foreground">One square per day (the worst check of that day)</p>
          <div role="list" aria-label="Daily result, oldest to newest" className="flex flex-wrap gap-1">
            {cells.map((c) => {
              const text = cellText(c.day, c.run)
              return <span key={c.day} role="listitem" title={text} aria-label={text} className={`inline-block h-3.5 w-3.5 rounded-sm ${cellClass(c.run)}`} />
            })}
          </div>
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <Legend color="bg-emerald-500" text="Totals matched" />
            <Legend color="bg-red-500" text="Gap found" />
            <Legend color="bg-amber-500" text="Check failed" />
            <Legend color="bg-muted-foreground/25" text="No check" />
          </p>

          <ul className="divide-y rounded-lg border" aria-label="Latest checks">
            {runs.map((run) => (
              <RunRow key={run.runAt} run={run} tz={tz} />
            ))}
          </ul>
          {data.truncated && <p className="text-xs text-muted-foreground">Showing the most recent {data.runs.length} checks.</p>}
        </>
      )}
    </BusyRegion>
  )
}

const Legend = ({ color, text }: { color: string; text: string }) => (
  <span className="inline-flex items-center gap-1.5">
    <span className={`inline-block h-2.5 w-2.5 rounded-sm ${color}`} aria-hidden /> {text}
  </span>
)

function Line({ label, value, strong }: { label: string; value: number; strong?: boolean }) {
  return (
    <div className={`flex items-baseline justify-between gap-3 py-1.5 text-sm ${strong ? 'border-t font-semibold' : ''}`}>
      <dt className={strong ? '' : 'text-muted-foreground'}>{label}</dt>
      <dd className="tabular-nums">{fmtJoules(value, 2)}</dd>
    </div>
  )
}

/** Who the check thinks is behind a gap: users whose balance moved with no wallet entry behind it. */
function Suspects({ run }: { run: ReconRun }) {
  const list = run.suspects ?? []
  if (run.status !== 'drift' || list.length === 0) return null
  return (
    <div className="rounded-lg border border-red-500/30 bg-red-500/5 p-3">
      <p className="text-sm font-semibold text-red-300">Most likely behind the gap</p>
      <p className="text-xs text-muted-foreground">Balance moved with no matching wallet entry since the last check that matched. An exact match is almost certainly the cause.</p>
      <ul className="mt-2 divide-y">
        {list.slice(0, 5).map((u) => (
          <li key={u.userId} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-1.5 text-sm">
            <span className="min-w-0 break-words">{u.name || u.userId}</span>
            <span className="flex items-center gap-2">
              {u.matchesGap && <StatusPill tone="bad">Exact match</StatusPill>}
              <span className="tabular-nums">{fmtSigned(u.unexplained, 2)}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** The latest check as a sum anyone can follow: reserve + users + bounties should equal everything that exists. */
function LatestCheck({ run, tz }: { run: ReconRun; tz: string }) {
  const counted = run.walletBalance + run.usersTotal + run.escrowTotal
  const ok = run.status === 'balanced'
  const frame = ok ? 'border-emerald-500/25 bg-emerald-500/5' : run.status === 'drift' ? 'border-red-500/30 bg-red-500/5' : 'border-amber-500/30 bg-amber-500/5'
  return (
    <section aria-label="Latest check" className={`rounded-xl border p-3 sm:p-4 ${frame}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="!text-sm font-semibold">Latest check</h4>
        <span className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          {fmtDateTime(run.runAt, tz)}
          <StatusPill tone={toneOf(run)}>{ok ? 'Totals matched' : run.status === 'drift' ? 'Gap found' : 'Check failed'}</StatusPill>
        </span>
      </div>
      {run.status === 'error' ? (
        <p className="mt-2 text-sm text-muted-foreground">{run.error || 'The check could not finish.'}</p>
      ) : (
        <dl className="mt-2">
          <Line label="Platform reserve" value={run.walletBalance} />
          <Line label="Held by users" value={run.usersTotal} />
          <Line label="Held for bounties" value={run.escrowTotal} />
          <Line label="Added together" value={counted} strong />
          <Line label="All Joules that should exist" value={run.expectedSupply} />
          <div className={`flex items-baseline justify-between gap-3 border-t py-1.5 text-sm font-semibold ${ok ? 'text-emerald-400' : 'text-red-400'}`}>
            <dt>Difference</dt>
            <dd className="tabular-nums">{ok ? '0 — everything accounted for' : fmtSigned(run.gap, 2)}</dd>
          </div>
        </dl>
      )}
      <div className="mt-2">
        <Suspects run={run} />
      </div>
    </section>
  )
}

function RunRow({ run, tz }: { run: ReconRun; tz: string }) {
  return (
    <li>
      <details className="group">
        <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-x-4 gap-y-1 px-3 py-2 text-sm hover:bg-muted/40 [&::-webkit-details-marker]:hidden">
          <span className="min-w-0 text-muted-foreground">{fmtDateTime(run.runAt, tz)}{run.trigger === 'manual' && ' · run by an admin'}</span>
          <span className="flex flex-wrap items-center gap-2">
            <StatusPill tone={toneOf(run)}>
              {run.status === 'balanced' ? (
                'Totals matched'
              ) : run.status === 'drift' ? (
                <span className="inline-flex items-center gap-1">
                  Gap of {fmtJoules(Math.abs(run.gap), 2)} <Coin className="h-3.5 w-3.5" />
                </span>
              ) : (
                'Check failed'
              )}
            </StatusPill>
            {run.pendingCount > 0 && <StatusPill tone={run.outboxStalled ? 'bad' : 'info'}>{run.pendingCount} still being recorded</StatusPill>}
            <span className="text-xs text-muted-foreground group-open:hidden">Details</span>
          </span>
        </summary>
        <div className="!space-y-2 border-t bg-background/30 px-3 py-3">
          <dl className="grid [&.grid]:!grid-cols-[minmax(0,1fr)] [&.grid]:!gap-x-6 sm:[&.grid]:!grid-cols-2">
            <Line label="Platform reserve" value={run.walletBalance} />
            <Line label="Held by users" value={run.usersTotal} />
            <Line label="Held for bounties" value={run.escrowTotal} />
            <Line label="All Joules that should exist" value={run.expectedSupply} />
          </dl>
          <p className="text-xs text-muted-foreground">
            {run.entriesSinceLastRun} new wallet {run.entriesSinceLastRun === 1 ? 'entry' : 'entries'} since the check before · {run.passes} {run.passes === 1 ? 'reading' : 'readings'}
            {run.durationMs !== null && ` · took ${run.durationMs < 1000 ? `${run.durationMs} ms` : `${(run.durationMs / 1000).toFixed(1)} s`}`}
            {run.alertSent && ' · e-mail alert sent'}
          </p>
          <Suspects run={run} />
        </div>
      </details>
    </li>
  )
}
