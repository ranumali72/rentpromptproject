'use client'

import { useMemo, useState } from 'react'
import { Download, Loader2, ReceiptText } from 'lucide-react'
import { toast } from 'sonner'
import { defaultFilters, describeRange, filterProblems, todayInZone, type EntryFilters, type RangeState } from '@/lib/wallet/filters'
import { fmtDateTime, fmtJoules, middleEllipsis, friendlyError } from '@/lib/wallet/format';
import { EmptyState, Panel } from '../admin/ui'
import { downloadStatementCsv, useWalletEntries, useWalletOverview } from './api'
import { EntryDetail } from './EntryDetail'
import { EntryFilterPanel } from './EntryFilterPanel'
import type { EntryDto } from './types'
import { Amount, ErrorNote, Shimmer, StatusPill } from './ui'

const flowTone = (flow: string) => (flow === 'issuance' ? 'info' : flow === 'commission' ? 'ok' : flow === 'redemption' ? 'bad' : flow === 'mint' ? 'warn' : 'muted')

/** Signed from the WALLET's side: money into the wallet is positive. The words say so too, not just the sign. */
const walletAmount = (e: EntryDto) => (e.direction === 'credit' ? e.amount : -e.amount)

function WhoCell({ e }: { e: EntryDto }) {
  const p = e.counterpartyUser
  return (
    <span className="block min-w-0">
      <span className="block truncate" title={p?.email ?? undefined}>
        {p ? (p.name || p.email || 'User') : e.counterpartyType === 'system' ? 'Platform' : e.counterpartyType === 'escrow' ? 'Escrow' : e.counterpartyType === 'guest' ? 'Guest' : '—'}
      </span>
      {e.sourceId && <span className="block truncate font-mono text-[10px] text-muted-foreground" title={e.sourceId}>{middleEllipsis(e.sourceId, 10)}</span>}
    </span>
  )
}

