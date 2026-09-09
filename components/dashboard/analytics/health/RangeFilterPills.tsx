'use client'

import { cn } from '@/lib/utils'
import { RANGE_LABELS, RANGE_ORDER, type HealthDashboardRange } from './healthRange'

/**
 * The shared time-range filter for the Errors/Tasks/Delivery/Health tab bar —
 * all options laid out horizontally and always visible (no dropdown to open),
 * with the active one highlighted. A range a tab can't serve (e.g. "30d" on
 * Health, anything on Tasks) renders disabled rather than silently doing
 * nothing when clicked.
 */
export function RangeFilterPills({
  value,
  onChange,
  supportedValues,
  disabledReason,
}: {
  value: HealthDashboardRange
  onChange: (range: HealthDashboardRange) => void
  supportedValues: HealthDashboardRange[]
  disabledReason?: string
}) {
  return (
    <div
      role="radiogroup"
      aria-label="Time range"
      className="inline-flex items-center gap-0.5 rounded-full border bg-muted/40 p-1 shrink-0"
    >
      {RANGE_ORDER.map((opt) => {
        const isSupported = supportedValues.includes(opt)
        const isActive = value === opt

        return (
          <button
            key={opt}
            type="button"
            role="radio"
            aria-checked={isActive}
            disabled={!isSupported}
            title={!isSupported ? disabledReason : undefined}
            onClick={() => onChange(opt)}
            className={cn(
              'px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
              !isSupported && 'opacity-40 cursor-not-allowed',
              isSupported && !isActive && 'text-muted-foreground hover:text-secondary-foreground hover:bg-background/80',
              isActive && 'bg-primary text-primary-foreground shadow-sm',
            )}
          >
            {RANGE_LABELS[opt]}
          </button>
        )
      })}
    </div>
  )
}
