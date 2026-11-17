'use client'

import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { ChevronDown, Download, Loader2, SlidersHorizontal, X } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { activeFilterCount, defaultFilters, describeRangeLong, filterProblems, todayInZone, type EntryFilters, type RangeState } from '@/lib/wallet/filters'
import { describeEntry } from '@/lib/wallet/describe'
import { flowLabel, fmtDateTime, fmtJoules, friendlyError, fundedByLabel, middleEllipsis } from '@/lib/wallet/format'
import { Coin, EmptyState } from '../admin/ui'
import { downloadStatementCsv, useWalletEntries, useWalletOverview } from './api'
import { EntryDetail } from './EntryDetail'
import { EntryFilterPanel, EntrySearchBox, SearchNote } from './EntryFilterPanel'
import type { EntryDto } from './types'
import { Amount, BusyRegion, ErrorNote, InfoTip, Shimmer, StatusPill } from './ui'

const flowTone = (flow: string) => (flow === 'issuance' ? 'info' : flow === 'commission' ? 'ok' : flow === 'redemption' ? 'bad' : flow === 'mint' ? 'warn' : 'muted')

type Local = Omit<EntryFilters, 'range'>
const blankLocal = (): Local => {
  const { range: _r, ...rest } = defaultFilters()
  return rest
}

/** One transaction in words ("aliveankur removed 78,966 Joules from shrajik patil"), then its type and reference underneath. */
function StoryCell({ e }: { e: EntryDto }) {
  const story = describeEntry(e)
  return (
    <span className="block min-w-0">
      <span className="block break-words text-sm font-medium leading-snug">{story.headline}</span>
      <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
        <StatusPill tone={flowTone(e.flow)}>{flowLabel(e.flow)}</StatusPill>
        {e.sourceId && (
          <span className="truncate font-mono text-xs text-muted-foreground" title={e.sourceId}>
            {middleEllipsis(e.sourceId, 10)}
          </span>
        )}
      </span>
      {e.reason && <span className="mt-1 block break-words text-xs text-muted-foreground">Reason: {e.reason}</span>}
    </span>
  )
}

/** The wallet's amount, with what it meant for the user's own balance underneath (the sign flips between the two sides). */
function AmountCell({ e }: { e: EntryDto }) {
  const story = describeEntry(e)
  return (
    <span className="flex flex-col items-end gap-0.5">
      <Amount value={story.walletEffect} signed />
      {story.userEffect !== null && (
        <span className="text-xs text-muted-foreground">
          User {story.userEffect > 0 ? '+' : '−'}
          {fmtJoules(Math.abs(story.userEffect), 2)}
        </span>
      )}
    </span>
  )
}

/** Typing in the search or amount boxes must not fire a request per keystroke: use the value once typing pauses. */
function useSettled<T>(value: T, ms = 400): T {
  const [v, setV] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms)
    return () => clearTimeout(t)
  }, [value, ms])
  return v
}

const btnCls = 'inline-flex h-11 sm:h-9 items-center justify-center gap-2 rounded-md border bg-[hsl(var(--card))] px-3 text-sm font-medium hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50'

function Chip({ label, onRemove, what }: { label: ReactNode; onRemove: () => void; what: string }) {
  return (
    <span className="inline-flex max-w-full items-center gap-1 rounded-full border bg-muted/40 py-0.5 pl-2.5 pr-1 text-xs">
      <span className="min-w-0 truncate">{label}</span>
      <button type="button" onClick={onRemove} aria-label={`Remove filter: ${what}`} className="rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground">
        <X className="h-3 w-3" aria-hidden />
      </button>
    </span>
  )
}

