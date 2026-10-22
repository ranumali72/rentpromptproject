'use client'

import { useRef, useState, useSyncExternalStore } from 'react'
import { CalendarDays, Loader2, X } from 'lucide-react'
import type { DateRange } from 'react-day-picker'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverAnchor, PopoverContent } from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import { describeRangeLong, quickRanges, RANGE_PRESETS, todayInZone, validateCustomRange, type PresetId, type RangeState } from '@/lib/wallet/filters'
import { Segmented } from './ui'

const toYmd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const fromYmd = (s: string) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}
const dayCount = (from: string, to: string) => Math.round((Date.UTC(...ymdParts(to)) - Date.UTC(...ymdParts(from))) / 86_400_000) + 1
function ymdParts(s: string): [number, number, number] {
  const [y, m, d] = s.split('-').map(Number)
  return [y, m - 1, d]
}

type Choice = PresetId | 'custom'

const OPTIONS: { id: Choice; label: string }[] = [...RANGE_PRESETS.map((p) => ({ id: p.id as Choice, label: p.label })), { id: 'custom', label: 'Custom…' }]

const WIDE = '(min-width: 640px)'
const subscribeWide = (cb: () => void) => {
  const mq = window.matchMedia(WIDE)
  mq.addEventListener('change', cb)
  return () => mq.removeEventListener('change', cb)
}
/** True from 640px up: two calendar months fit side by side. Server render assumes narrow. */
const useWide = () => useSyncExternalStore(subscribeWide, () => window.matchMedia(WIDE).matches, () => false)

/**
 * The date filter shared by the Summary, Transactions and Approvals views. Presets apply at once. "Custom…" opens a popover
 * with quick picks and a range calendar, and Apply / Cancel live INSIDE it. Applying closes the popover, keeps Custom
 * highlighted and shows the range in a chip that turns into a spinner while the new data loads (`busy`). A custom range is
 * whole calendar days in the viewer's time zone, both ends included, which is how the server reads it.
 */
