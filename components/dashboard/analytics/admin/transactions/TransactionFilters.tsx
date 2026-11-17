'use client'
import { ChevronDown, Search, X } from 'lucide-react'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { humanize } from '../adminTable'
import { categoriesForGroup, type TxnCategoryOption, type TxnGroupOption } from '../txnFilters'

export interface TxnFilterState {
  group: string
  categories: string[]
  type: string
  status: string
}

/** Group chips: All + one per server group. A single-select radio-style row. */
export function GroupChips({ groups, value, onChange }: { groups: TxnGroupOption[]; value: string; onChange: (id: string) => void }) {
  const all = [{ id: 'all', label: 'All' }, ...groups]
  return (
    <div className="-mx-1 overflow-x-auto px-1 pb-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
      <div role="radiogroup" aria-label="Transaction group" className="flex w-max gap-1.5">
        {all.map((g) => {
          const active = (value || 'all') === g.id
          return (
            <button
              key={g.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(g.id)}
              className={cn(
                'h-8 whitespace-nowrap rounded-full border px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                active ? 'border-primary bg-primary text-primary-foreground' : 'bg-card text-muted-foreground hover:bg-muted hover:text-foreground',
              )}
            >
              {g.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function CategoryMultiSelect({
  options,
  group,
  selected,
  onChange,
}: {
  options: TxnCategoryOption[]
  group: string
  selected: string[]
  onChange: (next: string[]) => void
}) {
  const list = categoriesForGroup(options, group)
  const label = selected.length === 0 ? 'All categories' : selected.length === 1 ? (options.find((o) => o.id === selected[0])?.label ?? humanize(selected[0])) : `${selected.length} categories`
  const toggle = (id: string, on: boolean) => onChange(on ? Array.from(new Set(selected.concat(id))) : selected.filter((s) => s !== id))
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={`Categories: ${label}`}
          title={label}
          className="inline-flex h-9 w-[190px] max-w-full items-center justify-between gap-2 rounded-md border bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="truncate">{label}</span>
          <ChevronDown className="h-4 w-4 shrink-0 opacity-50" aria-hidden />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-64 p-1">
        <div className="flex items-center justify-between px-2 py-1.5">
          <span className="text-xs font-medium text-muted-foreground">Categories</span>
          {selected.length > 0 && (
            <button type="button" onClick={() => onChange([])} className="text-xs text-primary hover:underline">
              Clear
            </button>
          )}
        </div>
        <div className="max-h-72 overflow-y-auto">
          {list.length === 0 && <p className="px-2 py-3 text-xs text-muted-foreground">No categories in this group.</p>}
          {list.map((c) => (
            <label key={c.id} className="flex min-w-0 cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 text-sm hover:bg-muted" title={c.label}>
              <Checkbox checked={selected.includes(c.id)} onCheckedChange={(v) => toggle(c.id, v === true)} className="shrink-0" />
              <span className="min-w-0 truncate">{c.label}</span>
            </label>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  )
}

export function TypeStatusSelects({
  type,
  status,
  statuses,
  onType,
  onStatus,
}: {
  type: string
  status: string
  statuses: string[]
  onType: (v: string) => void
  onStatus: (v: string) => void
}) {
  return (
    <>
      <Select value={type} onValueChange={onType}>
        <SelectTrigger className="h-9 w-[130px] text-sm" aria-label="Transaction type">
          <SelectValue placeholder="Type" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All types</SelectItem>
          <SelectItem value="credit">Credits</SelectItem>
          <SelectItem value="debit">Debits</SelectItem>
        </SelectContent>
      </Select>
      <Select value={status} onValueChange={onStatus}>
        <SelectTrigger className="h-9 w-[140px] text-sm" aria-label="Status">
          <SelectValue placeholder="Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All statuses</SelectItem>
          {statuses.map((s) => (
            <SelectItem key={s} value={s}>
              {humanize(s)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </>
  )
}

export function SearchBox({ value, onChange, label, placeholder, className }: { value: string; onChange: (v: string) => void; label: string; placeholder: string; className?: string }) {
  return (
    <div className={cn('relative', className)}>
      <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" aria-hidden />
      <Input type="search" aria-label={label} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} maxLength={100} className="h-9 pl-9 text-sm" />
    </div>
  )
}

export function AmountRange({
  min,
  max,
  onMin,
  onMax,
  invalid,
}: {
  min: string
  max: string
  onMin: (v: string) => void
  onMax: (v: string) => void
  invalid: boolean
}) {
  const cls = cn('h-9 w-[86px] text-sm tabular-nums', invalid && 'border-red-500 focus-visible:ring-red-500')
  return (
    <div className="flex items-center gap-1.5" role="group" aria-label="Amount range in joules">
      <Input type="number" inputMode="decimal" min={0} step="any" aria-label="Minimum amount" aria-invalid={invalid} placeholder="Min" value={min} onChange={(e) => onMin(e.target.value)} className={cls} />
      <span className="text-muted-foreground" aria-hidden>
        –
      </span>
      <Input type="number" inputMode="decimal" min={0} step="any" aria-label="Maximum amount" aria-invalid={invalid} placeholder="Max" value={max} onChange={(e) => onMax(e.target.value)} className={cls} />
    </div>
  )
}

export function ActiveChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex h-7 max-w-full items-center gap-1 rounded-full border bg-muted/50 pl-2.5 pr-1 text-xs sm:max-w-[320px]" title={label}>
      <span className="min-w-0 truncate">{label}</span>
      <button type="button" onClick={onRemove} aria-label={`Remove filter: ${label}`} className="rounded-full p-1 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <X className="h-3 w-3" />
      </button>
    </span>
  )
}
