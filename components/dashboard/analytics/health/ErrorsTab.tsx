'use client'

import { useEffect, useState } from 'react'
import { AlertCircle, Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, Clock, Copy, ExternalLink, Layers, Loader2, RotateCcw, Undo2 } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { timeAgo } from './timeAgo'
import { useFilterChangeSkeleton } from '@/app/hooks/use-filter-change-skeleton'
import { KpiTile, KpiTileSkeleton } from './KpiTile'
import {
  useHealthErrors,
  useResolveHealthError,
  type ErrorGroupRow,
  type ErrorRange,
  type ErrorResolutionFilter,
} from '@/app/hooks/use-health-errors'

/** Kept in sync with KPI_SAMPLE_CAP in payload-backend/src/endpoints/health/getHealthErrors.ts. */
const KPI_SAMPLE_CAP = 5_000

function statusColor(status: number): string {
  if (status >= 500) return 'text-status-danger'
  if (status >= 400) return 'text-status-warning'
  return 'text-muted-foreground'
}

/** Mirrors ErrorGroupCard's layout so the loading state reads as "this exact list is loading," not a generic placeholder. */
function ErrorGroupSkeleton() {
  return (
    <div className="rounded border bg-card/50 overflow-hidden">
      <div className="w-full flex items-start gap-3 px-3 py-3">
        <Skeleton className="h-3.5 w-3.5 rounded-sm mt-0.5 shrink-0" />
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex items-center gap-2">
            <Skeleton className="h-3.5 w-8 rounded" />
            <Skeleton className="h-3.5 w-10 rounded" />
            <Skeleton className="h-3.5 w-44 rounded" />
          </div>
          <Skeleton className="h-3 w-3/4 rounded" />
          <div className="flex items-center gap-3">
            <Skeleton className="h-2.5 w-24 rounded" />
            <Skeleton className="h-2.5 w-24 rounded" />
          </div>
        </div>
        <Skeleton className="h-6 w-20 rounded-full shrink-0" />
      </div>
    </div>
  )
}

