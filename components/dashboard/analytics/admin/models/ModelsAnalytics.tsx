'use client'
import { useMemo, useState } from 'react'
import { Activity, Cpu, Search, Users, X, Zap, Percent } from 'lucide-react'
import { useUrlParams, useWindowParams, windowText, useAnalyticsFilter } from '@/app/hooks/use-analytics'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { ariaSort, fmtJoules, fmtJoulesOrDash, humanize, nextSort, PAGE_SIZE, parsePage } from '../adminTable'
import type { AdminModelRow, ModelSortKey } from '../adminTypes'
import { DataNotes, ErrorState, JouleAmount, Pager, ServerCsvButton, SortTh } from '../tableParts'
import { Coin, EmptyState, fmtFull, KpiCard, KpiSkeleton } from '../ui'
import { useDebouncedInput } from '../useDebouncedInput'
import { ModelRunsSheet } from './ModelRunsSheet'
import { apiErrorMessage, useAdminModels } from './useAdminModels'

const SORT_KEYS: readonly ModelSortKey[] = ['runs', 'charged', 'compute', 'commission', 'users', 'lastRun', 'name']
const DEFAULT_SORT = '-runs'
/** Fields newer backends add (not yet in adminTypes): a row that exists only because of provider calls. */
type ProviderOnly = { providerOnly?: boolean }
const MODEL_TYPES = ['image', 'video', 'audio', 'text', 'vision'] as const

/** URL keys owned by this view (everything else in the query string belongs to the page). */
const K = { q: 'mq', type: 'mtype', provider: 'mprovider', zero: 'mzero', sort: 'msort', page: 'mpage' } as const

const validSort = (s: string | null): string => {
  if (!s) return DEFAULT_SORT
  const key = s.startsWith('-') ? s.slice(1) : s
  return (SORT_KEYS as readonly string[]).includes(key) ? s : DEFAULT_SORT
}

