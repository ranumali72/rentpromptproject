'use client'
import { useMemo, useState } from 'react'
import { X } from 'lucide-react'
import { useUrlParams, useWindowParams } from '@/app/hooks/use-analytics'
import { cn } from '@/lib/utils'
import { isTxnSort, nextTxnSort, PAGE_SIZE, parseAmount, parseCsvList, parsePage, type TxnSortValue } from '../adminTable'
import { apiErrorMessage } from '../models/useAdminModels'
import { DataNotes, ErrorState, JouleAmount, Pager, ServerCsvButton } from '../tableParts'
import { normaliseTxnFilters, pruneCategories } from '../txnFilters'
import { ActiveChip, AmountRange, CategoryMultiSelect, GroupChips, SearchBox, TypeStatusSelects } from '../transactions/TransactionFilters'
import { TransactionsList } from '../transactions/TransactionsList'
import { useAdminTransactions } from '../transactions/useAdminTransactions'
import { fmtFull, type AdminTabProps } from '../ui'
import { useDebouncedInput } from '../useDebouncedInput'

/** URL keys owned by this tab; AdminAnalyticsView clears them when another section is opened. */
export const TX_URL_KEYS = ['txg', 'txc', 'txt', 'txs', 'txmin', 'txmax', 'txq', 'txu', 'txm', 'txsort', 'txp'] as const
const K = { group: 'txg', cats: 'txc', type: 'txt', status: 'txs', min: 'txmin', max: 'txmax', q: 'txq', user: 'txu', model: 'txm', sort: 'txsort', page: 'txp' } as const
const OBJECT_ID = /^[a-f0-9]{24}$/i

