'use client'

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { fmtCompact, fmtJoules, fmtPct } from '@/lib/wallet/format';
import type { SupplySlice } from '@/lib/wallet/format';

/**
 * Where the supply sits. Always stacked (ring above, legend below) so it fits the narrow side column at every width —
 * the shared DonutChart sets ring and legend side by side, which clips its legend in a column this narrow.
 */
export function SupplyDonut({ slices, centerValue }: { slices: SupplySlice[]; centerValue: string }) {
  const total = slices.reduce((a, s) => a + s.value, 0)
  return (
    <div className="flex min-w-0 flex-col items-center gap-4">
      <div className="relative h-[200px] w-[200px] max-w-full shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={slices} dataKey="value" nameKey="name" innerRadius="62%" outerRadius="94%" paddingAngle={2} strokeWidth={0} isAnimationActive={false}>
              {slices.map((s) => (
                <Cell key={s.name} fill={s.color} />
              ))}
            </Pie>
            <Tooltip
              content={({ active, payload }) =>
                active && payload?.length ? (
                  <div className="rounded-lg border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-lg">
                    <span className="font-semibold">{String(payload[0].name)}</span>: {fmtJoules(Number(payload[0].value), 2)} ({fmtPct(Number(payload[0].value), total)})
                  </div>
                ) : null
              }
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-bold tabular-nums">{centerValue}</span>
          <span className="text-[11px] text-muted-foreground">Joules</span>
        </div>
      </div>
      <ul className="w-full min-w-0 space-y-1.5 text-sm">
        {slices.map((s) => (
          <li key={s.name} className="flex min-w-0 items-center justify-between gap-3">
            <span className="flex min-w-0 items-center gap-2">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: s.color }} />
              <span className="truncate text-muted-foreground" title={s.name}>{s.name}</span>
            </span>
            <span className="shrink-0 font-semibold tabular-nums" title={`${fmtJoules(s.value, 6)} Joules`}>
              {fmtCompact(s.value)}
              <span className="ml-1.5 text-[11px] font-normal text-muted-foreground">{fmtPct(s.value, total)}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
