'use client'
import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, ChevronsUpDown, Download, Info, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import { Coin } from './ui'
import { fmtJoules, pageWindow, rangeSummary, toQueryString, type Params } from './adminTable'

const API_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL || 'http://localhost:3001'

type AriaSort = 'ascending' | 'descending' | 'none'

/** Sortable column header: a real button inside the th, aria-sort on the th, arrows only for meaning. */
export function SortTh({
  label,
  sort,
  onSort,
  align = 'left',
  className,
  title,
}: {
  label: ReactNode
  /** Current aria-sort state of this column; undefined makes the header static. */
  sort?: AriaSort
  onSort?: () => void
  align?: 'left' | 'right' | 'center'
  className?: string
  title?: string
}) {
  const Icon = sort === 'ascending' ? ArrowUp : sort === 'descending' ? ArrowDown : ChevronsUpDown
  const alignCls = align === 'right' ? 'text-right' : align === 'center' ? 'text-center' : 'text-left'
  return (
    <th
      scope="col"
      aria-sort={onSort ? sort : undefined}
      title={title}
      className={cn('whitespace-nowrap px-3 py-2.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground', alignCls, className)}
    >
      {onSort ? (
        <button
          type="button"
          onClick={onSort}
          className={cn(
            'inline-flex items-center gap-1 rounded-sm uppercase tracking-wide transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            sort && sort !== 'none' && 'text-foreground',
            align === 'right' && 'flex-row-reverse',
          )}
        >
          {label}
          <Icon className={cn('h-3 w-3 shrink-0', sort === 'none' && 'opacity-40')} aria-hidden />
        </button>
      ) : (
        label
      )}
    </th>
  )
}

/** Joule amount with the coin icon; `tone` colours it only when it carries meaning (credit / debit). */
export function JouleAmount({
  value,
  sign,
  tone,
  className,
  bold = false,
}: {
  value: number | null | undefined
  sign?: '+' | '−'
  tone?: 'credit' | 'debit'
  className?: string
  bold?: boolean
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center justify-end gap-1 whitespace-nowrap tabular-nums',
        bold && 'font-semibold',
        tone === 'credit' && 'text-green-600 dark:text-green-400',
        tone === 'debit' && 'text-red-600 dark:text-red-400',
        className,
      )}
    >
      {sign && <span aria-hidden>{sign}</span>}
      {fmtJoules(value)}
      <Coin className="h-3 w-3" />
    </span>
  )
}

/** Numbered pager. Buttons are real links to page numbers (aria-current on the active one). */
export function Pager({
  page,
  totalPages,
  totalDocs,
  limit,
  capped = false,
  onPage,
  busy = false,
}: {
  page: number
  totalPages: number
  totalDocs: number
  limit: number
  capped?: boolean
  onPage: (p: number) => void
  busy?: boolean
}) {
  const pages = pageWindow(page, totalPages)
  const btn =
    'inline-flex h-8 min-w-8 items-center justify-center rounded-md border px-2 text-xs font-medium tabular-nums transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40'
  return (
    <nav aria-label="Pagination" className="flex flex-col items-center justify-between gap-2 border-t px-3 py-2.5 sm:flex-row sm:px-4">
      <p className="text-xs tabular-nums text-muted-foreground" aria-live="polite">
        {rangeSummary(page, limit, totalDocs, capped)}
      </p>
      {totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-center gap-1">
          <button type="button" className={btn} disabled={page <= 1 || busy} onClick={() => onPage(page - 1)} aria-label="Previous page">
            <ChevronLeft className="h-4 w-4" />
          </button>
          {pages.map((p, i) =>
            p === null ? (
              <span key={`e${i}`} className="px-1 text-xs text-muted-foreground" aria-hidden>
                …
              </span>
            ) : (
              <button
                key={p}
                type="button"
                className={cn(btn, p === page && 'border-primary bg-primary text-primary-foreground hover:bg-primary/90')}
                aria-current={p === page ? 'page' : undefined}
                aria-label={`Page ${p}`}
                disabled={busy && p !== page}
                onClick={() => p !== page && onPage(p)}
              >
                {p}
              </button>
            ),
          )}
          <button type="button" className={btn} disabled={page >= totalPages || busy} onClick={() => onPage(page + 1)} aria-label="Next page">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </nav>
  )
}

const filenameFrom = (res: Response, fallback: string) => {
  const m = /filename="?([^";]+)"?/i.exec(res.headers.get('Content-Disposition') || '')
  return m?.[1] || fallback
}

