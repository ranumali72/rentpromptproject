'use client'
import { cn } from '@/lib/utils'
import { CATEGORY_META, CATEGORY_ORDER } from '../activityDisplay'
import type { ActivityCategory } from '../activityTypes'
import type { ActivityFilters } from '../usersTable'

function FilterSwitch({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="group inline-flex items-center gap-2 rounded-md text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className={cn('relative h-4 w-7 shrink-0 rounded-full transition-colors motion-reduce:transition-none', checked ? 'bg-primary' : 'bg-muted-foreground/30')}>
        <span className={cn('absolute left-0.5 top-0.5 h-3 w-3 rounded-full bg-background shadow transition-transform motion-reduce:transition-none', checked && 'translate-x-3')} />
      </span>
      {label}
    </button>
  )
}

const chip = 'inline-flex h-7 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'

/** Category chips (none selected = all areas) and the three timeline switches. */
export function ActivityFilterBar({ filters, onChange, showGuestToggle }: { filters: ActivityFilters; onChange: (next: ActivityFilters) => void; showGuestToggle: boolean }) {
  const toggle = (c: ActivityCategory) =>
    onChange({ ...filters, categories: filters.categories.includes(c) ? filters.categories.filter((x) => x !== c) : [...filters.categories, c] })
  return (
    <div className="space-y-3">
      <div className="-mx-1 overflow-x-auto px-1 pb-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        <div className="flex w-max gap-1.5" role="group" aria-label="Filter by area">
          <button type="button" aria-pressed={filters.categories.length === 0} onClick={() => onChange({ ...filters, categories: [] })} className={cn(chip, filters.categories.length === 0 ? 'border-primary bg-primary text-primary-foreground' : 'bg-card text-muted-foreground hover:bg-muted hover:text-foreground')}>
            All areas
          </button>
          {CATEGORY_ORDER.map((c) => {
            const { label, icon: Icon, color } = CATEGORY_META[c]
            const on = filters.categories.includes(c)
            return (
              <button key={c} type="button" aria-pressed={on} onClick={() => toggle(c)} className={cn(chip, on ? 'border-primary/60 bg-primary/10 text-foreground' : 'bg-card text-muted-foreground hover:bg-muted hover:text-foreground')}>
                <Icon className="h-3.5 w-3.5" style={{ color }} aria-hidden />
                {label}
              </button>
            )
          })}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <FilterSwitch label="Key events only" checked={filters.keyOnly} onChange={(keyOnly) => onChange({ ...filters, keyOnly })} />
        <FilterSwitch label="Failures only" checked={filters.failsOnly} onChange={(failsOnly) => onChange({ ...filters, failsOnly })} />
        {showGuestToggle && <FilterSwitch label="Include guest activity" checked={filters.includeGuest} onChange={(includeGuest) => onChange({ ...filters, includeGuest })} />}
      </div>
    </div>
  )
}