export function WalletFilterBar({
  range,
  onChange,
  tz,
  busy = false,
  className,
}: {
  range: RangeState
  onChange: (r: RangeState) => void
  tz: string
  busy?: boolean
  className?: string
}) {
  const today = todayInZone(tz)
  const wide = useWide()
  const anchorRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState({ from: '', to: '' })
  const [error, setError] = useState<string | null>(null)

  const choice: Choice = open || range.kind === 'custom' ? 'custom' : range.preset
  const draftTo = draft.to || draft.from // one click = that single day
  const selected: DateRange | undefined = draft.from ? { from: fromYmd(draft.from), to: draft.to ? fromYmd(draft.to) : undefined } : undefined

  const openPicker = () => {
    setError(null)
    setDraft(range.kind === 'custom' ? { from: range.from, to: range.to } : { from: '', to: '' })
    setOpen(true)
  }

  const pick = (c: Choice) => {
    if (c === 'custom') {
      if (!open) openPicker()
      return
    }
    setOpen(false)
    if (!(range.kind === 'preset' && range.preset === c)) onChange({ kind: 'preset', preset: c })
  }

  const apply = () => {
    const problem = validateCustomRange(draft.from, draftTo, today)
    setError(problem)
    if (problem) return
    setOpen(false)
    // Applying the range that is already active just closes the popover.
    if (!(range.kind === 'custom' && range.from === draft.from && range.to === draftTo)) onChange({ kind: 'custom', from: draft.from, to: draftTo })
  }

  const rangeText = describeRangeLong(range, tz)
  const quick = quickRanges(tz)
  const months = wide ? 2 : 1
  const firstMonth = selected?.from ?? (() => {
    const t = fromYmd(today)
    return months === 2 ? new Date(t.getFullYear(), t.getMonth() - 1, 1) : t
  })()

  return (
    <div className={cn(// The dashboard page pads its content px-2 / sm:px-4 / md:px-6; the bleed matches each step so it never overflows sideways.
      'sticky top-0 z-20 -mx-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b bg-background/95 px-2 py-2 backdrop-blur sm:-mx-4 sm:px-4 md:-mx-6 md:px-6', className)}>
      <Popover
        open={open}
        onOpenChange={(o) => {
          setOpen(o)
          if (!o) setError(null)
        }}
      >
        <PopoverAnchor asChild>
          <div ref={anchorRef} className="max-w-full">
            <Segmented label="Date range" value={choice} options={OPTIONS} onChange={pick} />
          </div>
        </PopoverAnchor>
        <PopoverContent
          align="start"
          className="z-50 max-h-[var(--radix-popover-content-available-height)] w-[calc(100vw-1rem)] overflow-y-auto whitespace-normal p-0 sm:w-auto"
          onInteractOutside={(e) => {
            // Clicking the Custom segment again must not close-then-reopen the popover.
            if (anchorRef.current?.contains(e.target as Node)) e.preventDefault()
          }}
        >
          <div className="border-b px-3 sm:px-4 py-3">
            <h4 className="!text-sm font-semibold">Choose dates</h4>
            <p className="text-xs text-muted-foreground">Click the first day, then the last day. Whole days, both ends included, up to 366 days.</p>
          </div>
          <div className="flex flex-col sm:flex-row">
            <div className="flex gap-1.5 overflow-x-auto border-b p-2 sm:w-36 sm:shrink-0 sm:flex-col sm:overflow-visible sm:border-b-0 sm:border-r">
              {quick.map((q) => (
                <Button
                  key={q.id}
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="shrink-0 justify-start whitespace-nowrap border sm:border-0"
                  onClick={() => {
                    setError(null)
                    setDraft({ from: q.from, to: q.to })
                  }}
                >
                  {q.label}
                </Button>
              ))}
            </div>
            <div className="flex min-w-0 justify-center overflow-x-auto">
              <Calendar
                key={months}
                mode="range"
                numberOfMonths={months}
                selected={selected}
                defaultMonth={firstMonth}
                disabled={{ after: fromYmd(today) }}
                onSelect={(r: DateRange | undefined) => {
                  setError(null)
                  setDraft({ from: r?.from ? toYmd(r.from) : '', to: r?.to ? toYmd(r.to) : '' })
                }}
              />
            </div>
          </div>
          <div className="!space-y-2 border-t px-3 sm:px-4 py-3">
            <p className="text-sm" aria-live="polite">
              {draft.from ? (
                <>
                  {describeRangeLong({ kind: 'custom', from: draft.from, to: draftTo }, tz)} <span className="text-muted-foreground">· {dayCount(draft.from, draftTo)} {dayCount(draft.from, draftTo) === 1 ? 'day' : 'days'}</span>
                </>
              ) : (
                <span className="text-muted-foreground">Pick a start and end day</span>
              )}
            </p>
            {error && (
              <p role="alert" className="text-xs font-medium text-red-400">
                {error}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="button" disabled={!draft.from} onClick={apply}>
                Apply
              </Button>
            </div>
          </div>
        </PopoverContent>
      </Popover>

      <div className="flex min-w-0 items-center gap-1.5" title={`Times in ${tz}`}>
        <span aria-live="polite" className="inline-flex min-w-0 items-center gap-2 rounded-md border bg-[hsl(var(--card))] px-2.5 py-1.5 text-sm">
          {busy ? (
            <>
              <Loader2 className="h-4 w-4 shrink-0 animate-spin text-muted-foreground" aria-hidden />
              <span className="text-muted-foreground">Updating…</span>
            </>
          ) : (
            <>
              <CalendarDays className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
              <span className="truncate">{rangeText}</span>
            </>
          )}
        </span>
        {range.kind === 'custom' && (
          <button
            type="button"
            aria-label="Clear custom dates"
            onClick={() => {
              setOpen(false)
              onChange({ kind: 'preset', preset: '30d' })
            }}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        )}
      </div>
    </div>
  )
}
