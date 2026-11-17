'use client'
import { useMemo } from 'react'
import Link from 'next/link'
import { BarChart3, Search, User as UserIcon, X } from 'lucide-react'
import { useAnalyticsFilter, useUrlParams, useWindowParams, windowText } from '@/app/hooks/use-analytics'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { ariaSort, nextSort, PAGE_SIZE, parsePage } from '../adminTable'
import { DataNotes, ErrorState, Pager, ServerCsvButton, SortTh } from '../tableParts'
import { Coin, EmptyState, KpiCard, KpiSkeleton } from '../ui'
import { useDebouncedInput } from '../useDebouncedInput'
import { apiErrorMessage } from '../models/useAdminModels'
import { formatCell, formatKpi, humanizeCategory, ITEM_SCOPES, moneyCurrency, parseScope, RANK_CONFIG, rankingParams, validRankSort, type RankCategory, type RankColumn } from './rankingConfig'
import { useAdminRankings } from './useAdminRankings'

/** URL keys owned by this view. */
const K = { q: 'rq', sort: 'rsort', page: 'rpage', scope: 'rscope' } as const

const KPI_STYLES = [
  { accent: 'text-indigo-500', tint: 'bg-indigo-500/10' },
  { accent: 'text-sky-500', tint: 'bg-sky-500/10' },
  { accent: 'text-amber-500', tint: 'bg-amber-500/10' },
  { accent: 'text-emerald-500', tint: 'bg-emerald-500/10' },
  { accent: 'text-rose-500', tint: 'bg-rose-500/10' },
  { accent: 'text-purple-500', tint: 'bg-purple-500/10' },
]

/**
 * One server-driven table for every ranking / per-item admin page. All behaviour (columns, KPIs, sort keys, links) comes from
 * RANK_CONFIG[category]; search, sort, numbered pagination, the date window, the KPI strip and the CSV export are all
 * answered by the server for the whole set, never just the loaded page.
 */
