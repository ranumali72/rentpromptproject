'use client'

import { fmtJoules, fmtKpi, fmtPct } from '@/lib/wallet/format'
import type { SupplySlice } from '@/lib/wallet/format'

/**
 * Where all Joules are: one slim 100%-stacked bar (not a donut, so it reads at any width) with a legend beneath.
 * Every segment carries its label, exact amount and share in title/aria-label; the container summarises them.
 */
export function SupplyBreakdown({ slices }: { slices: SupplySlice[] }) {
  const total = slices.reduce((a, s) => a + s.value, 0)
  const summary = slices.map((s) => `${s.name} ${fmtPct(s.value, total)}`).join(', ')
  return (
    <div className="min-w-0 !space-y-3">
      <div role="img" aria-label={summary} className="flex h-3 w-full gap-0.5 overflow-hidden rounded-full bg-muted">
        {slices.map((s) => {
          const exact = `${s.name}: ${fmtJoules(s.value, 6)} Joules, ${fmtPct(s.value, total)}`
          return <div key={s.name} title={exact} aria-label={exact} className="h-full min-w-[3px]" style={{ background: s.color, flexGrow: s.value, flexBasis: 0 }} />
        })}
      </div>
      <ul className="grid [&.grid]:!grid-cols-[minmax(0,1fr)] [&.grid]:!gap-2 sm:[&.grid]:!grid-cols-3">
        {slices.map((s) => (
          <li key={s.name} className="flex min-w-0 items-start gap-2">
            <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: s.color }} aria-hidden />
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">{s.name}</p>
              <p className="text-sm font-semibold tabular-nums" title={`${fmtJoules(s.value, 6)} Joules`}>
                {fmtKpi(s.value)} <span className="font-normal text-muted-foreground">· {fmtPct(s.value, total)}</span>
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