function ErrorGroupCard({ group }: { group: ErrorGroupRow }) {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const resolveMutation = useResolveHealthError()
  const needsAttention = !group.resolved && group.status >= 500

  const handleCopyStack = async (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!group.stack) return
    try {
      await navigator.clipboard.writeText(group.stack)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // Clipboard permission denied — the trace is still visible to select by hand, nothing to recover.
    }
  }

  return (
    <div
      className={cn(
        'rounded border bg-card/50 overflow-hidden transition-colors',
        needsAttention && 'border-status-danger/30 bg-status-danger/5',
      )}
    >
      <div
        className="w-full flex items-start gap-3 px-3 py-3 cursor-pointer hover:bg-muted/30 transition-colors"
        onClick={() => setOpen((v) => !v)}
      >
        <div className="mt-0.5 shrink-0 text-muted-foreground">
          {open ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={cn('text-xs font-semibold tabular-nums', statusColor(group.status))}>{group.status}</span>
            <span className="font-mono text-[11px] text-muted-foreground">{group.method}</span>
            {/* break-all, not truncate: on a narrow screen an ellipsised route
                ("/api/notificat…") hides the one detail you need to debug it.
                The parent wraps, so let the route wrap with it. */}
            <span className="font-mono text-xs text-foreground min-w-0 break-all">{group.route}</span>
            <span className="text-[10px] font-medium text-muted-foreground bg-muted rounded-full px-1.5 py-0.5">
              {group.errorType}
            </span>
            {group.timedOut && (
              <span className="inline-flex items-center gap-1 text-[10px] text-status-warning bg-status-warning/10 rounded-full px-1.5 py-0.5">
                <Clock className="h-2.5 w-2.5" /> timeout
              </span>
            )}
            <span className="inline-flex items-center gap-1 text-[10px] text-foreground bg-muted rounded-full px-1.5 py-0.5">
              <Layers className="h-2.5 w-2.5" /> {group.count}×
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-1 break-words">{group.message}</p>
          <div className="flex items-center gap-3 mt-1.5 text-[10px] text-muted-foreground">
            <span>First seen {timeAgo(group.firstSeenAt)}</span>
            <span>Last seen {timeAgo(group.lastSeenAt)}</span>
          </div>
        </div>
        <button
          type="button"
          disabled={resolveMutation.isPending}
          onClick={(e) => {
            e.stopPropagation()
            resolveMutation.mutate({ id: group.id, resolved: !group.resolved })
          }}
          className={cn(
            'shrink-0 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors disabled:opacity-50',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
            group.resolved
              ? 'border-border text-muted-foreground hover:bg-muted'
              : 'border-status-success/30 text-status-success hover:bg-status-success/10',
          )}
        >
          {group.resolved ? (
            <>
              <Undo2 className="h-3 w-3" /> Reopen
            </>
          ) : (
            <>
              <CheckCircle2 className="h-3 w-3" /> Resolve
            </>
          )}
        </button>
      </div>

      {open && (
        <div className="px-3 pb-3 ml-[26px]">
          <div className="border-t border-border/50 pt-3 space-y-3">
            {group.stack ? (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                    Stack trace
                  </p>
                  <button
                    type="button"
                    onClick={handleCopyStack}
                    className="inline-flex items-center gap-1 text-[10px] text-muted-foreground hover:text-foreground transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    {copied ? <Check className="h-3 w-3 text-status-success" /> : <Copy className="h-3 w-3" />} Copy
                  </button>
                </div>
                <pre className="text-[10px] text-status-danger bg-card border rounded p-2 max-h-48 overflow-auto whitespace-pre-wrap break-words font-mono">
                  {group.stack}
                </pre>
              </div>
            ) : (
              <p className="text-[11px] text-muted-foreground italic">
                No stack trace available — this route caught its own failure and returned an error response
                directly, rather than throwing. {group.postHogUrl ? 'Check PostHog for whatever context the route itself logged.' : ''}
              </p>
            )}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 mb-1">
                <p className="text-[11px] font-medium text-muted-foreground">
                  Recent occurrences ({group.recentOccurrences.length})
                </p>
                {group.postHogUrl && (
                  <a
                    href={group.postHogUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[10px] text-primary hover:underline shrink-0"
                  >
                    PostHog <ExternalLink className="h-2.5 w-2.5" />
                  </a>
                )}
              </div>
              {group.recentOccurrences.slice(0, 10).map((occ, i) => (
                <div key={i} className="flex items-center gap-x-3 gap-y-0.5 flex-wrap text-[11px] text-muted-foreground font-mono">
                  <span className="tabular-nums whitespace-nowrap">{new Date(occ.at).toLocaleString()}</span>
                  {occ.requestId && <span className="min-w-0 break-all">req:{occ.requestId}</span>}
                  {occ.userId && <span className="min-w-0 break-all">user:{occ.userId}</span>}
                </div>
              ))}
              {group.resolved && group.resolvedAt && (
                <p className="text-[11px] text-status-success pt-1">
                  Resolved {timeAgo(group.resolvedAt)}
                  {group.resolvedBy?.name ? ` by ${group.resolvedBy.name}` : ''}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export function ErrorsTab({ range }: { range: ErrorRange }) {
  const [filter, setFilter] = useState<ErrorResolutionFilter>('unresolved')
  const [page, setPage] = useState(1)
  const { data, isPending: isLoading, isFetching, isError, refetch } = useHealthErrors(filter, page, range)
  // True for the moment right after `filter` or `range` changes, until that
  // refetch settles — used to show a full skeleton for a deliberate filter
  // change, as opposed to isUpdating below which covers the background poll
  // (where the stale list stays visible with just a spinner).
  const isFilterChanging = useFilterChangeSkeleton(`${filter}|${range}|${page}`, isFetching)
  // Changing the filter or range while on page 3+ must not silently keep
  // requesting page 3 of a result set that may now only have one page — reset
  // to page 1 whenever either changes, same as re-running the search fresh.
  const handleFilterChange = (v: ErrorResolutionFilter) => {
    setFilter(v)
    setPage(1)
  }
  useEffect(() => setPage(1), [range])
  const totalPages = data ? Math.max(1, Math.ceil(data.totalDocs / data.limit)) : 1
  // Deliberately not gated on !isError: the KPI grid below has no error
  // branch of its own and relies on the `!data` half of this to keep it from
  // reading `data.kpis` while errored (data stays undefined until a
  // successful fetch) — the list section right after checks isError first,
  // so showSkeleton's value there only matters once isError is false.
  const showSkeleton = isLoading || !data || isFilterChanging
  // isLoading only covers a filter value's very first fetch — switching back to
  // an already-cached filter shows the stale list instantly with isLoading
  // false. isFetching stays true for that background refetch too, so this is
  // what actually catches "the background poll is running" once a deliberate
  // filter change (isFilterChanging) has already been accounted for.
  const isUpdating = isFetching && !isLoading && !isFilterChanging

  return (
    <div className="space-y-6">
      {!showSkeleton && data?.kpis.sampled && (
        <p className="text-[11px] text-status-warning bg-status-warning/5 border border-status-warning/20 rounded-lg px-3 py-2">
          Over {KPI_SAMPLE_CAP.toLocaleString()} unresolved groups exist — the tiles below are based on the most
          recent {KPI_SAMPLE_CAP.toLocaleString()}, not the true total.
        </p>
      )}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {showSkeleton ? (
          [...Array(4)].map((_, i) => <KpiTileSkeleton key={i} />)
        ) : (
          <>
            <KpiTile
              label="Unique Unresolved Errors"
              value={data.kpis.groups}
              icon={Layers}
              color="bg-muted text-muted-foreground"
              info="The number of unique error types that still need to be fixed. If the same exact error happens 500 times, it only counts as 1 unique error here."
            />
            <KpiTile
              label="Total Error Volume"
              value={data.kpis.occurrences.toLocaleString()}
              icon={AlertCircle}
              color={data.kpis.occurrences > 0 ? 'bg-status-warning/10 text-status-warning' : 'bg-status-success/10 text-status-success'}
              info="The total number of times these unresolved errors have happened. A high number usually means one specific error is happening over and over."
            />
            <KpiTile
              label="New Errors (24h)"
              value={data.kpis.newLast24h}
              icon={Clock}
              color={data.kpis.newLast24h > 0 ? 'bg-status-warning/10 text-status-warning' : 'bg-status-success/10 text-status-success'}
              info="Brand new errors that were seen for the very first time in the last 24 hours."
            />
            <KpiTile
              label="Critical Server Crashes (5xx)"
              value={data.kpis.serverErrors}
              icon={AlertCircle}
              color={data.kpis.serverErrors > 0 ? 'bg-status-danger/10 text-status-danger' : 'bg-status-success/10 text-status-success'}
              info="Actual bugs in our code (5xx errors) that need urgent fixing. (Excludes 4xx errors like bad inputs)."
            />
          </>
        )}
      </div>

      <div className="rounded border bg-card p-4 sm:p-6 space-y-3">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <h3 className="text-sm font-semibold text-foreground flex items-center gap-1.5">
            Tracked Error Groups {data ? `(${data.totalDocs})` : ''}
            {isUpdating && <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" aria-label="Updating" />}
          </h3>
          <div className="flex items-center gap-2 flex-wrap">
            <Select value={filter} onValueChange={(v) => handleFilterChange(v as ErrorResolutionFilter)}>
              <SelectTrigger className="w-[160px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="unresolved">Unresolved</SelectItem>
                <SelectItem value="resolved">Resolved</SelectItem>
                <SelectItem value="all">All</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {isError ? (
          <div className="text-center py-6 space-y-2">
            <p className="text-sm text-muted-foreground">Could not load errors.</p>
            <button onClick={() => refetch()} className="text-xs text-primary hover:underline inline-flex items-center gap-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">
              <RotateCcw className="h-3 w-3" /> Try again
            </button>
          </div>
        ) : showSkeleton ? (
          <div className="space-y-2">
            {[...Array(4)].map((_, i) => (
              <ErrorGroupSkeleton key={i} />
            ))}
          </div>
        ) : data.groups.length === 0 ? (
          <p className="text-xs text-muted-foreground py-6 text-center">
            {filter === 'unresolved' ? 'No unresolved errors — nice.' : 'Nothing here.'}
          </p>
        ) : (
          <>
            <div className={cn('space-y-2 transition-opacity', isUpdating && 'opacity-50')}>
              {data.groups.map((group) => (
                <ErrorGroupCard key={group.id} group={group} />
              ))}
            </div>
            {totalPages > 1 && (
              <div className="flex items-center justify-between gap-3 pt-2">
                <p className="text-[11px] text-muted-foreground">
                  Page {data.page} of {totalPages} — {data.totalDocs.toLocaleString()} total
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={data.page <= 1}
                    className="inline-flex items-center gap-1 rounded border px-2 py-1 text-xs text-foreground hover:bg-muted/40 disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <ChevronLeft className="h-3 w-3" /> Prev
                  </button>
                  <button
                    type="button"
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={data.page >= totalPages}
                    className="inline-flex items-center gap-1 rounded border px-2 py-1 text-xs text-foreground hover:bg-muted/40 disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Next <ChevronRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
