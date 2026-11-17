'use client'

import { useState } from 'react'
import { AlertTriangle, CheckCircle2, ChevronDown, ChevronRight, Cpu, Loader2, PhoneOff, X, XCircle } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { DependencyStatusBadge, dependencySeverity } from './HealthStatusBadge'
import { StatTile } from './StatTile'
import { timeAgo } from './timeAgo'
import { CopyButton } from './CopyButton'
import { formatLatency, formatPct, formatTokens, kebabLabel } from './format'
import { useHealthUrlState } from './useHealthUrlState'
import {
  providerRequestsRange,
  useHealthProviderRequests,
  type HealthRange,
  type ProviderBreakdownRow,
  type ProviderHealthSummary,
  type ProviderRequestRow,
  type ProviderTypeStats,
} from '@/app/hooks/use-health-metrics'
import { cn } from '@/lib/utils'

/** Minimum requests in the window before a status is considered reliable — kept in sync with MIN_SAMPLES in providerHealth.ts. */
const MIN_SAMPLES = 5

function providerLabel(provider: string): string {
  return provider.charAt(0).toUpperCase() + provider.slice(1)
}

function summaryLine(p: ProviderHealthSummary): string {
  if (p.total === 0) return 'No requests in this range'
  const reqWord = p.total === 1 ? 'request' : 'requests'
  if (p.failed === 0) return `${p.total} ${reqWord} · all succeeded`
  return `${p.total} ${reqWord} · ${p.failed} failed`
}

/** Distinguishes "zero traffic" from "some traffic, not enough to judge" within the shared `unknown` state. */
function badgeLabel(p: ProviderHealthSummary): string | undefined {
  if (p.state !== 'unknown') return undefined
  return p.total === 0 ? 'No data yet' : `Gathering data (${p.total}/${MIN_SAMPLES})`
}

/** A failed request expands to show why — the sanitized provider error text. */
function RequestRow({ row }: { row: ProviderRequestRow }) {
  const ok = row.status === 'settled'
  const canExpand = !ok && Boolean(row.errorMessage)
  const [open, setOpen] = useState(false)

  const summary = (
    <div className="flex items-center justify-between gap-3 w-full text-xs">
      <div className="flex items-center gap-2 min-w-0 flex-1">
        <div className="flex items-center gap-0.5 shrink-0">
          {ok ? (
            <CheckCircle2 className="h-3.5 w-3.5 text-status-success" aria-label="Succeeded" />
          ) : (
            <XCircle className="h-3.5 w-3.5 text-status-danger" aria-label="Failed" />
          )}
          {canExpand && (open ? <ChevronDown className="h-3 w-3 text-muted-foreground" aria-hidden="true" /> : <ChevronRight className="h-3 w-3 text-muted-foreground" aria-hidden="true" />)}
        </div>
        <span className="font-medium text-foreground truncate">{row.model ?? 'Unknown model'}</span>
        {row.modelType && <span className="text-xs text-muted-foreground shrink-0 hidden sm:inline">{kebabLabel(row.modelType)}</span>}
        <span className="text-xs text-muted-foreground bg-muted rounded-full px-1.5 py-0.5 shrink truncate max-w-[140px]">{kebabLabel(row.feature)}</span>
      </div>
      <div className="flex items-center gap-3 text-muted-foreground shrink-0 tabular-nums">
        <span className="w-12 text-right">{formatLatency(row.providerLatencyMs) ?? ''}</span>
        <span className="w-16 text-right hidden sm:inline">{formatTokens(row.totalTokens) ? `${formatTokens(row.totalTokens)} tok` : ''}</span>
        <span className="w-16 text-right">{timeAgo(row.createdAt)}</span>
      </div>
    </div>
  )

  if (!canExpand) return <li className="flex items-center py-2">{summary}</li>

  return (
    <li className="overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full py-2 text-left rounded hover:bg-muted/30 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      >
        {summary}
      </button>
      {open && (
        <div className="rounded px-2.5 py-2 space-y-1.5 bg-muted/10 mb-1">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Why it failed</p>
            <CopyButton text={row.errorMessage} ariaLabel="Copy error message" />
          </div>
          <p className="text-xs text-status-danger bg-card border rounded p-2 max-h-32 overflow-auto whitespace-pre-wrap break-words">{row.errorMessage}</p>
        </div>
      )}
    </li>
  )
}

function RequestRowSkeleton() {
  return (
    <li className="flex items-center justify-between gap-3 py-2">
      <Skeleton className="h-3 w-2/5 rounded" />
      <Skeleton className="h-3 w-20 rounded" />
    </li>
  )
}

/**
 * The individual requests behind one provider's aggregate. Feature, status
 * and model filters are sent to the server (GET /api/health-provider-requests),
 * so a filtered list is complete for the window rather than "matches among the
 * newest 100 of everything". Filter options come from the provider's own
 * per-feature / per-model breakdown, not from the rows on screen.
 */
