'use client'
import { cn } from '@/lib/utils'

/** Row order of `heatmap.cells` (ISO weeks: Monday first). */
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const
const HOUR_LABELS = new Set([0, 6, 12, 18])
const LEVELS = [0.1, 0.28, 0.5, 0.75, 1]

const hourText = (h: number) => `${String(h).padStart(2, '0')}:00`

/** Weekday x hour activity grid, shaded relative to the busiest hour. Plain CSS grid: 168 divs, no chart library. */
export function Heatmap({ cells, tz }: { cells: number[][]; tz: string }) {
  const max = Math.max(1, ...cells.flat())
  let peak = { d: 0, h: 0, v: 0 }
  cells.forEach((row, d) =>
    row.forEach((v, h) => {
      if (v > peak.v) peak = { d, h, v }
    }),
  )
  const level = (v: number) => (v <= 0 ? 0 : LEVELS[Math.min(LEVELS.length - 1, Math.ceil((v / max) * LEVELS.length) - 1)])

  return (
    <div>
      <div
        role="img"
        aria-label={peak.v ? `Activity by weekday and hour in ${tz}. Busiest: ${DAYS[peak.d]} ${hourText(peak.h)}` : 'No activity recorded by weekday and hour'}
        className="grid gap-[3px]"
        style={{ gridTemplateColumns: 'auto repeat(24, minmax(0, 1fr))' }}
      >
        {DAYS.map((day, d) => (
          <div key={day} className="contents">
            <span className="pr-1.5 text-[10px] leading-4 text-muted-foreground">{day}</span>
            {Array.from({ length: 24 }, (_, h) => {
              const v = cells[d]?.[h] ?? 0
              return (
                <span
                  key={h}
                  title={`${day} ${hourText(h)} · ${v.toLocaleString('en-US')} ${v === 1 ? 'event' : 'events'}`}
                  className={cn('h-4 rounded-[3px]', v <= 0 && 'bg-muted/60')}
                  style={v > 0 ? { backgroundColor: `hsl(var(--primary) / ${level(v)})` } : undefined}
                />
              )
            })}
          </div>
        ))}
        <span aria-hidden />
        {Array.from({ length: 24 }, (_, h) => (
          <span key={h} className="text-center text-[10px] leading-4 text-muted-foreground" aria-hidden>
            {HOUR_LABELS.has(h) ? h : ''}
          </span>
        ))}
      </div>
      <div className="mt-2 flex items-center justify-between text-[11px] text-muted-foreground">
        <span>
          {peak.v ? `Busiest: ${DAYS[peak.d]} ${hourText(peak.h)}` : 'No activity yet'} · {tz}
        </span>
        <span className="flex items-center gap-1" aria-hidden>
          Less
          {LEVELS.map((l) => (
            <span key={l} className="h-2.5 w-2.5 rounded-[2px]" style={{ backgroundColor: `hsl(var(--primary) / ${l})` }} />
          ))}
          More
        </span>
      </div>
    </div>
  )
}
