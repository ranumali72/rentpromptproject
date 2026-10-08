'use client'

import { Coin } from '../admin/ui'
import { useMemo } from 'react'
import { fmtDate, fmtDateTime, fmtJoules } from '@/lib/wallet/format'
import { useReconciliations } from './api'
import type { ReconRun } from './types'
import { BusyRegion, ErrorNote, Shimmer, StatusPill, type Tone } from './ui'

type Cell = { day: string; run: ReconRun | null }

const SEVERITY: Record<ReconRun['status'], number> = { balanced: 0, error: 1, drift: 2 }

const cellClass = (run: ReconRun | null) =>
  !run ? 'bg-muted' : run.status === 'balanced' ? 'bg-emerald-500' : run.status === 'drift' ? 'bg-red-500' : 'bg-amber-500'

const cellText = (day: string, run: ReconRun | null) =>
  !run
    ? `${day}: no check ran`
    : run.status === 'balanced'
      ? `${day}: totals matched`
      : run.status === 'drift'
        ? `${day}: gap of ${fmtJoules(Math.abs(run.gap), 2)} Joules`
        : `${day}: check failed`

/**
 * The nightly check at a glance: one small square per night (oldest to newest), then the latest runs as a list.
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
  const runs = [...data.runs].sort((a, b) => new Date(b.runAt).getTime() - new Date(a.runAt).getTime()).slice(0, 8)

  return (
    <BusyRegion busy={busy} className="!space-y-3">
      {data.runs.length === 0 ? (
        <p className="text-sm text-muted-foreground">The nightly check hasn&apos;t run in this period.</p>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-muted-foreground">
              {summary.balanced} matched · {summary.drift} found a gap · {summary.errors} failed
            </p>
            {summary.currentProblemStreak > 0 && (
              <StatusPill tone="bad">
                {summary.currentProblemStreak} night{summary.currentProblemStreak === 1 ? '' : 's'} in a row with a problem
              </StatusPill>
            )}
          </div>

          <div role="list" aria-label="Nightly checks, oldest to newest" className="flex flex-wrap gap-1">
            {cells.map((c) => {
              const text = cellText(c.day, c.run)
              return <span key={c.day} role="listitem" title={text} aria-label={text} className={`inline-block h-3.5 w-3.5 rounded-sm ${cellClass(c.run)}`} />
            })}
          </div>
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <Legend color="bg-emerald-500" text="Totals matched" />
            <Legend color="bg-red-500" text="Gap found" />
            <Legend color="bg-amber-500" text="Check failed" />
            <Legend color="bg-muted" text="No check" />
          </p>

          <ul className="divide-y rounded-lg border" aria-label="Latest nightly checks">
            {runs.map((run) => {
              const tone: Tone = run.status === 'balanced' ? 'ok' : run.status === 'drift' ? 'bad' : 'warn'
              return (
                <li key={run.runAt} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-3 py-2 text-sm">
                  <span className="min-w-0 text-muted-foreground">{fmtDateTime(run.runAt, tz)}</span>
                  <span className="flex flex-wrap items-center gap-2">
                    <StatusPill tone={tone}>{run.status === 'balanced' ? 'Totals matched' : run.status === 'drift' ? <span className="inline-flex items-center gap-1">Gap of {fmtJoules(Math.abs(run.gap), 2)} <Coin className="h-3.5 w-3.5" /></span> : 'Check failed'}</StatusPill>
                    {run.pendingCount > 0 && <StatusPill tone={run.outboxStalled ? 'bad' : 'info'}>{run.pendingCount} still being recorded</StatusPill>}
                  </span>
                </li>
              )
            })}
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
