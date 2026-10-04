'use client'

import { Loader2, Search, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { FLOW_OPTIONS, FUNDED_BY_OPTIONS, interpretSearch, isValidAmount, type EntryFilters } from '@/lib/wallet/filters'
import { flowLabel } from '@/lib/wallet/format'

export interface CategoryOption {
  id: string
  label: string
  flow: string
}

const fieldCls = 'h-9 w-full min-w-0 rounded-md border bg-background px-2 text-sm'
const bad = 'border-red-500/60 focus-visible:ring-red-500/40'

const Labeled = ({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) => (
  <label className={cn('flex min-w-0 flex-col gap-1 text-xs font-medium text-muted-foreground', className)}>
    {label}
    {children}
  </label>
)

const minBad = (f: EntryFilters) =>
  (!!f.minAmount.trim() && !isValidAmount(f.minAmount)) ||
  (!!f.minAmount.trim() && !!f.maxAmount.trim() && isValidAmount(f.minAmount) && isValidAmount(f.maxAmount) && Number(f.minAmount) > Number(f.maxAmount))
const maxBad = (f: EntryFilters) => !!f.maxAmount.trim() && !isValidAmount(f.maxAmount)

/** Search by e-mail or by order / payout / bounty id. The spinner shows while the box is waiting to be sent or the result is loading. */
export function EntrySearchBox({ value, onChange, busy }: { value: string; onChange: (v: string) => void; busy: boolean }) {
  const s = interpretSearch(value)
  const invalid = !!s && 'error' in s
  return (
    <div className="relative min-w-0 flex-1">
      <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" aria-hidden />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search by e-mail, order id or payout id"
        aria-label="Search by e-mail, order id or payout id"
        aria-invalid={invalid || undefined}
        maxLength={120}
        autoComplete="off"
        className={cn(fieldCls, 'pl-9 pr-16', invalid && bad)}
      />
      <span className="absolute right-2 top-1.5 flex items-center gap-1">
        {busy && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" aria-hidden />}
        {busy && <span className="sr-only">Searching</span>}
        {value && (
          <button type="button" onClick={() => onChange('')} aria-label="Clear search" className="rounded p-1 text-muted-foreground hover:text-foreground">
            <X className="h-3.5 w-3.5" aria-hidden />
          </button>
        )}
      </span>
    </div>
  )
}

/** The note under the toolbar saying how the search box was understood. */
export function SearchNote({ search }: { search: string }) {
  const s = interpretSearch(search)
  if (!s || 'error' in s) return null
  return <p className="text-xs text-muted-foreground">{s.param === 'counterpartyEmail' ? "Searching for this person's transactions" : 'Matching an order, payout or bounty id'}</p>
}

/** The inline filters grid (type, paid for by, direction, amounts, categories). Search lives in the toolbar. */
export function EntryFilterPanel({ filters, onChange, categories }: { filters: EntryFilters; onChange: (f: EntryFilters) => void; categories: CategoryOption[] }) {
  const set = <K extends keyof EntryFilters>(k: K, v: EntryFilters[K]) => onChange({ ...filters, [k]: v })

  // Group categories under their type so a long list is scannable.
  const groups = categories.reduce<Record<string, CategoryOption[]>>((acc, c) => ((acc[c.flow] ??= []).push(c), acc), {})
  const toggleCategory = (id: string) => set('category', filters.category.includes(id) ? filters.category.filter((c) => c !== id) : [...filters.category, id])

  return (
    <div className="!space-y-3 sm:!space-y-4 sm:rounded-lg sm:border sm:bg-muted/30 sm:p-4">
      <div className="grid [&.grid]:!grid-cols-[minmax(0,1fr)] [&.grid]:!gap-3 sm:[&.grid]:!grid-cols-2 lg:[&.grid]:!grid-cols-4">
        <Labeled label="Type">
          <select value={filters.flow} onChange={(e) => set('flow', e.target.value)} className={fieldCls}>
            <option value="">Any</option>
            {FLOW_OPTIONS.map((f) => (
              <option key={f.id} value={f.id}>{f.label}</option>
            ))}
          </select>
        </Labeled>
        <Labeled label="Paid for by">
          <select value={filters.fundedBy} onChange={(e) => set('fundedBy', e.target.value)} className={fieldCls}>
            <option value="">Any</option>
            {FUNDED_BY_OPTIONS.map((f) => (
              <option key={f.id} value={f.id}>{f.label}</option>
            ))}
          </select>
        </Labeled>
        <Labeled label="Direction">
          <select value={filters.direction} onChange={(e) => set('direction', e.target.value)} className={fieldCls}>
            <option value="">Any</option>
            <option value="credit">Into the platform wallet</option>
            <option value="debit">Out of the platform wallet</option>
          </select>
        </Labeled>
        <div className="grid grid-cols-2 [&.grid]:!gap-2">
          <Labeled label="Smallest amount">
            <input inputMode="decimal" value={filters.minAmount} onChange={(e) => set('minAmount', e.target.value)} placeholder="0" aria-invalid={minBad(filters) || undefined} className={cn(fieldCls, minBad(filters) && bad)} />
          </Labeled>
          <Labeled label="Largest amount">
            <input inputMode="decimal" value={filters.maxAmount} onChange={(e) => set('maxAmount', e.target.value)} placeholder="any" aria-invalid={maxBad(filters) || undefined} className={cn(fieldCls, maxBad(filters) && bad)} />
          </Labeled>
        </div>
      </div>

      {categories.length > 0 && (
        <fieldset className="min-w-0">
          <legend className="mb-2 text-xs font-medium text-muted-foreground">Categories {filters.category.length > 0 && `(${filters.category.length} selected)`}</legend>
          <div className="!space-y-2">
            {Object.entries(groups).map(([flow, items]) => (
              <div key={flow} className="flex flex-wrap items-center gap-1.5">
                <span className="w-full shrink-0 text-xs font-semibold text-muted-foreground sm:w-32">{flowLabel(flow)}</span>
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
  )
}