export function WalletStatementView({ range, tz }: { range: RangeState; tz: string }) {
  const [local, setLocal] = useState<Omit<EntryFilters, 'range'>>(() => {
    const { range: _r, ...rest } = defaultFilters()
    return rest
  })
  const filters: EntryFilters = useMemo(() => ({ ...local, range }), [local, range])
  const today = todayInZone(tz)
  const problems = filterProblems(filters, today)
  const [selected, setSelected] = useState<EntryDto | null>(null)
  const [exporting, setExporting] = useState(false)

  // The category list comes from the server's own registry (it rides on the overview, which is cached).
  const overview = useWalletOverview(range, tz)
  const categories = overview.data?.categories?.map((c) => ({ id: c.id, label: c.label, flow: c.flow })) ?? []

  const q = useWalletEntries(filters, tz, problems.length === 0)
  const rows = q.data?.pages.flatMap((p) => p.docs) ?? []
  const first = q.data?.pages[0]

  const reset = () => {
    const { range: _r, ...rest } = defaultFilters()
    setLocal(rest)
  }

  async function onExport() {
    setExporting(true)
    try {
      const { filename } = await downloadStatementCsv(filters, tz)
      toast.success(`Saved ${filename}`)
    } catch (err) {
      toast.error(friendlyError(err as any, 'the export'))
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="space-y-4">
      <Panel
        title="Statement"
        description={`${describeRange(range)} · ${first ? `${first.totalCapped ? `${fmtJoules(first.total, 0)}+` : fmtJoules(first.total ?? rows.length, 0)} entries` : 'loading…'}`}
        icon={ReceiptText}
        iconClass="text-indigo-500"
        right={
          <button
            type="button"
            onClick={onExport}
            disabled={exporting || problems.length > 0 || !first || (first.total ?? 1) === 0}
            className="inline-flex h-9 items-center gap-2 rounded-md border bg-card px-3 text-sm font-medium hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
            title="Download these entries as a CSV. Uses the same filters; up to 50,000 rows; logged."
          >
            {exporting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Download className="h-4 w-4" aria-hidden />}
            {exporting ? 'Preparing…' : 'Export CSV'}
          </button>
        }
      >
        <EntryFilterPanel filters={filters} onChange={(f) => { const { range: _r, ...rest } = f; setLocal(rest) }} onReset={reset} categories={categories} today={today} />
      </Panel>

      {q.isError && rows.length === 0 ? (
        <ErrorNote error={q.error} what="the statement" onRetry={() => q.refetch()} />
      ) : (
        <Panel title="Entries" description="Newest first · select a row for full details" bodyClassName="p-0">
          {q.isPending && problems.length === 0 ? (
            <div className="space-y-2 p-4">{Array.from({ length: 6 }).map((_, i) => <Shimmer key={i} className="h-12" />)}</div>
          ) : rows.length === 0 ? (
            <EmptyState text={problems.length ? 'Fix the highlighted filters to see entries' : 'No entries match these filters'} className="h-[200px]" />
          ) : (
            <>
              {/* Wide screens: a table. min-w-0 + truncation keep long ids from ever forcing a horizontal scrollbar on the page. */}
              <div className="hidden md:block">
                <table className="w-full table-fixed text-sm">
                  <caption className="sr-only">Ledger entries, newest first. Amounts are from the wallet&apos;s side: positive is money into the wallet.</caption>
                  <thead className="bg-muted/40 text-[10px] uppercase tracking-wide text-muted-foreground">
                    <tr>
                      <th scope="col" className="w-[19%] px-4 py-2 text-left font-medium">When</th>
                      <th scope="col" className="w-[26%] px-4 py-2 text-left font-medium">What</th>
                      <th scope="col" className="w-[25%] px-4 py-2 text-left font-medium">Who / source</th>
                      <th scope="col" className="w-[15%] px-4 py-2 text-right font-medium" title="Positive = into the wallet">Wallet amount</th>
                      <th scope="col" className="hidden w-[15%] px-4 py-2 text-right font-medium xl:table-cell">Balance after</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {rows.map((e) => (
                      <tr key={e.id} className="cursor-pointer transition-colors hover:bg-muted/40 focus-within:bg-muted/40" onClick={() => setSelected(e)}>
                        <td className="px-4 py-2.5 align-top text-xs text-muted-foreground">
                          <button type="button" onClick={(ev) => { ev.stopPropagation(); setSelected(e) }} className="text-left focus-visible:outline-none focus-visible:underline">
                            {fmtDateTime(e.postedAt, tz)}
                          </button>
                        </td>
                        <td className="px-4 py-2.5 align-top">
                          <span className="block truncate font-medium" title={e.categoryLabel}>{e.categoryLabel}</span>
                          <StatusPill tone={flowTone(e.flow)} className="mt-1">{e.flow}</StatusPill>
                        </td>
                        <td className="px-4 py-2.5 align-top"><WhoCell e={e} /></td>
                        <td className="px-4 py-2.5 text-right align-top"><Amount value={walletAmount(e)} signed /></td>
                        <td className="hidden px-4 py-2.5 text-right align-top text-xs tabular-nums text-muted-foreground xl:table-cell">{fmtJoules(e.runningBalance)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Narrow screens: one card per entry — no sideways scrolling, nothing cut off. */}
              <ul className="divide-y md:hidden">
                {rows.map((e) => (
                  <li key={e.id}>
                    <button type="button" onClick={() => setSelected(e)} className="block w-full min-w-0 px-4 py-3 text-left transition-colors hover:bg-muted/40">
                      <span className="flex items-start justify-between gap-3">
                        <span className="min-w-0 break-words text-sm font-medium">{e.categoryLabel}</span>
                        <Amount value={walletAmount(e)} signed className="shrink-0 text-sm" />
                      </span>
                      <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                        <span>{fmtDateTime(e.postedAt, tz)}</span>
                        <StatusPill tone={flowTone(e.flow)}>{e.flow}</StatusPill>
                      </span>
                      <span className="mt-1 block min-w-0 text-xs"><WhoCell e={e} /></span>
                    </button>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3" aria-live="polite">
                <span className="text-xs text-muted-foreground">
                  Showing {fmtJoules(rows.length, 0)}
                  {first?.total !== undefined && ` of ${first.totalCapped ? `${fmtJoules(first.total, 0)}+` : fmtJoules(first.total, 0)}`}
                </span>
                {q.hasNextPage ? (
                  <button type="button" onClick={() => q.fetchNextPage()} disabled={q.isFetchingNextPage} className="inline-flex h-9 items-center gap-2 rounded-md border bg-card px-4 text-sm font-medium hover:bg-muted disabled:opacity-60">
                    {q.isFetchingNextPage && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />} Load more
                  </button>
                ) : (
                  <span className="text-xs text-muted-foreground">End of results</span>
                )}
              </div>
              {q.isError && <ErrorNote className="m-4" error={q.error} what="more entries" onRetry={() => q.fetchNextPage()} />}
            </>
          )}
        </Panel>
      )}

      <EntryDetail entry={selected} tz={tz} onClose={() => setSelected(null)} />
    </div>
  )
}