export function WalletStatementView({ range, tz }: { range: RangeState; tz: string }) {
  const [local, setLocal] = useState<Local>(blankLocal)
  const [panelOpen, setPanelOpen] = useState(false)
  // What is on screen (immediate) vs what is sent (settled after typing pauses). The range is not debounced: it is a deliberate click.
  const settledLocal = useSettled(local)
  const filters: EntryFilters = useMemo(() => ({ ...local, range }), [local, range])
  const settled: EntryFilters = useMemo(() => ({ ...settledLocal, range }), [settledLocal, range])
  const typing = local !== settledLocal

  const today = todayInZone(tz)
  const problems = filterProblems(filters, today)
  const settledProblems = filterProblems(settled, today)
  const valid = problems.length === 0
  const [selected, setSelected] = useState<EntryDto | null>(null)
  const [exporting, setExporting] = useState(false)

  // The category list comes from the server's own registry (it rides on the overview, which is cached).
  const overview = useWalletOverview(range, tz)
  const categories = overview.data?.categories?.map((c) => ({ id: c.id, label: c.label, flow: c.flow })) ?? []

  const q = useWalletEntries(settled, tz, valid && settledProblems.length === 0)
  const rows = q.data?.pages.flatMap((p) => p.docs) ?? []
  const first = q.data?.pages[0]
  const stale = q.isPlaceholderData // rows belong to the previous filters
  // Busy = the rows on screen are not yet for these filters (first load, typing, or previous rows kept while the new ones load). Background refreshes stay quiet.
  const busy = valid && (typing || stale || (q.isPending && q.isFetching))

  const set = (patch: Partial<Local>) => setLocal((l) => ({ ...l, ...patch }))
  const reset = () => setLocal(blankLocal())

  async function onExport() {
    setExporting(true)
    try {
      const { filename } = await downloadStatementCsv(filters, tz) // the export always uses exactly what is on screen
      toast.success(`Saved ${filename}`)
    } catch (err) {
      toast.error(friendlyError(err as any, 'the export'))
    } finally {
      setExporting(false)
    }
  }

  const catLabel = (id: string) => categories.find((c) => c.id === id)?.label ?? id
  const chips: { key: string; label: ReactNode; what: string; remove: () => void }[] = []
  if (local.flow) chips.push({ key: 'flow', label: `Type: ${flowLabel(local.flow)}`, what: 'type', remove: () => set({ flow: '' }) })
  if (local.fundedBy) chips.push({ key: 'fundedBy', label: `Paid for by: ${fundedByLabel(local.fundedBy)}`, what: 'paid for by', remove: () => set({ fundedBy: '' }) })
  if (local.direction) chips.push({ key: 'direction', label: local.direction === 'credit' ? 'Into the platform wallet' : 'Out of the platform wallet', what: 'direction', remove: () => set({ direction: '' }) })
  if (local.minAmount.trim()) chips.push({ key: 'min', label: <span className="inline-flex items-center gap-1">Min {local.minAmount.trim()} <Coin className="h-3.5 w-3.5" /></span>, what: 'smallest amount', remove: () => set({ minAmount: '' }) })
  if (local.maxAmount.trim()) chips.push({ key: 'max', label: <span className="inline-flex items-center gap-1">Max {local.maxAmount.trim()} <Coin className="h-3.5 w-3.5" /></span>, what: 'largest amount', remove: () => set({ maxAmount: '' }) })
  for (const id of local.category) chips.push({ key: `cat-${id}`, label: catLabel(id), what: catLabel(id), remove: () => set({ category: local.category.filter((c) => c !== id) }) })
  if (local.search.trim()) chips.push({ key: 'search', label: `Search: ${local.search.trim()}`, what: 'search', remove: () => set({ search: '' }) })
  const filterCount = activeFilterCount(filters)

  const total = first?.total
  const totalText = first ? (first.totalCapped ? `${fmtJoules(first.total ?? 0, 0)}+` : fmtJoules(first.total ?? rows.length, 0)) : ''
  const rangeText = describeRangeLong(range, tz)
  const noun = !first?.totalCapped && (first?.total ?? rows.length) === 1 ? 'transaction' : 'transactions'
  const exportDisabled = exporting || !valid || typing || stale || q.isPending || !first || total === 0

  return (
    <div className="!space-y-3 sm:!space-y-4">
      {/* Toolbar */}
      <div className="!space-y-3 rounded-xl border bg-[hsl(var(--card))] p-3 sm:p-4">
        <div className="flex flex-col gap-2 md:flex-row md:items-center">
          <EntrySearchBox value={local.search} onChange={(v) => set({ search: v })} busy={busy} />
          <div className="grid grid-cols-2 [&.grid]:!gap-2 md:flex">
            <button type="button" onClick={() => setPanelOpen((o) => !o)} aria-expanded={panelOpen} aria-controls="wallet-entry-filters" className={btnCls}>
              <SlidersHorizontal className="h-4 w-4" aria-hidden /> Filters
              {filterCount > 0 && <span className="rounded-full bg-primary px-1.5 text-xs font-semibold text-primary-foreground">{filterCount}</span>}
              <ChevronDown className={cn('h-4 w-4 transition-transform', panelOpen && 'rotate-180')} aria-hidden />
            </button>
            <button
              type="button"
              onClick={onExport}
              disabled={exportDisabled}
              className={btnCls}
              title="Downloads exactly what's filtered here, newest first (up to 50,000 rows). Exports are logged."
            >
              {exporting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Download className="h-4 w-4" aria-hidden />}
              {exporting ? 'Preparing…' : 'Export CSV'}
            </button>
          </div>
        </div>

        <SearchNote search={local.search} />

        {panelOpen && (
          <div id="wallet-entry-filters">
            <EntryFilterPanel filters={filters} onChange={(f) => { const { range: _r, ...rest } = f; setLocal(rest) }} categories={categories} />
          </div>
        )}

        {problems.length > 0 && (
          <ul role="alert" className="!space-y-1 rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-300">
            {problems.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        )}

        {chips.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {chips.map((c) => (
              <Chip key={c.key} label={c.label} what={c.what} onRemove={c.remove} />
            ))}
            <button type="button" onClick={reset} className="rounded-md px-2 py-1 text-xs text-muted-foreground hover:text-foreground">
              Clear all
            </button>
          </div>
        )}
      </div>

      {/* Results */}
      <div className="rounded-xl border bg-[hsl(var(--card))]">
        <div className="flex items-center justify-between gap-3 border-b px-3 py-3 sm:px-5" aria-live="polite">
          <p className="min-w-0 text-sm text-muted-foreground">
            {!valid ? (
              'Fix the highlighted filter to see transactions.'
            ) : busy || (q.isPending && !q.isError) ? (
              <span className="inline-flex items-center gap-2"><Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> Updating…</span>
            ) : first ? (
              <>
                <span className="font-medium text-foreground">{totalText} {noun}</span> · {rangeText}
              </>
            ) : (
              rangeText
            )}
          </p>
          <p className="hidden shrink-0 text-xs text-muted-foreground sm:block">
            Newest first · the CSV is newest first too · a &ldquo;largest&rdquo; ordering lists only the top 25
          </p>
        </div>

        {q.isError && rows.length === 0 && valid ? (
          <div className="p-3 sm:p-4">
            <ErrorNote error={q.error} what="transactions" onRetry={() => q.refetch()} />
          </div>
        ) : !valid ? (
          <EmptyState text="Fix the highlighted filter to see transactions." className="h-[200px]" />
        ) : (q.isPending && settledProblems.length === 0) || settledProblems.length > 0 ? (
          <div className="!space-y-2 p-3 sm:p-4" aria-busy="true">{Array.from({ length: 6 }).map((_, i) => <Shimmer key={i} className="h-12" />)}</div>
        ) : rows.length === 0 ? (
          <BusyRegion busy={busy}>
            <EmptyState text="No transactions match these filters." className="h-[200px]" />
          </BusyRegion>
        ) : (
          <>
            <BusyRegion busy={stale || typing}>
              {/* Wide screens: a table. table-fixed + truncation keep long ids from ever forcing a horizontal scrollbar on the page. */}
              <div className="hidden md:block">
                <table className="w-full table-fixed text-sm">
                  <caption className="sr-only">Transactions, newest first. Amounts are from the platform wallet&apos;s side: + means Joules came in, − means Joules went out.</caption>
                  <thead className="bg-muted/40 text-xs text-muted-foreground">
                    <tr>
                      <th scope="col" className="w-[17%] px-3 sm:px-4 py-2 text-left font-medium">Date &amp; time</th>
                      <th scope="col" className="w-[19%] px-3 sm:px-4 py-2 text-left font-medium">Type</th>
                      <th scope="col" className="w-[38%] px-3 sm:px-4 py-2 text-left font-medium">What happened</th>
                      <th scope="col" className="w-[26%] px-3 sm:px-4 py-2 text-right font-medium xl:w-[16%]">
                        <span className="inline-flex items-center gap-1">
                          Amount
                          <InfoTip label="Amount">The big number is from the platform wallet&apos;s side: + means Joules came in, − means Joules went out. The small line shows what it did to the user&apos;s own balance.</InfoTip>
                        </span>
                      </th>
                      <th scope="col" className="hidden w-[10%] px-3 sm:px-4 py-2 text-right font-medium xl:table-cell">Platform balance after</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {rows.map((e) => (
                      <tr key={e.id} className="cursor-pointer transition-colors hover:bg-muted/40 focus-within:bg-muted/40" onClick={() => setSelected(e)}>
                        <td className="px-3 sm:px-4 py-2.5 align-top text-xs text-muted-foreground">
                          <button type="button" onClick={(ev) => { ev.stopPropagation(); setSelected(e) }} className="text-left focus-visible:outline-none focus-visible:underline">
                            {fmtDateTime(e.postedAt, tz)}
                          </button>
                        </td>
                        <td className="px-3 sm:px-4 py-2.5 align-top">
                          <span className="block break-words font-medium" title={e.categoryLabel}>{e.categoryLabel}</span>
                        </td>
                        <td className="px-3 sm:px-4 py-2.5 align-top"><StoryCell e={e} /></td>
                        <td className="px-3 sm:px-4 py-2.5 text-right align-top"><AmountCell e={e} /></td>
                        <td className="hidden px-3 sm:px-4 py-2.5 text-right align-top text-xs tabular-nums text-muted-foreground xl:table-cell">{fmtJoules(e.runningBalance, 2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Narrow screens: one card per transaction. No sideways scrolling, nothing cut off. */}
              <ul className="divide-y md:hidden">
                {rows.map((e) => (
                  <li key={e.id}>
                    <button type="button" onClick={() => setSelected(e)} className="block w-full min-w-0 px-3 sm:px-4 py-3 text-left transition-colors hover:bg-muted/40">
                      <span className="flex items-start justify-between gap-3">
                        <span className="min-w-0 text-xs text-muted-foreground">{fmtDateTime(e.postedAt, tz)} · {e.categoryLabel}</span>
                        <span className="shrink-0 text-sm"><AmountCell e={e} /></span>
                      </span>
                      <span className="mt-1.5 block min-w-0"><StoryCell e={e} /></span>
                    </button>
                  </li>
                ))}
              </ul>
            </BusyRegion>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t px-3 sm:px-4 py-3" aria-live="polite">
              <span className="text-xs text-muted-foreground">
                Showing {fmtJoules(rows.length, 0)}
                {first?.total !== undefined && ` of ${totalText}`}
              </span>
              {q.hasNextPage ? (
                <button type="button" data-export-hide onClick={() => q.fetchNextPage()} disabled={q.isFetchingNextPage || stale || typing} className={cn(btnCls, 'px-3 sm:px-4')}>
                  {q.isFetchingNextPage && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />} Load more
                </button>
              ) : (
                <span className="text-xs text-muted-foreground">That&apos;s everything.</span>
              )}
            </div>
            {q.isError && <ErrorNote className="m-3 sm:m-4" error={q.error} what="more transactions" onRetry={() => q.fetchNextPage()} />}
          </>
        )}
      </div>

      <EntryDetail entry={selected} tz={tz} onClose={() => setSelected(null)} />
    </div>
  )
}
