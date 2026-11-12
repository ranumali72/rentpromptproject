'use client'
import { useEffect, useRef, useState } from 'react'
import type { DateRange, Matcher } from 'react-day-picker'
import { CalendarDays } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'
import {
  addDays,
  dayInTz,
  formatDay,
  inclusiveDays,
  MAX_CUSTOM_DAYS,
  useAnalyticsFilter,
  windowText,
  type AnalyticsRange,
  type ServerWindow,
} from '@/app/hooks/use-analytics'

const PRESET_LABELS: Record<Exclude<AnalyticsRange, 'custom'>, string> = {
  '24h': 'Last 24 hours',
  '7d': 'Last 7 days',
  '30d': 'Last 30 days',
  '60d': 'Last 60 days',
  '90d': 'Last 90 days',
  '180d': 'Last 180 days',
  '365d': 'Last 365 days',
  all: 'All time',
}

export const DEFAULT_PRESETS: Exclude<AnalyticsRange, 'custom'>[] = ['24h', '7d', '30d', '60d', '90d', '180d', '365d', 'all']

/** Calendar-picker Date (local midnight) for a YYYY-MM-DD day, so the picker shows exactly that day. */
const dayToLocalDate = (day: string) => {
  const [y, m, d] = day.split('-').map(Number)
  return new Date(y, m - 1, d)
}
/** The day the admin clicked, as YYYY-MM-DD. */
const localDateToDay = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/**
 * The one date-range + timezone control for admin analytics. State lives in the URL
 * (?range=&from=&to=&tz=) via useAnalyticsFilter, so every hook that reads the filter
 * refetches when it changes. Custom ranges are inclusive calendar days in the chosen zone
 * (00:00 of the first day to 24:00 of the last), at most 731 days, never in the future.
 */
