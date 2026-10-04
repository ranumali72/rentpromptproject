'use client'

import { useState } from 'react'
import { ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { FLOW_OPTIONS, FUNDED_BY_OPTIONS, activeFilterCount, filterProblems, type EntryFilters } from '@/lib/wallet/filters'
import { humanize } from '@/lib/wallet/format'
import { StatusPill } from './ui'

export interface CategoryOption {
  id: string
  label: string
  flow: string
}

const selectCls = 'h-9 w-full min-w-0 rounded-md border bg-background px-2 text-sm'
const inputCls = 'h-9 w-full min-w-0 rounded-md border bg-background px-2 text-sm'

const Labeled = ({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) => (
  <label className={cn('flex min-w-0 flex-col gap-1 text-[11px] font-medium text-muted-foreground', className)}>
    {label}
    {children}
  </label>
)

/**
 * The statement's filters. The search box takes an e-mail address OR an order / payout / bounty id OR an idempotency key —
 * the three ways someone actually looks for a movement — and says plainly what it understood. Nothing is sent until the
 * filters are valid, so a typo is explained here rather than returned as an error.
 */
export function EntryFilterPanel({
  filters,
  onChange,
  onReset,
  categories,
  today,
}: {
  filters: EntryFilters
  onChange: (f: EntryFilters) => void
  onReset: () => void
  categories: CategoryOption[]
  today: string
}) {
  const [open, setOpen] = useState(false)
  const count = activeFilterCount(filters)
  const problems = filterProblems(filters, today)
  const set = <K extends keyof EntryFilters>(k: K, v: EntryFilters[K]) => onChange({ ...filters, [k]: v })

  // Group categories under their flow so a long list is scannable.
  const groups = categories.reduce<Record<string, CategoryOption[]>>((acc, c) => ((acc[c.flow] ??= []).push(c), acc), {})
  const toggleCategory = (id: string) =>
    set('category', filters.category.includes(id) ? filters.category.filter((c) => c !== id) : [...filters.category, id])

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-0 flex-1 basis-60">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" aria-hidden />
          <input
            type="search"
            value={filters.search}
            onChange={(e) => set('search', e.target.value)}
            placeholder="E-mail, order id, payout id or key"
            aria-label="Search entries by e-mail, order id, payout id or idempotency key"
            maxLength={120}
            className={cn(inputCls, 'pl-9')}
          />
        </div>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="inline-flex h-9 items-center gap-2 rounded-md border bg-card px-3 text-sm font-medium hover:bg-muted"
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden /> Filters
          {count > 0 && <span className="rounded-full bg-primary px-1.5 text-[10px] font-bold text-primary-foreground">{count}</span>}
          <ChevronDown className={cn('h-4 w-4 transition-transform', open && 'rotate-180')} aria-hidden />
        </button>
        {count > 0 && (
          <button type="button" onClick={onReset} className="inline-flex h-9 items-center gap-1 rounded-md px-2 text-sm text-muted-foreground hover:text-foreground">
            <X className="h-4 w-4" aria-hidden /> Clear
          </button>
        )}
      </div>

      {open && (
        <div className="space-y-4 rounded-lg border bg-muted/30 p-3 sm:p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Labeled label="Kind of movement">
              <select value={filters.flow} onChange={(e) => set('flow', e.target.value)} className={selectCls}>
                <option value="">Any</option>
                {FLOW_OPTIONS.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.label}
                  </option>
                ))}
              </select>
            </Labeled>
            <Labeled label="Funded by">
              <select value={filters.fundedBy} onChange={(e) => set('fundedBy', e.target.value)} className={selectCls}>
                <option value="">Any</option>
                {FUNDED_BY_OPTIONS.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.label}
                  </option>
                ))}
              </select>
            </Labeled>
            <Labeled label="Direction (wallet)">
              <select value={filters.direction} onChange={(e) => set('direction', e.target.value)} className={selectCls}>
                <option value="">Any</option>
                <option value="credit">Into the wallet</option>
                <option value="debit">Out of the wallet</option>
              </select>
            </Labeled>
            <div className="grid grid-cols-2 gap-2">
              <Labeled label="Min amount">
                <input inputMode="decimal" value={filters.minAmount} onChange={(e) => set('minAmount', e.target.value)} placeholder="0" className={inputCls} />
              </Labeled>
              <Labeled label="Max amount">
                <input inputMode="decimal" value={filters.maxAmount} onChange={(e) => set('maxAmount', e.target.value)} placeholder="any" className={inputCls} />
              </Labeled>
            </div>
          </div>

          {categories.length > 0 && (
            <fieldset className="min-w-0">
              <legend className="mb-2 text-[11px] font-medium text-muted-foreground">Categories {filters.category.length > 0 && `(${filters.category.length} selected)`}</legend>
              <div className="space-y-2">
                {Object.entries(groups).map(([flow, items]) => (
                  <div key={flow} className="flex flex-wrap items-center gap-1.5">
                    <span className="w-24 shrink-0 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">{humanize(flow)}</span>
                    {items.map((c) => {
                      const on = filters.category.includes(c.id)
                      return (
                        <button
                          key={c.id}
                          type="button"
                          aria-pressed={on}
                          onClick={() => toggleCategory(c.id)}
                          className={cn(
                            'max-w-full truncate rounded-full border px-2.5 py-1 text-xs transition-colors',
                            on ? 'border-primary bg-primary text-primary-foreground' : 'bg-background text-muted-foreground hover:text-foreground',
                          )}
                          title={c.label}
                        >
                          {c.label}
                        </button>
                      )
                    })}
                  </div>
                ))}
              </div>
            </fieldset>
          )}
        </div>
      )}

      {problems.length > 0 && (
        <ul role="alert" className="space-y-1 rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-300">
          {problems.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      )}
      {filters.search.trim() && problems.length === 0 && (
        <p className="text-[11px] text-muted-foreground">
          {filters.search.includes('@') ? (
            <StatusPill tone="info">Looking up the person by e-mail</StatusPill>
          ) : (
            <StatusPill tone="info">Matching an order / payout / bounty id or key</StatusPill>
          )}
        </p>
      )}
    </div>
  )
}