const lastRunLabel = (iso: string | null | undefined, tz: string): string => {
  if (!iso) return '—'
  const d = new Date(iso)
  if (isNaN(d.getTime())) return '—'
  try {
    return new Intl.DateTimeFormat('en-GB', { timeZone: tz, day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d)
  } catch {
    return d.toISOString().slice(0, 16).replace('T', ' ')
  }
}

export function ModelsAnalytics() {
  const win = useWindowParams()
  const filter = useAnalyticsFilter()
  const { params, setParams } = useUrlParams()

  const search = params?.get(K.q) ?? ''
  const type = params?.get(K.type) ?? 'all'
  const provider = params?.get(K.provider) ?? 'all'
  const includeZero = params?.get(K.zero) !== '0'
  const sort = validSort(params?.get(K.sort) ?? null)
  const page = parsePage(params?.get(K.page))

  const searchBox = useDebouncedInput(search, (v) => setParams({ [K.q]: v || null, [K.page]: null }))
  const [selected, setSelected] = useState<{ id: string; name: string } | null>(null)

  // Any filter change goes back to page 1.
  const setFilter = (changes: Record<string, string | null>) => setParams({ ...changes, [K.page]: null })

  const queryParams = useMemo(
    () => ({
      ...win,
      search: search || undefined,
      type: type !== 'all' ? type : undefined,
      provider: provider !== 'all' ? provider : undefined,
      includeZero: includeZero ? '1' : '0',
      sort,
    }),
    [win, search, type, provider, includeZero, sort],
  )
  const { data, error, isPending, isFetching, isPlaceholderData, refetch } = useAdminModels({ ...queryParams, page, limit: PAGE_SIZE })

  const summary = data?.summary
  const docs = data?.docs ?? []
  const providers = data?.filters?.providers ?? []
  const types = data?.filters?.types?.length ? data.filters.types : [...MODEL_TYPES]
  const anyFilter = !!search || type !== 'all' || provider !== 'all' || !includeZero
  // Mirrors the backend's `narrowed`: with a search / type / provider filter the Users figure is a per-model SUM, not distinct.
  const narrowed = !!search || type !== 'all' || provider !== 'all'
  const dimmed = isPlaceholderData && isFetching

  const onSort = (key: ModelSortKey) => setFilter({ [K.sort]: nextSort(sort, key) === DEFAULT_SORT ? null : nextSort(sort, key) })
  const clearFilters = () => {
    searchBox.clear()
    setParams({ [K.q]: null, [K.type]: null, [K.provider]: null, [K.zero]: null, [K.page]: null })
  }

  return (
    <div className="space-y-4">
      {/* KPI strip */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        {isPending ? (
          <KpiSkeleton count={5} />
        ) : (
          <>
            <KpiCard title="Runs" value={fmtFull(summary?.runs, 0)} sub={`${fmtFull(summary?.modelsWithRuns, 0)} of ${fmtFull(summary?.totalModels, 0)} models used`} hint="Every generation on these models: direct runs AND runs made through AI apps, staff included. The Overview's 'model runs' counts direct generations only and leaves staff out, so it reads lower." icon={Activity} accent="text-indigo-500" tint="bg-indigo-500/10" />
            <KpiCard
              title="Users"
              value={fmtFull(summary?.uniqueUsers, 0)}
              sub={narrowed ? 'Summed per model (a user of two models counts twice)' : 'Distinct users who ran a model'}
              hint={narrowed ? 'With a search, type or provider filter this is the sum of each listed model\'s users, so one person who ran two of them counts twice. Clear the filters for the distinct count.' : undefined}
              icon={Users}
              accent="text-sky-500"
              tint="bg-sky-500/10"
            />
            <KpiCard title="Charged" value={<>{fmtJoules(summary?.chargedJoules)} <Coin className="h-4 w-4" /></>} sub="Deducted from users" hint="What users paid for these runs (user transactions)" icon={Zap} accent="text-amber-500" tint="bg-amber-500/10" />
            <KpiCard title="Compute" value={<>{fmtJoulesOrDash(summary?.computeJoules)} <Coin className="h-4 w-4" /></>} sub={summary?.splitRuns !== undefined && summary.runs > summary.splitRuns ? `split known for ${fmtFull(summary.splitRuns, 0)} of ${fmtFull(summary.runs, 0)} runs` : 'Model cost share'} icon={Cpu} accent="text-purple-500" tint="bg-purple-500/10" />
            <KpiCard title="Commission" value={<>{fmtJoulesOrDash(summary?.commissionJoules)} <Coin className="h-4 w-4" /></>} sub="Platform share" icon={Percent} accent="text-emerald-500" tint="bg-emerald-500/10" />
          </>
        )}
      </div>

      <div className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
        <DataNotes notes={data?.dataNotes} />
        {!!summary?.unattributedRuns && (
          <span className="min-w-0 truncate" title={(summary.unattributedReasons ?? []).map((r) => `${r.reason}: ${r.runs}`).join('; ')}>
            + {fmtFull(summary.unattributedRuns, 0)} billed runs ({fmtJoules(summary.unattributedJoules)} J) not attributable to a model
          </span>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
        <div className="relative w-full lg:max-w-xs">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" aria-hidden />
          <Input
            type="search"
            aria-label="Search models by name"
            placeholder="Search models…"
            value={searchBox.text}
            onChange={(e) => searchBox.setText(e.target.value)}
            maxLength={100}
            className="h-9 pl-9 text-sm"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select value={type} onValueChange={(v) => setFilter({ [K.type]: v === 'all' ? null : v })}>
            <SelectTrigger className="h-9 w-[130px] text-sm" aria-label="Model type">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All types</SelectItem>
              {types.map((t) => (
                <SelectItem key={t} value={t}>
                  {humanize(t)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={provider} onValueChange={(v) => setFilter({ [K.provider]: v === 'all' ? null : v })}>
            <SelectTrigger className="h-9 w-[150px] max-w-full text-sm" aria-label="Provider" title={provider === 'all' ? undefined : provider}>
              <SelectValue placeholder="Provider" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All providers</SelectItem>
              {providers.map((p) => (
                <SelectItem key={p} value={p}>
                  {p}
                </SelectItem>
              ))}
              {/* Keep a URL-selected provider selectable even before the list arrives. */}
              {provider !== 'all' && !providers.includes(provider) && <SelectItem value={provider}>{provider}</SelectItem>}
            </SelectContent>
          </Select>
          <label className="flex h-9 cursor-pointer select-none items-center gap-2 rounded-md border bg-card px-3 text-sm">
            <Checkbox checked={includeZero} onCheckedChange={(v) => setFilter({ [K.zero]: v === true ? null : '0' })} aria-label="Include models with no runs" />
            Include unused models
          </label>
          {anyFilter && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex h-9 items-center gap-1 rounded-md px-2 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="h-3.5 w-3.5" /> Clear
            </button>
          )}
        </div>
        <div className="lg:ml-auto">
          <ServerCsvButton
            dataset="models-performance"
            params={{ ...queryParams }}
            fallbackName={`top_models_${filter.range === 'custom' && filter.from && filter.to ? `${filter.from}_to_${filter.to}` : filter.range}.csv`}
            disabled={isPending || !!error}
          />
        </div>
      </div>

      {/* Table */}
      <section className="overflow-hidden rounded-xl border bg-card shadow-sm" aria-label="Models">
        {error && !data ? (
          <ErrorState message={apiErrorMessage(error)} onRetry={() => refetch()} />
        ) : (
          <>
            <div data-scroll-x className={cn('overflow-x-auto transition-opacity', dimmed && 'opacity-60')} aria-busy={isFetching}>
              <table className="w-full min-w-[920px] text-sm">
                <caption className="sr-only">
                  AI models with runs and charges for {windowText(filter, data?.window)}
                </caption>
                <thead className="border-b bg-muted/40">
                  <tr>
                    <SortTh label="Model" sort={ariaSort(sort, 'name')} onSort={() => onSort('name')} />
                    <SortTh label="Runs" align="right" sort={ariaSort(sort, 'runs')} onSort={() => onSort('runs')} />
                    <SortTh label="Users" align="right" sort={ariaSort(sort, 'users')} onSort={() => onSort('users')} />
                    <SortTh label="Charged" align="right" sort={ariaSort(sort, 'charged')} onSort={() => onSort('charged')} title="Deducted from users (compute + commission)" />
                    <SortTh label="Compute" align="right" sort={ariaSort(sort, 'compute')} onSort={() => onSort('compute')} />
                    <SortTh label="Commission" align="right" sort={ariaSort(sort, 'commission')} onSort={() => onSort('commission')} />
                    <SortTh label="Last run" align="right" sort={ariaSort(sort, 'lastRun')} onSort={() => onSort('lastRun')} />
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {isPending ? (
                    Array.from({ length: 10 }).map((_, i) => (
                      <tr key={i} className="h-[61px]">
                        <td className="px-3 py-2">
                          <div className="flex items-center gap-3">
                            <Skeleton className="h-9 w-9 rounded-md" />
                            <div className="space-y-1.5">
                              <Skeleton className="h-3.5 w-36" />
                              <Skeleton className="h-3 w-20" />
                            </div>
                          </div>
                        </td>
                        {Array.from({ length: 6 }).map((__, j) => (
                          <td key={j} className="px-3 py-2">
                            <Skeleton className="ml-auto h-3.5 w-14" />
                          </td>
                        ))}
                      </tr>
                    ))
                  ) : docs.length === 0 ? (
                    <tr>
                      <td colSpan={7}>
                        <EmptyState text={anyFilter ? 'No models match these filters.' : 'No models found.'} />
                      </td>
                    </tr>
                  ) : (
                    docs.map((m) => <ModelRow key={m.id} m={m} tz={filter.tz} onOpen={() => setSelected({ id: m.id, name: m.name })} />)
                  )}
                </tbody>
              </table>
            </div>
            {error && data && <p role="alert" className="border-t px-4 py-2 text-xs text-red-600 dark:text-red-400">Refresh failed: {apiErrorMessage(error)} Showing the last loaded data.</p>}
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

      <ModelRunsSheet model={selected} onClose={() => setSelected(null)} />
    </div>
  )
}

function ModelRow({ m, tz, onOpen }: { m: AdminModelRow & ProviderOnly; tz: string; onOpen: () => void }) {
  const unused = m.runs === 0
  return (
    <tr
      onClick={onOpen}
      className={cn('h-[61px] cursor-pointer transition-colors hover:bg-muted/50', unused && 'text-muted-foreground')}
    >
      <td className="max-w-[280px] px-3 py-2">
        <div className="flex items-center gap-3">
          {m.thumbnail ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={m.thumbnail} alt="" loading="lazy" className="h-9 w-9 shrink-0 rounded-md object-cover" />
          ) : (
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground" aria-hidden>
              <Cpu className="h-4 w-4" />
            </span>
          )}
          <div className="min-w-0">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onOpen()
              }}
              className="block max-w-full truncate rounded-sm text-left font-medium text-foreground hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              title={`${m.name}: view runs`}
            >
              {m.name}
            </button>
            <p className="truncate text-[11px] text-muted-foreground">
              {[humanize(m.type), m.provider].filter(Boolean).join(' · ') || '—'}
              {m.providerOnly ? (
                <span title="Provider calls in this period but no billed runs, and not an approved model (not approved yet, rejected or deleted). Its calls, failures and cost are in the totals.">
                  {' · '}provider calls only
                </span>
              ) : null}
            </p>
          </div>
        </div>
      </td>
      <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums">
        <span className={cn('font-medium', !unused && 'text-foreground')}>{fmtFull(m.runs, 0)}</span>
        {m.providerOnly && m.providerCalls ? <p className="text-[11px] font-normal text-muted-foreground">{fmtFull(m.providerCalls, 0)} provider calls</p> : null}
        {(m.failedRuns || m.freeRuns) ? (
          <p className="text-[11px] font-normal text-muted-foreground">
            {m.failedRuns ? `${fmtFull(m.failedRuns, 0)} failed` : ''}
            {m.failedRuns && m.freeRuns ? ' · ' : ''}
            {m.freeRuns ? `${fmtFull(m.freeRuns, 0)} free` : ''}
          </p>
        ) : null}
      </td>
      <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums">{fmtFull(m.uniqueUsers, 0)}</td>
      <td className="whitespace-nowrap px-3 py-2 text-right">
        <JouleAmount value={m.chargedJoules} bold={!unused} className="text-foreground" />
        {m.runs > 0 && <p className="text-[11px] tabular-nums text-muted-foreground">{fmtJoules(m.avgChargedPerRun)} / run</p>}
      </td>
      <td className="whitespace-nowrap px-3 py-2 text-right">
        {m.computeJoules === null ? <span className="text-muted-foreground" title="Compute / commission split not recorded for these runs">—</span> : <JouleAmount value={m.computeJoules} />}
      </td>
      <td className="whitespace-nowrap px-3 py-2 text-right">
        {m.commissionJoules === null ? <span className="text-muted-foreground" title="Compute / commission split not recorded for these runs">—</span> : <JouleAmount value={m.commissionJoules} />}
      </td>
      <td className="whitespace-nowrap px-3 py-2 text-right text-xs tabular-nums text-muted-foreground" suppressHydrationWarning>
        {lastRunLabel(m.lastRunAt, tz)}
      </td>
    </tr>
  )
}