/**
 * CSV from the backend admin export endpoint with exactly the filters the table is showing
 * (same download pattern as AdminExport / the detail view's ServerExportButton).
 */
export function ServerCsvButton({
  dataset,
  params,
  fallbackName,
  label = 'Export CSV',
  disabled,
  size = 'sm',
}: {
  dataset: 'models-performance' | 'model-runs' | 'transactions' | 'rankings'
  /** Window + every active filter, but no page / limit. */
  params: Params
  fallbackName: string
  label?: string
  disabled?: boolean
  size?: 'sm' | 'default'
}) {
  const [busy, setBusy] = useState(false)
  const [slot, setSlot] = useState<HTMLElement | null>(null)
  // The slot only exists in the browser, after the page header has rendered: it can only be looked up in an effect.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setSlot(document.getElementById(EXPORT_SLOT_ID)), [])
  const run = async () => {
    if (busy) return
    setBusy(true)
    try {
      const qs = toQueryString({ ...params, dataset, format: 'csv' })
      const res = await fetch(`${API_URL}/api/analytics/admin/export?${qs}`, { credentials: 'include' })
      if (!res.ok) {
        let msg = `HTTP ${res.status}`
        try {
          msg = (await res.json())?.error || msg
        } catch {}
        throw new Error(msg)
      }
      const rows = Number(res.headers.get('X-Export-Row-Count') || NaN)
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = filenameFrom(res, fallbackName)
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      if (res.headers.get('X-Export-Truncated') === 'true') toast.warning('Export stopped at the row limit. Narrow the filters or date range and export again.', { duration: 10000 })
      else if (rows === 0) toast.info('No records match these filters; the file has headers only.')
    } catch (e: any) {
      toast.error(`Export failed: ${e?.message || 'unknown error'}`)
    } finally {
      setBusy(false)
    }
  }
  const button = (
    <Button type="button" variant="outline" size={size} onClick={run} disabled={disabled || busy} className="h-9 gap-2 rounded-lg px-3 text-sm font-medium">
      {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
      {busy ? 'Exporting…' : label}
    </Button>
  )
  // On the detail pages the button sits in the page header beside the date range; elsewhere it stays where it is rendered.
  return slot ? createPortal(button, slot) : button
}

/** Data notes live behind a small info icon (popover), not a block of text in the page. */
export function DataNotes({ notes, className }: { notes?: string[]; className?: string }) {
  if (!notes?.length) return null
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label="About this data"
          title="About this data"
          className={cn('inline-flex h-7 w-7 items-center justify-center rounded-full border bg-card text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', className)}
        >
          <Info className="h-3.5 w-3.5" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="max-h-[70vh] w-[min(92vw,26rem)] overflow-y-auto p-3">
        <p className="mb-1.5 text-xs font-medium">About this data</p>
        <ul className="list-disc space-y-1.5 pl-4 text-xs text-muted-foreground">
          {notes.map((n, i) => (
            <li key={i} className="break-words">
              {n}
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  )
}

/** Header slot beside the date-range control: the detail view renders <div id={EXPORT_SLOT_ID} /> there. */
export const EXPORT_SLOT_ID = 'admin-export-slot'

/** Inline error block with retry, used by both tables. */
export function ErrorState({ message, onRetry }: { message?: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 px-4 py-10 text-center text-sm">
      <p className="max-w-full break-words font-medium text-red-600 dark:text-red-400">{message || 'Could not load this data.'}</p>
      <p className="text-xs text-muted-foreground">This is a connection or permissions problem; your filters are unchanged.</p>
      {onRetry && (
        <Button type="button" variant="outline" size="sm" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  )
}