export function DateRangeControl({
  window: serverWindow,
  presets = DEFAULT_PRESETS,
  showWindow = true,
  size = 'default',
  className,
}: {
  /** The `window` a response reported; shown instead of a client-side guess when given. */
  window?: ServerWindow | null
  presets?: Exclude<AnalyticsRange, 'custom'>[]
  showWindow?: boolean
  /** 'lg' matches the 48px controls of the detail pages' toolbar. */
  size?: 'default' | 'lg'
  className?: string
}) {
  const h = size === 'lg' ? 'h-12 text-base' : 'h-9'
  const { range, from, to, tz, excludeStaff, setFilter } = useAnalyticsFilter()
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<DateRange | undefined>(undefined)

  // "Today" is measured in the selected zone, not the browser's.
  const today = dayInTz(new Date(), tz)
  const todayDate = dayToLocalDate(today)

  const customActive = range === 'custom' && !!from && !!to
  const label = customActive ? `${formatDay(from!)} – ${formatDay(to!)}` : 'Pick dates'

  // While only the first end is picked, keep the span within the 731-day limit.
  const pickedFrom = draft?.from && !draft.to ? localDateToDay(draft.from) : null
  const disabled: Matcher[] = [
    { after: todayDate },
    ...(pickedFrom
      ? [
          { before: dayToLocalDate(addDays(pickedFrom, -(MAX_CUSTOM_DAYS - 1))) },
          { after: dayToLocalDate(addDays(pickedFrom, MAX_CUSTOM_DAYS - 1) > today ? today : addDays(pickedFrom, MAX_CUSTOM_DAYS - 1)) },
        ]
      : []),
  ]

  const apply = (a: Date, b: Date) => {
    let f = localDateToDay(a)
    let t = localDateToDay(b)
    if (f > t) [f, t] = [t, f]
    if (t > today) t = today
    if (inclusiveDays(f, t) > MAX_CUSTOM_DAYS) f = addDays(t, -(MAX_CUSTOM_DAYS - 1))
    setFilter({ range: 'custom', from: f, to: t })
    setOpen(false)
  }

  // "Custom range…" was just chosen: open the calendar once the custom state has rendered AND the
  // dropdown has released focus (opening it earlier gets it dismissed immediately).
  const openAfterCustom = useRef(false)
  useEffect(() => {
    if (range !== 'custom' || !openAfterCustom.current) return
    openAfterCustom.current = false
    const t = setTimeout(() => setOpen(true), 200)
    return () => clearTimeout(t)
  }, [range])

  const onPreset = (v: string) => {
    if (v === 'custom') {
      // Start from the last 7 days so the window is always valid, then let the admin adjust it.
      const t = today
      const f = addDays(t, -6)
      setFilter({ range: 'custom', from: customActive ? from : f, to: customActive ? to : t })
      // Empty draft: the current range is only the label, so the first click starts a NEW range.
      setDraft(undefined)
      if (range === 'custom') setTimeout(() => setOpen(true), 200)
      else openAfterCustom.current = true
      return
    }
    setFilter({ range: v })
  }

  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <div className="flex flex-wrap items-center gap-2">
        <Select value={range} onValueChange={onPreset}>
          <SelectTrigger className={cn(h, size === 'lg' ? 'w-[190px] bg-card' : 'w-[170px]')} aria-label="Date range">
            <CalendarDays className="mr-2 h-4 w-4 shrink-0" aria-hidden />
            <SelectValue placeholder="Date range" />
          </SelectTrigger>
          <SelectContent>
            {presets.map((p) => (
              <SelectItem key={p} value={p}>
                {PRESET_LABELS[p]}
              </SelectItem>
            ))}
            <SelectItem value="custom">Custom range…</SelectItem>
          </SelectContent>
        </Select>
        {/* Staff are charged like every user, so they are counted by default; this leaves them out of every figure. */}
        <label
          className={cn('inline-flex cursor-pointer select-none items-center gap-2 rounded-md border px-3 text-sm', h, excludeStaff ? 'border-primary text-foreground' : 'text-muted-foreground')}
          title="Staff (admin accounts) are charged like every user and are counted by default. Tick to see customer-only figures."
        >
          <input type="checkbox" className="h-3.5 w-3.5 accent-primary" checked={!!excludeStaff} onChange={(e) => setFilter({ excludeStaff: e.target.checked })} />
          Exclude staff
        </label>

        {range === 'custom' && (
          <Popover
            open={open}
            onOpenChange={(next) => {
              setOpen(next)
              if (next) setDraft(undefined)
            }}
          >
            <PopoverTrigger asChild>
              <Button variant="outline" className={cn(h, 'gap-2 px-3 font-normal', size === 'lg' && 'bg-card')} aria-label={`Custom dates: ${label}. Change`}>
                <CalendarDays className="h-4 w-4 shrink-0" aria-hidden />
                <span className="truncate">{label}</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-auto p-0">
              <Calendar
                mode="range"
                numberOfMonths={1}
                selected={draft}
                defaultMonth={draft?.from ?? (customActive ? dayToLocalDate(to!) : todayDate)}
                disabled={disabled}
                onDayClick={(day: Date) => {
                  // Clicking the start day a second time means "just this one day".
                  if (draft?.from && localDateToDay(draft.from) === localDateToDay(day) && (!draft.to || localDateToDay(draft.to) === localDateToDay(day))) {
                    apply(day, day)
                  }
                }}
                onSelect={(r: DateRange | undefined) => {
                  setDraft(r)
                  if (r?.from && r?.to && r.from.getTime() !== r.to.getTime()) apply(r.from, r.to)
                }}
              />
              <div className="flex items-center justify-between gap-2 border-t p-2">
                <p className="max-w-[210px] text-[11px] leading-snug text-muted-foreground">
                  Pick a start and an end day (click one day twice for a single day). Both days are included.
                </p>
                <Button
                  size="sm"
                  className="h-8 shrink-0 px-4"
                  disabled={!draft?.from}
                  onClick={() => {
                    // A single day: the first click alone.
                    if (draft?.from) apply(draft.from, draft.to ?? draft.from)
                  }}
                >
                  Apply
                </Button>
              </div>
            </PopoverContent>
          </Popover>
        )}
      </div>
      {showWindow && (
        <p className="text-xs text-muted-foreground" data-testid="analytics-window" suppressHydrationWarning>
          {windowText({ range, from, to, tz }, serverWindow)}
        </p>
      )}
    </div>
  )
}