export function TransactionsTab({ tz }: AdminTabProps) {
  const win = useWindowParams()
  const { params, setParams } = useUrlParams()

  const group = params?.get(K.group) ?? 'all'
  const catsKey = params?.get(K.cats) ?? ''
  const cats = useMemo(() => parseCsvList(catsKey), [catsKey])
  const type = params?.get(K.type) ?? 'all'
  const status = params?.get(K.status) ?? 'all'
  const minRaw = params?.get(K.min) ?? ''
  const maxRaw = params?.get(K.max) ?? ''
  const search = params?.get(K.q) ?? ''
  const userId = params?.get(K.user) ?? ''
  const modelId = params?.get(K.model) ?? ''
  const rawSort = params?.get(K.sort)
  const sort: TxnSortValue = isTxnSort(rawSort) ? rawSort : 'newest'
  const page = parsePage(params?.get(K.page))

  // Names for the "user / model" filter chips (the URL only carries ids).
  const [labels, setLabels] = useState<Record<string, string>>({})

  // Every filter change returns to page 1.
  const setFilter = (changes: Record<string, string | null>) => setParams({ ...changes, [K.page]: null })

  const searchBox = useDebouncedInput(search, (v) => setFilter({ [K.q]: v || null }))
  const minBox = useDebouncedInput(minRaw, (v) => setFilter({ [K.min]: v || null }))
  const maxBox = useDebouncedInput(maxRaw, (v) => setFilter({ [K.max]: v || null }))

  const min = parseAmount(minRaw)
  const max = parseAmount(maxRaw)
  const rangeInvalid = min !== undefined && max !== undefined && min > max

  const queryParams = useMemo(
    () => ({
      ...win,
      group: group !== 'all' ? group : undefined,
      category: catsKey && cats.length ? cats.join(',') : undefined,
      type: type !== 'all' ? type : undefined,
      status: status !== 'all' ? status : undefined,
      search: search || undefined,
      userId: OBJECT_ID.test(userId) ? userId : undefined,
      modelId: OBJECT_ID.test(modelId) ? modelId : undefined,
      // An inverted range would return nothing; hold it back until the admin fixes it.
      minAmount: rangeInvalid ? undefined : min,
      maxAmount: rangeInvalid ? undefined : max,
      sort: sort !== 'newest' ? sort : undefined,
    }),
    [win, group, catsKey, cats, type, status, search, userId, modelId, min, max, rangeInvalid, sort],
  )

  const { data, error, isPending, isFetching, isPlaceholderData, refetch } = useAdminTransactions({ ...queryParams, page, limit: PAGE_SIZE })
  const filters = useMemo(() => normaliseTxnFilters(data?.filters), [data?.filters])
  const rows = data?.docs ?? []
  const dimmed = isPlaceholderData && isFetching

  const activeCount = [group !== 'all', cats.length > 0, type !== 'all', status !== 'all', !!search, !!userId, !!modelId, min !== undefined, max !== undefined].filter(Boolean).length
  const clearAll = () => {
    searchBox.clear()
    minBox.clear()
    maxBox.clear()
    setParams(Object.fromEntries(TX_URL_KEYS.map((k) => [k, null])))
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="space-y-3 rounded-xl border bg-card p-3 shadow-sm sm:p-4">
        <GroupChips
          groups={filters.groups}
          value={group}
          onChange={(id) =>
            setFilter({
              [K.group]: id === 'all' ? null : id,
              [K.cats]: pruneCategories(cats, filters.categories, id).join(',') || null,
            })
          }
        />
        <div className="flex flex-wrap items-center gap-2">
          <SearchBox value={searchBox.text} onChange={searchBox.setText} label="Search by user name, exact email, transaction id or description" placeholder="User name, exact email or id…" className="w-full sm:w-72" />
          <CategoryMultiSelect options={filters.categories} group={group} selected={cats} onChange={(next) => setFilter({ [K.cats]: next.join(',') || null })} />
          <TypeStatusSelects type={type} status={status} statuses={filters.statuses} onType={(v) => setFilter({ [K.type]: v === 'all' ? null : v })} onStatus={(v) => setFilter({ [K.status]: v === 'all' ? null : v })} />
          <AmountRange min={minBox.text} max={maxBox.text} onMin={minBox.setText} onMax={maxBox.setText} invalid={rangeInvalid} />
          <div className="ml-auto flex items-center gap-2">
            {activeCount > 0 && (
              <button type="button" onClick={clearAll} className="inline-flex h-9 items-center gap-1 rounded-md px-2 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <X className="h-3.5 w-3.5" /> Clear all
              </button>
            )}
            <ServerCsvButton dataset="transactions" params={queryParams} fallbackName={`transactions_${win.range === 'custom' ? `${win.from}_to_${win.to}` : win.range}.csv`} disabled={isPending || !!error} />
          </div>
        </div>
        {rangeInvalid && (
          <p role="alert" className="text-xs text-red-600 dark:text-red-400">
            Minimum amount is above the maximum, so the range is not applied.
          </p>
        )}
        {(userId || modelId) && (
          <div className="flex flex-wrap gap-1.5">
            {userId && <ActiveChip label={`User: ${labels[userId] || userId.slice(-6)}`} onRemove={() => setFilter({ [K.user]: null })} />}
            {modelId && <ActiveChip label={`Model: ${labels[modelId] || modelId.slice(-6)}`} onRemove={() => setFilter({ [K.model]: null })} />}
          </div>
        )}
      </div>

      {/* Table */}
      <p className="px-1 text-sm text-muted-foreground" aria-live="polite">
        {isPending && !data ? 'Loading transactions…' : (
          <>
            <span className="font-semibold tabular-nums text-foreground">{fmtFull(data?.totalDocs ?? 0, 0)}</span>{' '}
            {(data?.totalDocs ?? 0) === 1 ? 'transaction' : 'transactions'}
            {activeCount ? ' match the filters' : ' in this period'}
            {/* The server's exact totals over the whole filtered set (not the page); rupee-only rows are kept out of them. */}
            {data?.summary && (
              <span className="ml-2 inline-flex flex-wrap items-center gap-x-3 gap-y-1 align-middle">
                <span className="inline-flex items-center gap-1">Credits <JouleAmount value={data.summary.credits} sign="+" tone="credit" /></span>
                <span className="inline-flex items-center gap-1">Debits <JouleAmount value={data.summary.debits} sign="−" tone="debit" /></span>
                <span className="inline-flex items-center gap-1">Net <JouleAmount value={data.summary.net} bold /></span>
              </span>
            )}
            <DataNotes notes={data?.dataNotes} className="ml-2 align-middle" />
          </>
        )}
      </p>
      <section className="overflow-hidden rounded-xl border bg-card shadow-sm" aria-label="Transactions">
        {error && !data ? (
          <ErrorState message={apiErrorMessage(error)} onRetry={() => refetch()} />
        ) : (
          <>
            <div data-scroll-x className={cn('overflow-x-auto transition-opacity', dimmed && 'opacity-60')} aria-busy={isFetching}>
              <TransactionsList
                rows={rows}
                loading={isPending}
                tz={tz}
                sort={sort}
                onSortDate={() => setFilter({ [K.sort]: nextTxnSort(sort, 'date') === 'newest' ? null : nextTxnSort(sort, 'date') })}
                onSortAmount={() => setFilter({ [K.sort]: nextTxnSort(sort, 'amount') })}
                onFilterUser={(u) => {
                  setLabels((l) => ({ ...l, [u.id]: u.label }))
                  setFilter({ [K.user]: u.id })
                }}
                onFilterModel={(m) => {
                  setLabels((l) => ({ ...l, [m.id]: m.label }))
                  setFilter({ [K.model]: m.id })
                }}
                emptyText={activeCount ? 'No transactions match these filters in this period.' : 'No transactions in this period.'}
              />
            </div>
            {error && data && <p role="alert" className="border-t px-4 py-2 text-xs text-red-600 dark:text-red-400">Refresh failed: {apiErrorMessage(error)} Showing the last loaded data.</p>}
            {!isPending && (
              <Pager
                page={data?.page ?? page}
                totalPages={data?.totalPages ?? 1}
                totalDocs={data?.totalDocs ?? 0}
                limit={data?.limit ?? PAGE_SIZE}
                capped={!!data?.totalCapped}
                busy={isFetching}
                onPage={(p) => setParams({ [K.page]: p === 1 ? null : String(p) })}
              />
            )}
          </>
        )}
      </section>
    </div>
  )
}
