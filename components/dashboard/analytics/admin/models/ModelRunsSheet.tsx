'use client'
import { useMemo, useState } from 'react'
import Link from 'next/link'
import { Search, X } from 'lucide-react'
import { dateTimeInTz, useAnalyticsFilter, useWindowParams, windowText } from '@/app/hooks/use-analytics'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { fmtCostBreakdown, humanize, PAGE_SIZE, providerCostTitle } from '../adminTable'
import type { AdminModelRun } from '../adminTypes'
import { DataNotes, ErrorState, JouleAmount, Pager, ServerCsvButton } from '../tableParts'
import { EmptyState, fmtFull } from '../ui'
import { useDebouncedInput } from '../useDebouncedInput'
import { apiErrorMessage, useAdminModelRuns } from './useAdminModels'

/**
 * The server lists ONE kind of row at a time: billed runs (the default, one row per billed transaction) or failed
 * provider calls (never charged). There is no "all statuses" union, so the menu does not offer one; the CSV export
 * follows the same choice.
 */
const STATUS_OPTIONS = [
  { value: 'all', label: 'Billed runs' },
  { value: 'failed', label: 'Failed calls (not billed)' },
] as const
const MODEL_ID_RE = /^[a-f0-9]{24}$/i

export function ModelRunsSheet({ model, onClose }: { model: { id: string; name: string } | null; onClose: () => void }) {
  return (
    <Sheet open={!!model} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="flex h-dvh max-h-dvh w-full flex-col gap-4 overflow-hidden p-0 sm:max-w-4xl">
        {model && <RunsBody key={model.id} model={model} />}
      </SheetContent>
    </Sheet>
  )
}

function RunsBody({ model }: { model: { id: string; name: string } }) {
  const win = useWindowParams()
  const filter = useAnalyticsFilter()
  const [page, setPage] = useState(1)
  const [status, setStatus] = useState('all')
  const [userSearch, setUserSearch] = useState('')
  const box = useDebouncedInput(userSearch, (v) => {
    setUserSearch(v)
    setPage(1)
  })

  const valid = MODEL_ID_RE.test(model.id)
  const base = useMemo(
    () => ({ ...win, modelId: model.id, userSearch: userSearch || undefined, status: status !== 'all' ? status : undefined }),
    [win, model.id, userSearch, status],
  )
  const { data, error, isPending, isFetching, isPlaceholderData, refetch } = useAdminModelRuns({ ...base, page, limit: PAGE_SIZE }, valid)
  const docs = data?.docs ?? []
  const totals = data?.totals
  const dimmed = isPlaceholderData && isFetching
  const anyFilter = !!userSearch || status !== 'all'

  return (
    <>
      <SheetHeader className="min-w-0 space-y-1 border-b px-4 pb-3 pt-4 pr-12 text-left sm:px-6">
        <SheetTitle className="truncate text-base" title={model.name}>{model.name}</SheetTitle>
        <SheetDescription className="truncate text-xs" title={`Runs in ${windowText(filter, data?.window)}`} suppressHydrationWarning>
          Runs in {windowText(filter, data?.window)}
        </SheetDescription>
        <SheetClose className="absolute right-4 top-4 rounded-sm p-1 opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label="Close">
          <X className="h-4 w-4" />
        </SheetClose>
      </SheetHeader>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain px-4 pb-4 sm:px-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" aria-hidden />
            <Input
              type="search"
              aria-label="Search runs by user name or exact email"
              placeholder="User name or exact email…"
              value={box.text}
              onChange={(e) => box.setText(e.target.value)}
              maxLength={100}
              className="h-9 pl-9 text-sm"
            />
          </div>
          <Select
            value={status}
            onValueChange={(v) => {
              setStatus(v)
              setPage(1)
            }}
          >
            <SelectTrigger className="h-9 w-[200px] text-sm" aria-label="Which runs">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              {STATUS_OPTIONS.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="sm:ml-auto">
            <ServerCsvButton
              dataset="model-runs"
              params={base}
              fallbackName={`model_runs_${model.name.replace(/[^a-z0-9]+/gi, '_').slice(0, 40)}.csv`}
              disabled={!valid || isPending || !!error}
            />
          </div>
        </div>

        {/* Totals for the whole filtered set (not just this page): what users paid vs what the provider billed. */}
        <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label="Totals for the filtered runs">
          {[
            status === 'failed'
              ? { label: 'Failed calls', node: data?.totalDocs, plain: true }
              : { label: 'Runs', node: totals?.runs ?? data?.totalDocs, plain: true },
            { label: 'Deducted from users', node: totals?.chargedJoules, joules: true },
            { label: 'Compute / commission', split: totals && totals.computeJoules !== null ? [totals.computeJoules, totals.commissionJoules ?? 0] : null },
            { label: 'Provider spent', cost: totals ? fmtCostBreakdown(totals.providerCostBreakdown) : null, title: providerCostTitle(totals?.providerCostUnit) },
          ].map((t) => (
            <div key={t.label} className="min-w-0 rounded-lg border bg-card px-3 py-2" title={t.title ?? t.label}>
              <dt className="truncate text-[11px] uppercase tracking-wide text-muted-foreground">{t.label}</dt>
              <dd className="mt-1 flex h-6 min-w-0 items-center overflow-hidden whitespace-nowrap text-base font-semibold tabular-nums">
                {isPending ? (
                  <Skeleton className="h-4 w-16" />
                ) : t.plain ? (
                  fmtFull(t.node as number, 0)
                ) : t.joules ? (
                  <JouleAmount value={t.node as number} />
                ) : t.split ? (
                  <span className="flex min-w-0 items-center gap-1.5 text-sm">
                    <JouleAmount value={t.split[0]} /> <span className="text-muted-foreground">/</span> <JouleAmount value={t.split[1]} />
                  </span>
                ) : (
                  (t.cost ?? '—')
                )}
              </dd>
            </div>
          ))}
        </dl>

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <DataNotes notes={data?.dataNotes} /> <span>Provider cost per run is approximate</span>
        </div>

        <section className="overflow-hidden rounded-xl border bg-card" aria-label={`Runs of ${model.name}`}>
          {!valid ? (
            <ErrorState message="This model has no valid id, so its runs cannot be loaded." />
          ) : error && !data ? (
            <ErrorState message={apiErrorMessage(error)} onRetry={() => refetch()} />
          ) : (
            <>
              <div className={cn('overflow-x-auto transition-opacity', dimmed && 'opacity-60')} aria-busy={isFetching}>
                <table className="w-full min-w-[760px] text-sm">
                  <caption className="sr-only">Runs of {model.name}: user charge versus provider cost</caption>
                  <thead className="border-b bg-muted/40">
                    <tr className="text-[11px] uppercase tracking-wide text-muted-foreground">
                      <th scope="col" className="whitespace-nowrap px-3 py-2.5 text-left font-medium">When</th>
                      <th scope="col" className="px-3 py-2.5 text-left font-medium">User</th>
                      <th scope="col" className="px-3 py-2.5 text-left font-medium">Source</th>
                      <th scope="col" className="whitespace-nowrap px-3 py-2.5 text-right font-medium" title="Deducted from the user (compute + commission)">Charged</th>
                      <th scope="col" className="whitespace-nowrap px-3 py-2.5 text-right font-medium">Compute</th>
                      <th scope="col" className="whitespace-nowrap px-3 py-2.5 text-right font-medium">Commission</th>
                      <th scope="col" className="whitespace-nowrap px-3 py-2.5 text-right font-medium" title="What the AI provider billed us">Provider cost</th>
                      <th scope="col" className="px-3 py-2.5 text-center font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {isPending ? (
                      Array.from({ length: 8 }).map((_, i) => (
                        <tr key={i} className="h-12">
                          {Array.from({ length: 8 }).map((__, j) => (
                            <td key={j} className="px-3 py-2">
                              <Skeleton className="h-3.5 w-16" />
                            </td>
                          ))}
                        </tr>
                      ))
                    ) : docs.length === 0 ? (
                      <tr>
                        <td colSpan={8}>
                          <EmptyState text={anyFilter ? 'No runs match these filters.' : 'No runs recorded for this model in this period.'} />
                        </td>
                      </tr>
                    ) : (
                      docs.map((r) => <RunRow key={r.id} r={r} tz={filter.tz} />)
                    )}
                  </tbody>
                </table>
              </div>
              {!isPending && (
                <Pager
                  page={data?.page ?? page}
                  totalPages={data?.totalPages ?? 1}
                  totalDocs={data?.totalDocs ?? 0}
                  limit={data?.limit ?? PAGE_SIZE}
                  busy={isFetching}
                  onPage={setPage}
                />
              )}
            </>
          )}
        </section>
      </div>
    </>
  )
}

