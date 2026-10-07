'use client'

import type { ReactNode } from 'react'
import { Search, X } from 'lucide-react'
import { cn } from '@/lib/utils'

/** Plain text filter input used across Health tabs — labelled for screen readers, clearable, 12px+ text. */
export function FilterTextInput({
  label,
  value,
  onChange,
  placeholder,
  className,
  invalidHint,
  mono,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
  /** Shown under the input (and exposed as its description) when the current value can't be applied. */
  invalidHint?: string
  mono?: boolean
}) {
  const id = `f-${label.replace(/\W+/g, '-').toLowerCase()}`
  return (
    <div className={cn('flex flex-col gap-1 min-w-0', className)}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <div className="relative">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
        <input
          id={id}
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder ?? label}
          aria-describedby={invalidHint ? `${id}-hint` : undefined}
          aria-invalid={invalidHint ? true : undefined}
          className={cn(
            'h-8 w-full rounded-md border bg-background pl-8 pr-7 text-xs text-foreground placeholder:text-muted-foreground',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            invalidHint && 'border-status-warning/60',
            mono && 'font-mono',
          )}
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label={`Clear ${label}`}
            className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
      {invalidHint && (
        <p id={`${id}-hint`} className="text-xs text-status-warning">
          {invalidHint}
        </p>
      )}
    </div>
  )
}

/** A checkbox styled as a pill — the checkmark (not only the colour) shows it's on. */
export function FilterToggle({
  checked,
  onChange,
  children,
}: {
  checked: boolean
  onChange: (checked: boolean) => void
  children: ReactNode
}) {
  return (
    <label
      className={cn(
        'inline-flex h-8 cursor-pointer select-none items-center gap-1.5 rounded-md border px-2.5 text-xs transition-colors',
        'focus-within:ring-2 focus-within:ring-ring',
        checked ? 'border-primary/40 bg-primary/10 text-foreground' : 'text-muted-foreground hover:bg-muted/40',
      )}
    >
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-3.5 w-3.5 accent-primary" />
      {children}
    </label>
  )
}

/** Prev/Next pager shared by the paginated Health lists. */
export function Pager({
  page,
  totalPages,
  summary,
  onPage,
}: {
  page: number
  totalPages: number
  summary: ReactNode
  onPage: (page: number) => void
}) {
  if (totalPages <= 1) return null
  const btn =
    'inline-flex items-center gap-1 rounded border px-2.5 py-1 text-xs text-foreground hover:bg-muted/40 disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-3 pt-2">
      <p className="text-xs text-muted-foreground">{summary}</p>
      <div className="flex items-center gap-2">
        <button type="button" className={btn} onClick={() => onPage(Math.max(1, page - 1))} disabled={page <= 1}>
          ‹ Prev
        </button>
        <button type="button" className={btn} onClick={() => onPage(Math.min(totalPages, page + 1))} disabled={page >= totalPages}>
          Next ›
        </button>
      </div>
    </nav>
  )
}
