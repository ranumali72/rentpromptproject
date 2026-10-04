'use client'

import { useState } from 'react'
import { CalendarRange, Globe2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { RANGE_PRESETS, todayInZone, validateCustomRange, type PresetId, type RangeState } from '@/lib/wallet/filters'
import { Segmented } from './ui'

type Choice = PresetId | 'custom'

const OPTIONS = [...RANGE_PRESETS.map((p) => ({ id: p.id as Choice, label: p.label })), { id: 'custom' as Choice, label: 'Custom' }]

/**
 * The date filter shared by every wallet view. Presets are rolling windows ending now; a custom range is whole calendar
 * days in the viewer's own time zone (both ends included), which is exactly how the server will read it — and what the
 * "times shown in" note promises. A bad range is explained here, in the form, before a request is wasted on it.
 */
export function WalletFilterBar({ range, onChange, tz, className }: { range: RangeState; onChange: (r: RangeState) => void; tz: string; className?: string }) {
  const today = todayInZone(tz)
  const [draft, setDraft] = useState({ from: range.kind === 'custom' ? range.from : '', to: range.kind === 'custom' ? range.to : '' })
  const [error, setError] = useState<string | null>(null)
  const [editing, setEditing] = useState(range.kind === 'custom')

  const choice: Choice = range.kind === 'preset' ? range.preset : 'custom'

  const pick = (c: Choice) => {
    setError(null)
    if (c === 'custom') {
      setEditing(true)
      return
    }
    setEditing(false)
    onChange({ kind: 'preset', preset: c })
  }

  const apply = () => {
    const problem = validateCustomRange(draft.from, draft.to, today)
    setError(problem)
    if (!problem) onChange({ kind: 'custom', from: draft.from, to: draft.to })
  }

  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <CalendarRange className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
        <Segmented label="Date range" value={choice} options={OPTIONS} onChange={pick} />
        <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground" title="Day boundaries and all times follow your browser's time zone">
          <Globe2 className="h-3 w-3" aria-hidden /> Times shown in {tz}
        </span>
      </div>

      {editing && (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            apply()
          }}
          className="flex flex-wrap items-end gap-3 rounded-lg border bg-muted/30 p-3"
          aria-label="Custom date range"
          noValidate
        >
          <label className="flex min-w-0 flex-col gap-1 text-[11px] font-medium text-muted-foreground">
            From
            <input
              type="date"
              value={draft.from}
              max={today}
              onChange={(e) => setDraft((d) => ({ ...d, from: e.target.value }))}
              className="h-9 w-40 max-w-full rounded-md border bg-background px-2 text-sm text-foreground"
            />
          </label>
          <label className="flex min-w-0 flex-col gap-1 text-[11px] font-medium text-muted-foreground">
            To (included)
            <input
              type="date"
              value={draft.to}
              min={draft.from || undefined}
              onChange={(e) => setDraft((d) => ({ ...d, to: e.target.value }))}
              className="h-9 w-40 max-w-full rounded-md border bg-background px-2 text-sm text-foreground"
            />
          </label>
          <button type="submit" className="h-9 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90">
            Apply
          </button>
          <p className="basis-full text-[11px] text-muted-foreground">Whole days, both ends included. At most 366 days.</p>
          {error && (
            <p role="alert" className="basis-full text-xs font-medium text-red-400">
              {error}
            </p>
          )}
        </form>
      )}
    </div>
  )
}