function RecentRequestsList({ p, range }: { p: ProviderHealthSummary; range: HealthRange }) {
  const url = useHealthUrlState()
  const feature = url.get('ai_f') ?? undefined
  const statusRaw = url.get('ai_s')
  const status = statusRaw === 'failed' || statusRaw === 'settled' ? statusRaw : undefined
  const model = url.get('ai_m') ?? undefined
  const { data, isPending, isFetching, isError } = useHealthProviderRequests(p.provider, range, { feature, status, model })
  const isUpdating = isFetching && !isPending
  const effectiveRange = providerRequestsRange(range)

  const features = (p.byFeature ?? []).map((r) => r.key)
  if (feature && !features.includes(feature)) features.unshift(feature)
  const models = (p.byModel ?? []).map((r) => r.key)
  if (model && !models.includes(model)) models.unshift(model)
  const filtered = Boolean(feature || status || model)

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 mb-1.5">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground flex items-center gap-1.5 mr-auto">
          Recent requests{data && ` (${data.requests.length}${data.truncated ? ` of ${data.totalInRange.toLocaleString()}` : ''})`}
          {isUpdating && <Loader2 className="h-3 w-3 animate-spin" aria-label="Updating" />}
        </p>
        <Select value={status ?? 'all'} onValueChange={(v) => url.set({ ai_s: v === 'all' ? null : v }, { replace: true })}>
          <SelectTrigger className="h-8 w-[120px] text-xs" aria-label="Request status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Any status</SelectItem>
            <SelectItem value="failed">Failed</SelectItem>
            <SelectItem value="settled">Succeeded</SelectItem>
          </SelectContent>
        </Select>
        {features.length > 0 && (
          <Select value={feature ?? 'all'} onValueChange={(v) => url.set({ ai_f: v === 'all' ? null : v }, { replace: true })}>
            <SelectTrigger className="h-8 w-[160px] text-xs" aria-label="Feature">
              <SelectValue placeholder="All features" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All features</SelectItem>
              {features.map((f) => (
                <SelectItem key={f} value={f}>
                  {kebabLabel(f)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
        {models.length > 0 && (
          <Select value={model ?? 'all'} onValueChange={(v) => url.set({ ai_m: v === 'all' ? null : v }, { replace: true })}>
            <SelectTrigger className="h-8 w-[180px] text-xs" aria-label="Model">
              <SelectValue placeholder="All models" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All models</SelectItem>
              {models.map((m) => (
                <SelectItem key={m} value={m}>
                  {m}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>
      {effectiveRange !== range && (
        <p className="text-xs text-muted-foreground mb-1.5">Individual requests are kept for 7 days — showing the last 7 days.</p>
      )}
      {isPending ? (
        <ul className="divide-y">
          {[...Array(3)].map((_, i) => (
            <RequestRowSkeleton key={i} />
          ))}
        </ul>
      ) : isError ? (
        <p className="text-xs text-muted-foreground py-2">Could not load recent requests.</p>
      ) : !data || data.requests.length === 0 ? (
        <p className="text-xs text-muted-foreground py-2">{filtered ? 'No requests match these filters in this range.' : 'No individual requests to show for this range.'}</p>
      ) : (
        <>
          <ul className={cn('divide-y max-h-64 overflow-y-auto transition-opacity', isUpdating && 'opacity-50')}>
            {data.requests.map((row) => (
              <RequestRow key={row.id} row={row} />
            ))}
          </ul>
          {data.truncated && (
            <p className="text-xs text-muted-foreground mt-1.5">
              Showing the {data.requests.length} most recent of {data.totalInRange.toLocaleString()} matching — older ones are cut off, not missing.
            </p>
          )}
        </>
      )}
    </div>
  )
}

/** Per-model or per-feature failure rate / p95 / volume for one provider. */
function BreakdownTable({ title, rows, onPick }: { title: string; rows: ProviderBreakdownRow[]; onPick?: (key: string) => void }) {
  if (rows.length === 0) return null
  return (
    <div className="min-w-0">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground mb-1">{title}</p>
      <div className="overflow-x-auto rounded border">
        <table className="w-full text-xs">
          <thead className="bg-muted/30 text-muted-foreground">
            <tr>
              <th scope="col" className="px-2.5 py-1.5 text-left font-medium">{title.replace(/^By /, '')}</th>
              <th scope="col" className="px-2.5 py-1.5 text-right font-medium">Calls</th>
              <th scope="col" className="px-2.5 py-1.5 text-right font-medium">Failed</th>
              <th scope="col" className="px-2.5 py-1.5 text-right font-medium">p95</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const calls = r.settled + r.failed
              return (
                <tr key={r.key} className="border-t">
                  <td className="px-2.5 py-1.5 max-w-[220px]">
                    {onPick ? (
                      <button type="button" onClick={() => onPick(r.key)} className="truncate text-left text-primary hover:underline max-w-full">
                        {r.key}
                      </button>
                    ) : (
                      <span className="truncate">{r.key}</span>
                    )}
                  </td>
                  <td className="px-2.5 py-1.5 text-right tabular-nums">{calls.toLocaleString()}</td>
                  <td className={cn('px-2.5 py-1.5 text-right tabular-nums', r.failed > 0 && 'text-status-danger font-medium')}>
                    {r.failed.toLocaleString()} ({formatPct(r.failureRate, 0)})
                  </td>
                  <td className="px-2.5 py-1.5 text-right tabular-nums">{formatLatency(r.p95Ms) ?? '—'}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function TypeStatRow({ stat, tokensSampleCapped }: { stat: ProviderTypeStats; tokensSampleCapped?: boolean }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded border bg-card px-3 py-2 text-xs">
      <span className="font-medium text-foreground">{kebabLabel(stat.modelType)}</span>
      <div className="flex items-center gap-3 text-muted-foreground tabular-nums">
        <span>{stat.count.toLocaleString()} req</span>
        {formatLatency(stat.latencyP50Ms) && <span>p50 {formatLatency(stat.latencyP50Ms)}</span>}
        {formatTokens(stat.totalTokens) && (
          <span>
            {formatTokens(stat.totalTokens)} tok{tokensSampleCapped ? '+' : ''}
          </span>
        )}
      </div>
    </div>
  )
}

function LostCallbacks({ n }: { n: number }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-status-warning/10 px-2 py-0.5 text-xs font-medium text-status-warning">
      <PhoneOff className="h-3 w-3" aria-hidden="true" /> {n} lost callback{n === 1 ? '' : 's'}
    </span>
  )
}

function ProviderDetail({ p, range, onClose }: { p: ProviderHealthSummary; range: HealthRange; onClose: () => void }) {
  const url = useHealthUrlState()
  const header = (
    <div className="flex items-center justify-between gap-2 mb-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-foreground">{providerLabel(p.provider)}</span>
        <DependencyStatusBadge state={p.state} label={badgeLabel(p)} />
        {(p.lostCallbacks ?? 0) > 0 && <LostCallbacks n={p.lostCallbacks!} />}
      </div>
      <button type="button" onClick={onClose} aria-label="Close details" className="rounded p-1 text-muted-foreground hover:bg-muted/50 hover:text-foreground">
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  )

  if (p.total === 0 && !(p.lostCallbacks ?? 0)) {
    return (
      <div className="rounded border bg-card/50 px-4 py-4">
        {header}
        <p className="text-xs text-muted-foreground">No requests went through this provider in the selected range. Pick a wider range if you expect traffic here.</p>
      </div>
    )
  }

  return (
    <div className="rounded border bg-card/50 px-4 py-4 space-y-4">
      {header}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <StatTile label="Requests" value={p.total.toLocaleString()} sub={`${p.settled} succeeded`} info="Every settled or failed generation through this provider in the selected range." />
        <StatTile
          label="Failed"
          value={p.failed.toLocaleString()}
          sub={`${formatPct(p.failureRate, 0)} of requests`}
          tone={p.failed > 0 ? 'critical' : 'neutral'}
          info="Requests that came back as an error. Filter Recent requests by Failed to see why."
        />
        {p.byType.length <= 1 && formatLatency(p.latencyP50Ms) && (
          <StatTile
            label="Response time"
            value={`${formatLatency(p.latencyP50Ms)} p50`}
            sub={`${formatLatency(p.latencyP95Ms) ?? '—'} p95`}
            info="p50 is the typical request; p95 the slow tail. Provider-reported generation time where available, otherwise measured."
          />
        )}
        {(p.lostCallbacks ?? 0) > 0 ? (
          <StatTile
            label="Lost callbacks"
            value={(p.lostCallbacks ?? 0).toLocaleString()}
            tone="warning"
            info="Tasks still pending more than 2 hours after creation — the provider's webhook or our poll never arrived, so the user probably never got a result."
          />
        ) : (
          p.byType.length <= 1 &&
          formatTokens(p.totalTokens) && (
            <StatTile
              label="Tokens used"
              value={`${formatTokens(p.totalTokens)}${p.tokensSampleCapped ? '+' : ''}`}
              sub={`${formatTokens(p.totalInputTokens) ?? '0'} in / ${formatTokens(p.totalOutputTokens) ?? '0'} out`}
              info="Combined input + output tokens reported by the provider in this range."
            />
          )
        )}
      </div>

      {p.state === 'unknown' && p.total > 0 && (
        <p className="text-xs text-muted-foreground">
          {p.total} of the {MIN_SAMPLES} requests needed for a reliable status in this range.
        </p>
      )}

      {p.byType.length > 1 && (
        <div className="space-y-1.5">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">By generation type</p>
          {p.byType.map((t) => (
            <TypeStatRow key={t.modelType} stat={t} tokensSampleCapped={p.tokensSampleCapped} />
          ))}
        </div>
      )}

      {((p.byModel?.length ?? 0) > 0 || (p.byFeature?.length ?? 0) > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          <BreakdownTable title="By model" rows={p.byModel ?? []} onPick={(k) => url.set({ ai_m: k }, { replace: true })} />
          <BreakdownTable title="By feature" rows={p.byFeature ?? []} onPick={(k) => url.set({ ai_f: k }, { replace: true })} />
        </div>
      )}

      <RecentRequestsList p={p} range={range} />
    </div>
  )
}

function ProviderCardSkeleton() {
  return (
    <div className="flex items-center justify-between gap-2 rounded border bg-card/50 px-3 py-2.5">
      <div className="flex flex-col gap-1.5 min-w-0 flex-1">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-2.5 w-28" />
      </div>
      <Skeleton className="h-4 w-14 rounded-full" />
    </div>
  )
}

/**
 * AI provider settlement health (from ProviderTasks outcomes, not a live
 * probe). Cards stay in a fixed grid; the selected provider's detail renders
 * below. The open provider and its filters live in the URL.
 */
export function DependencyPanel({
  providers,
  isLoading,
  range,
}: {
  providers?: ProviderHealthSummary[]
  isLoading: boolean
  range: HealthRange
}) {
  const url = useHealthUrlState()
  const expanded = url.get('ai_p')
  const setExpanded = (provider: string | null) => url.set({ ai_p: provider, ai_f: null, ai_s: null, ai_m: null }, { replace: true })

  if (isLoading || !providers) {
    return (
      <div className="rounded border bg-card p-4 sm:p-6">
        <Skeleton className="h-4 w-24 mb-3" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[...Array(4)].map((_, i) => (
            <ProviderCardSkeleton key={i} />
          ))}
        </div>
      </div>
    )
  }

  if (providers.length === 0) return null

  const sortedProviders = [...providers].sort((a, b) => dependencySeverity(b.state) - dependencySeverity(a.state))
  const totalLost = providers.reduce((sum, p) => sum + (p.lostCallbacks ?? 0), 0)
  const selected = expanded ? providers.find((p) => p.provider === expanded) : undefined

  return (
    <div className="rounded border bg-card p-4 sm:p-6">
      <div className="flex flex-wrap items-center gap-2 mb-1">
        <h3 className="text-sm font-semibold text-foreground">AI provider health</h3>
        {totalLost > 0 && (
          <span className="inline-flex items-center gap-1 text-xs text-status-warning">
            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" /> {totalLost} lost callback{totalLost === 1 ? '' : 's'} across providers
          </span>
        )}
      </div>
      <p className="text-xs text-muted-foreground mb-3">
        Success rate and latency from real traffic in the selected range. Open a provider for per-model and per-feature breakdowns.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {sortedProviders.map((p) => {
          const isOpen = expanded === p.provider
          const isBad = p.state === 'unreachable'
          const isSlow = p.state === 'degraded'
          return (
            <button
              key={p.provider}
              type="button"
              onClick={() => setExpanded(isOpen ? null : p.provider)}
              aria-expanded={isOpen}
              className={cn(
                'flex items-center justify-between gap-2 rounded border bg-card/50 px-3 py-2.5 text-left transition-colors hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
                isOpen && 'ring-1 ring-primary/50 border-primary/50',
                !isOpen && isBad && 'border-status-danger/30 bg-status-danger/5',
                !isOpen && isSlow && 'border-status-warning/30 bg-status-warning/5',
              )}
            >
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="text-xs font-medium text-foreground truncate flex items-center gap-1.5">
                  <Cpu className="h-3 w-3 text-muted-foreground shrink-0" aria-hidden="true" />
                  {providerLabel(p.provider)}
                </span>
                <span className="text-xs text-muted-foreground tabular-nums">{summaryLine(p)}</span>
                {(p.lostCallbacks ?? 0) > 0 && <LostCallbacks n={p.lostCallbacks!} />}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <DependencyStatusBadge state={p.state} label={badgeLabel(p)} />
                {isOpen ? <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" /> : <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />}
              </div>
            </button>
          )
        })}
      </div>

      {selected && (
        <div className="mt-3">
          <ProviderDetail key={selected.provider} p={selected} range={range} onClose={() => setExpanded(null)} />
        </div>
      )}
    </div>
  )
}