function RunRow({ r, tz }: { r: AdminModelRun; tz: string }) {
  const u = r.user
  const handle = u?.username || u?.name
  const failed = r.status === 'failed' || r.status === 'error'
  return (
    <tr className="h-12 transition-colors hover:bg-muted/50">
      <td className="whitespace-nowrap px-3 py-2 text-xs tabular-nums text-muted-foreground" suppressHydrationWarning>
        {dateTimeInTz(r.at, tz).slice(0, 16) || '—'}
      </td>
      <td className="max-w-[200px] px-3 py-2">
        {u ? (
          <>
            {handle ? (
              <Link href={`/users/${encodeURIComponent(handle)}`} className="block truncate font-medium hover:text-primary hover:underline" title={u.name || handle}>
                {u.name || handle}
              </Link>
            ) : (
              <span className="block truncate font-medium">{u.name || 'Unknown'}</span>
            )}
            {u.email && <p className="truncate text-[11px] text-muted-foreground" title={u.email}>{u.email}</p>}
          </>
        ) : (
          <span className="text-muted-foreground">Deleted user</span>
        )}
      </td>
      <td className="max-w-[140px] px-3 py-2">
        <span className="block truncate text-xs text-muted-foreground" title={humanize(r.source) || undefined}>
          {humanize(r.source) || '—'}
        </span>
      </td>
      <td className="whitespace-nowrap px-3 py-2 text-right">
        <JouleAmount value={r.chargedJoules} bold />
      </td>
      <td className="whitespace-nowrap px-3 py-2 text-right">
        {r.computeJoules === null ? <span className="text-muted-foreground">—</span> : <JouleAmount value={r.computeJoules} />}
      </td>
      <td className="whitespace-nowrap px-3 py-2 text-right">
        {r.commissionJoules === null ? <span className="text-muted-foreground">—</span> : <JouleAmount value={r.commissionJoules} />}
      </td>
      <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums" title={providerCostTitle(r.providerCostUnit)}>
        {r.providerCost === null ? '—' : fmtCostBreakdown([{ unit: r.providerCostUnit ?? 'credits', amount: r.providerCost }])}
      </td>
      <td className="px-3 py-2 text-center">
        <span className={cn('text-xs capitalize', failed ? 'text-red-600 dark:text-red-400' : 'text-muted-foreground')}>{r.status || '—'}</span>
      </td>
    </tr>
  )
}
