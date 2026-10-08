'use client'

import { Coin } from '../admin/ui'
import { useMemo, useState, useSyncExternalStore } from 'react'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { fmtCompact, fmtJoules, SERIES_OPTIONS, sumPoints, type ChartPoint, type SeriesGranularity } from '@/lib/wallet/format'

const GRID = 'hsl(var(--border) / 0.5)'
const AXIS = { fontSize: 11, fill: 'hsl(var(--muted-foreground))' }
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

/** 'YYYY-MM-DD' / 'YYYY-MM' -> parts. Pure string work: the server already bucketed in the viewer's zone, so no Date maths. */
function parts(date: string): { y: string; m: number; d: number } {
  const [y = '', m = '1', d = '1'] = date.split('-')
  return { y, m: Math.min(12, Math.max(1, Number(m))) - 1, d: Number(d) }
}

const tickLabel = (date: string, g: SeriesGranularity) => {
  const { y, m, d } = parts(date)
  if (g === 'month') return `${MONTHS[m]} ${y.slice(2)}`
  return g === 'week' ? `Wk of ${d} ${MONTHS[m]}` : `${d} ${MONTHS[m]}`
}

const headingLabel = (date: string, g: SeriesGranularity) => {
  const { y, m, d } = parts(date)
  if (g === 'month') return `${MONTHS_LONG[m]} ${y}`
  return `${g === 'week' ? 'Week of ' : ''}${d} ${MONTHS[m]} ${y}`
}

const subscribeMedia = (cb: () => void) => {
  const mq = window.matchMedia('(min-width: 640px)')
  mq.addEventListener('change', cb)
  return () => mq.removeEventListener('change', cb)
}
const useIsSmUp = () =>
  useSyncExternalStore(
    subscribeMedia,
    () => window.matchMedia('(min-width: 640px)').matches,
    () => true,
  )

/**
 * "How Joules moved": a clean line chart. The toggle chips above it are the legend (dot, label, period total); at least one
 * series always stays on. The caller owns loading, empty and error states, so this renders only when there is data to draw.
 */
export function MovementChart({ points, granularity }: { points: ChartPoint[]; granularity: SeriesGranularity }) {
  const [shown, setShown] = useState<string[]>(['issued', 'consumed'])
  const totals = useMemo(() => sumPoints(points), [points])
  const visible = SERIES_OPTIONS.filter((x) => shown.includes(x.key))
  const tall = useIsSmUp()

  return (
    <div className="min-w-0">
      <div className="mb-3 flex flex-wrap gap-1.5" role="group" aria-label="Lines shown on the chart">
        {SERIES_OPTIONS.map((opt) => {
          const on = shown.includes(opt.key)
          return (
            <button
              key={opt.key}
              type="button"
              aria-pressed={on}
              onClick={() => setShown((cur) => (on ? (cur.length > 1 ? cur.filter((k) => k !== opt.key) : cur) : [...cur, opt.key]))}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${on ? 'bg-background font-medium shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
            >
              <span className="h-2 w-2 rounded-full" style={{ background: opt.color, opacity: on ? 1 : 0.35 }} aria-hidden />
              {opt.label}
              <span className="tabular-nums text-muted-foreground" title={`${fmtJoules(totals[opt.key], 6)} Joules in this period`}>
                {fmtCompact(totals[opt.key])}
              </span>
            </button>
          )
        })}
      </div>
      <div className="h-[220px] w-full sm:h-[280px]" style={{ height: tall ? 280 : 220 }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={points} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
            <CartesianGrid stroke={GRID} vertical={false} />
            <XAxis dataKey="date" tick={AXIS} tickLine={false} axisLine={false} minTickGap={28} tickFormatter={(v) => tickLabel(String(v), granularity)} />
            <YAxis tick={AXIS} tickLine={false} axisLine={false} width={48} tickFormatter={(v) => fmtCompact(Number(v))} />
            <Tooltip
              cursor={{ stroke: GRID }}
              content={({ active, payload, label }: any) =>
                active && payload?.length ? (
                  <div className="rounded-lg border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-lg">
                    <p className="mb-1.5 font-semibold">{headingLabel(String(label), granularity)}</p>
                    <div className="!space-y-1">
                      {payload.map((p: any) => (
                        <div key={p.dataKey} className="flex items-center justify-between gap-6">
                          <span className="flex items-center gap-1.5 text-muted-foreground">
                            <span className="h-2 w-2 rounded-full" style={{ background: p.color }} aria-hidden />
                            {p.name}
                          </span>
                          <span className="inline-flex items-center gap-1 font-semibold tabular-nums">{fmtJoules(Number(p.value), 2)} <Coin className="h-3.5 w-3.5" /></span>
                        </div>
                      ))}
                      <p className="pt-0.5 text-muted-foreground">{fmtJoules(Number(payload[0]?.payload?.entries ?? 0), 0)} transactions</p>
                    </div>
                  </div>
                ) : null
              }
            />
            {visible.map((s) => (
              <Line key={s.key} type="monotone" dataKey={s.key} name={s.label} stroke={s.color} strokeWidth={2} dot={false} activeDot={{ r: 4 }} isAnimationActive={false} />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
