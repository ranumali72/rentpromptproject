'use client'
import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { ChevronRight, Filter } from 'lucide-react'
import { dateTimeInTz } from '@/app/hooks/use-analytics'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { humanize, signedAmount, txnAriaSort } from '../adminTable'
import type { TxnSortValue } from '../adminTable'
import type { AdminTxnRow } from '../adminTypes'
import { JouleAmount, SortTh } from '../tableParts'
import { EmptyState } from '../ui'

const COLS = 7

const statusTone = (s?: string | null) =>
  !s || s === 'completed' || s === 'paid' ? 'text-muted-foreground' : s === 'pending' || s === 'processing' ? 'text-amber-600 dark:text-amber-400' : 'text-red-600 dark:text-red-400'

export function TransactionsList({
  rows,
  loading,
  tz,
  sort,
  onSortDate,
  onSortAmount,
  onFilterUser,
  onFilterModel,
  emptyText,
}: {
  rows: AdminTxnRow[]
  loading: boolean
  tz: string
  sort: TxnSortValue
  onSortDate: () => void
  onSortAmount: () => void
  onFilterUser: (u: { id: string; label: string }) => void
  onFilterModel: (m: { id: string; label: string }) => void
  emptyText: string
}) {
  const [open, setOpen] = useState<string | null>(null)
  return (
    <table className="w-full min-w-[960px] text-sm">
      {/* Unlike the overview, drill-downs and Rankings (staff excluded by default), this list is the raw ledger. */}
      <caption className="caption-top px-3 py-1.5 text-left text-[11px] text-muted-foreground">
        <span className="sr-only">Platform transactions, newest first unless sorted otherwise. </span>
        Raw ledger, staff included · e-mails masked (reveal from the user drawer)
      </caption>
      <thead className="border-b bg-muted/40">
        <tr>
          <SortTh label="Date" sort={txnAriaSort(sort, 'date')} onSort={onSortDate} className="w-[148px]" />
          <SortTh label="User" />
          <SortTh label="Category" />
          <SortTh label="Description" />
          <SortTh label="Source" />
          <SortTh label="Status" align="center" />
          <SortTh label="Amount" align="right" sort={txnAriaSort(sort, 'amount')} onSort={onSortAmount} />
        </tr>
      </thead>
      <tbody className="divide-y">
        {loading ? (
          Array.from({ length: 10 }).map((_, i) => (
            <tr key={i} className="h-[57px]">
              {Array.from({ length: COLS }).map((__, j) => (
                <td key={j} className="px-3 py-2">
                  <Skeleton className={cn('h-3.5', j === COLS - 1 ? 'ml-auto w-16' : j === 3 ? 'w-40' : 'w-24')} />
                </td>
              ))}
            </tr>
          ))
        ) : rows.length === 0 ? (
          <tr>
            <td colSpan={COLS}>
              <EmptyState text={emptyText} />
            </td>
          </tr>
        ) : (
          rows.map((t) => {
            const expanded = open === t.id
            const { sign } = signedAmount(t.type, t.amount)
            const u = t.user
            const handle = u?.username || u?.name
            const when = dateTimeInTz(t.createdAt, tz)
            const sourceLabel = t.model?.name || t.source?.label || humanize(t.source?.type)
            return (
              <Fragment key={t.id}>
                <tr className={cn('h-[57px] transition-colors hover:bg-muted/50', expanded && 'bg-muted/30')}>
                  <td className="whitespace-nowrap px-3 py-2 tabular-nums" suppressHydrationWarning>
                    <button
                      type="button"
                      aria-expanded={expanded}
                      aria-controls={`txn-${t.id}`}
                      aria-label={`${expanded ? 'Hide' : 'Show'} details for transaction on ${when.slice(0, 16)}`}
                      onClick={() => setOpen(expanded ? null : t.id)}
                      className="flex items-center gap-1.5 rounded-sm text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <ChevronRight className={cn('h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform', expanded && 'rotate-90')} aria-hidden />
                      <span>
                        <span className="block text-xs font-medium">{when.slice(0, 10)}</span>
                        <span className="block text-[11px] text-muted-foreground">{when.slice(11, 16)}</span>
                      </span>
                    </button>
                  </td>
                  <td className="max-w-[210px] px-3 py-2">
                    {u ? (
                      <div className="flex items-center gap-1">
                        <div className="min-w-0">
                          {handle ? (
                            <Link href={`/users/${encodeURIComponent(handle)}`} className="block truncate text-sm font-medium hover:text-primary hover:underline" title={u.name || handle}>
                              {u.name || handle}
                            </Link>
                          ) : (
                            <span className="block truncate text-sm font-medium">{u.name || 'Unknown'}</span>
                          )}
                          {u.email && (
                            <p className="truncate text-[11px] text-muted-foreground" title={u.email}>
                              {u.email}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => onFilterUser({ id: u.id, label: u.name || u.email || u.id })}
                          aria-label={`Only show transactions of ${u.name || u.email || 'this user'}`}
                          title="Filter to this user"
                          className="shrink-0 rounded p-1 text-muted-foreground/60 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <Filter className="h-3 w-3" />
                        </button>
                      </div>
                    ) : (
                      <span className="text-muted-foreground">System / deleted</span>
                    )}
                  </td>
                  <td className="max-w-[190px] px-3 py-2">
                    <span className="block max-w-full truncate rounded-full bg-muted px-2 py-0.5 text-xs font-medium" title={t.categoryLabel || humanize(t.category)}>
                      {t.categoryLabel || humanize(t.category)}
                    </span>
                  </td>
                  <td className="max-w-[260px] px-3 py-2">
                    <span className="block truncate text-sm" title={t.description || undefined}>
                      {t.description || '—'}
                    </span>
                  </td>
                  <td className="max-w-[170px] px-3 py-2">
                    {t.model ? (
                      <button
                        type="button"
                        onClick={() => onFilterModel({ id: t.model!.id, label: t.model!.name || t.model!.id })}
                        title="Filter to this model"
                        className="block max-w-full truncate rounded-sm text-left text-sm hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {sourceLabel}
                      </button>
                    ) : (
                      <span className="block truncate text-sm text-muted-foreground" title={sourceLabel || undefined}>
                        {sourceLabel || '—'}
                      </span>
                    )}
                  </td>
                  <td className="max-w-[110px] px-3 py-2 text-center">
                    <span className={cn('block truncate text-xs capitalize', statusTone(t.status))} title={t.status || 'completed'}>
                      {t.status || 'completed'}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-right font-medium">
                    <span className="sr-only">{t.type === 'credit' ? 'Credit' : 'Debit'} </span>
                    <JouleAmount value={Math.abs(Number(t.amount) || 0)} sign={sign} tone={t.type === 'credit' ? 'credit' : 'debit'} bold />
                  </td>
                </tr>
                {expanded && (
                  <tr id={`txn-${t.id}`} className="bg-muted/20">
                    <td colSpan={COLS} className="p-0">
                      <ExpandedBox>
                      <dl className="grid min-w-0 gap-x-6 gap-y-2 text-xs sm:grid-cols-2 lg:grid-cols-4">
                        <Detail label="Transaction ID" value={t.id} mono />
                        <Detail label="Wallet entry" value={t.walletEntryId} mono />
                        <Detail label="Idempotency key" value={t.idempotencyKey} mono />
                        <Detail label="Group" value={humanize(t.group)} />
                        <Detail label="Category key" value={t.category} mono />
                        <Detail label="Source" value={[humanize(t.source?.type), t.source?.label, t.source?.id].filter(Boolean).join(' · ')} />
                        <Detail label="Model" value={t.model ? `${t.model.name || ''} ${t.model.id}`.trim() : null} />
                        <Detail label="Description" value={t.description} />
                      </dl>
                      </ExpandedBox>
                    </td>
                  </tr>
                )}
              </Fragment>
            )
          })
        )}
      </tbody>
    </table>
  )
}

/**
 * Expanded-row content, capped to the width of the visible scroll container (not the wide table) and pinned to its left
 * edge, so it is never cut off or scrolled away on a narrow screen. The scroll container is the nearest [data-scroll-x].
 */
function ExpandedBox({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState<number | null>(null)
  useEffect(() => {
    const host = ref.current?.closest('[data-scroll-x]') as HTMLElement | null
    if (!host || typeof ResizeObserver === 'undefined') return
    // The observer fires once on observe(), then on every resize of the scroll container.
    const ro = new ResizeObserver(() => setWidth(host.clientWidth))
    ro.observe(host)
    return () => ro.disconnect()
  }, [])
  return (
    <div ref={ref} className="sticky left-0 box-border min-w-0 max-w-full px-4 py-3" style={width ? { width, maxWidth: width } : undefined}>
      {children}
    </div>
  )
}

function Detail({ label, value, mono }: { label: string; value?: string | null; mono?: boolean }) {
  return (
    <div className="min-w-0">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className={cn('mt-0.5 truncate', mono && 'font-mono')} title={value || undefined}>
        {value || '—'}
      </dd>
    </div>
  )
}