export function RankingTable({ category }: { category: RankCategory }) {
  const cfg = RANK_CONFIG[category]
  const win = useWindowParams()
  const filter = useAnalyticsFilter()
  const { params, setParams } = useUrlParams()

  const search = params?.get(K.q) ?? ''
  const scope = cfg.scoped ? parseScope(params?.get(K.scope)) : 'active'
  // "Created in period" defaults to newest first (an explicit column sort still wins).
  const rawSort = params?.get(K.sort) ?? (scope === 'new' ? '-created' : null)
  const sort = validRankSort(category, rawSort)
  const page = parsePage(params?.get(K.page))
  const searchBox = useDebouncedInput(search, (v) => setParams({ [K.q]: v || null, [K.page]: null }))

  const queryParams = useMemo(() => rankingParams(category, { search, sort, scope, window: win as Record<string, string | undefined> }), [category, search, sort, scope, win])
  const { data, error, isPending, isFetching, isPlaceholderData, refetch } = useAdminRankings({ ...queryParams, page, limit: PAGE_SIZE })

  const docs = data?.docs ?? []
  const dimmed = isPlaceholderData && isFetching
  const onSort = (col: RankColumn) => {
    if (!col.sort) return
    const next = nextSort(sort, col.sort)
    setParams({ [K.sort]: next === cfg.defaultSort ? null : next, [K.page]: null })
  }
  const colCount = cfg.columns.length

  return (
    <div className="space-y-4">
      {/* KPI strip (totals over the whole filtered set) */}
      <div className={cn('grid grid-cols-2 gap-3 md:grid-cols-3', cfg.kpis.length > 4 ? 'xl:grid-cols-6' : 'xl:grid-cols-4')}>
        {isPending ? (
          <KpiSkeleton count={cfg.kpis.length} />
        ) : (
          cfg.kpis.map((k, i) => {
            const v = data?.summary?.[k.key]
            const style = KPI_STYLES[i % KPI_STYLES.length]
            return (
              <KpiCard
                key={k.key}
                title={k.label}
                value={
                  v === null || v === undefined ? (
                    '—'
                  ) : (
                    <>
                      {formatKpi(k.kind, v, moneyCurrency(data, k.key))} {k.kind === 'joules' && <Coin className="h-4 w-4" />}
                    </>
                  )
                }
                sub={k.sub}
                icon={BarChart3}
                accent={style.accent}
                tint={style.tint}
              />
            )
          })
        )}
      </div>

      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <DataNotes notes={data?.dataNotes} />
        <span>How these numbers are counted</span>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" aria-hidden />
          <Input
            type="search"
            aria-label={cfg.searchLabel}
            placeholder={`${cfg.searchLabel}…`}
            value={searchBox.text}
            onChange={(e) => searchBox.setText(e.target.value)}
            maxLength={80}
            className="h-9 pl-9 text-sm"
          />
        </div>
        {search && (
          <button
            type="button"
            onClick={() => {
              searchBox.clear()
              setParams({ [K.q]: null, [K.page]: null })
            }}
            className="inline-flex h-9 items-center gap-1 rounded-md px-2 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="h-3.5 w-3.5" /> Clear
          </button>
        )}
        {cfg.scoped && (
          <div role="group" aria-label="Which items to show" className="inline-flex h-9 items-center rounded-md border bg-card p-0.5 text-sm">
            {ITEM_SCOPES.map((s) => (
              <button
                key={s.value}
                type="button"
                title={s.title}
                aria-pressed={scope === s.value}
                onClick={() => setParams({ [K.scope]: s.value === 'active' ? null : s.value, [K.sort]: null, [K.page]: null })}
                className={cn(
                  'h-full rounded px-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  scope === s.value ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {s.label}
              </button>
            ))}
          </div>
        )}
        <div className="sm:ml-auto">
          <ServerCsvButton
            dataset="rankings"
            params={{ ...queryParams }}
            fallbackName={`${category}_${filter.range === 'custom' && filter.from && filter.to ? `${filter.from}_to_${filter.to}` : filter.range}.csv`}
            disabled={isPending || !!error}
          />
        </div>
      </div>

      {/* Table */}
      <section className="overflow-hidden rounded-xl border bg-card shadow-sm" aria-label={cfg.label}>
        {error && !data ? (
          <ErrorState message={apiErrorMessage(error)} onRetry={() => refetch()} />
        ) : (
          <>
            <div data-scroll-x className={cn('overflow-x-auto transition-opacity', dimmed && 'opacity-60')} aria-busy={isFetching}>
              <table className="w-full min-w-[760px] text-sm">
                <caption className="sr-only">
                  {cfg.label} for {windowText(filter, data?.window)}
                </caption>
                <thead className="border-b bg-muted/40">
                  <tr>
                    {cfg.columns.map((c) => (
                      <SortTh
                        key={c.field}
                        label={c.label}
                        align={c.align === 'right' ? 'right' : 'left'}
                        title={c.title}
                        sort={c.sort ? ariaSort(sort, c.sort) : undefined}
                        onSort={c.sort ? () => onSort(c) : undefined}
                      />
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {isPending ? (
                    Array.from({ length: 10 }).map((_, i) => (
                      <tr key={i} className="h-[57px]">
                        {cfg.columns.map((c, j) => (
                          <td key={c.field} className="px-3 py-2">
                            {j === 0 ? (
                              <div className="flex items-center gap-3">
                                <Skeleton className="h-8 w-8 rounded-full" />
                                <Skeleton className="h-3.5 w-36" />
                              </div>
                            ) : (
                              <Skeleton className="ml-auto h-3.5 w-14" />
                            )}
                          </td>
                        ))}
                      </tr>
                    ))
                  ) : docs.length === 0 ? (
                    <tr>
                      <td colSpan={colCount}>
                        <EmptyState text={search ? 'Nothing matches this search.' : cfg.emptyText} />
                      </td>
                    </tr>
                  ) : (
                    docs.map((row) => (
                      <tr key={row.id} className="h-[57px] transition-colors hover:bg-muted/50">
                        {cfg.columns.map((c) => (
                          <Cell key={c.field} col={c} row={row} href={cfg.link(row)} category={category} tz={filter.tz} />
                        ))}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            {error && data && (
              <p role="alert" className="border-t px-4 py-2 text-xs text-red-600 dark:text-red-400">
                Refresh failed: {apiErrorMessage(error)} Showing the last loaded data.
              </p>
            )}
            {!isPending && (
              <Pager
                page={data?.page ?? page}
                totalPages={data?.totalPages ?? 1}
                totalDocs={data?.totalDocs ?? 0}
                limit={data?.limit ?? PAGE_SIZE}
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

function Cell({ col, row, href, category, tz }: { col: RankColumn; row: Record<string, any>; href: string | null; category: RankCategory; tz: string }) {
  if (col.kind === 'name') {
    const isUser = !!row.email || row.user_name !== undefined
    const label = row.name || 'Unnamed'
    const img = row.avatar || row.thumbnail
    return (
      <td className="max-w-[300px] px-3 py-2">
        <div className="flex items-center gap-3">
          {img ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={img} alt="" loading="lazy" className={cn('h-8 w-8 shrink-0 object-cover', isUser ? 'rounded-full' : 'rounded-md')} />
          ) : (
            <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center bg-muted text-muted-foreground', isUser ? 'rounded-full' : 'rounded-md')} aria-hidden>
              {isUser ? <UserIcon className="h-4 w-4" /> : <span className="text-[10px] font-semibold">{label.slice(0, 2).toUpperCase()}</span>}
            </span>
          )}
          <div className="min-w-0">
            {href ? (
              <Link href={href} className="block truncate rounded-sm font-medium text-foreground hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" title={label}>
                {label}
              </Link>
            ) : (
              <span className="block truncate font-medium text-foreground" title={label}>
                {label}
              </span>
            )}
            {row.email && (
              <p className="truncate text-[11px] text-muted-foreground" title={row.email}>
                {row.email}
              </p>
            )}
          </div>
        </div>
      </td>
    )
  }
  const raw = row[col.field]
  const text = col.field === 'topCategory' ? humanizeCategory(raw) : formatCell(col.kind, raw, tz, moneyCurrency(row, col.field))
  return (
    <td
      title={col.kind === 'text' && text !== '—' ? text : undefined}
      className={cn('whitespace-nowrap px-3 py-2 tabular-nums', col.kind === 'text' && 'max-w-[280px] truncate', col.align === 'right' && 'text-right', (col.kind === 'date' || text === '—') && 'text-xs text-muted-foreground')}
      suppressHydrationWarning={col.kind === 'date'}
      data-category={category}
    >
      {col.kind === 'joules' && text !== '—' ? (
        <span className="inline-flex items-center justify-end gap-1">
          {text}
          <Coin className="h-3 w-3" />
        </span>
      ) : (
        text
      )}
    </td>
  )
}
