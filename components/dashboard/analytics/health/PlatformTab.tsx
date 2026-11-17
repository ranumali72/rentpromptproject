'use client'

import type { ReactNode } from 'react'
import { AlertTriangle, CheckCircle2, HelpCircle, OctagonAlert, RotateCcw } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import {
  useHealthCoverage,
  type CoverageRange,
  type CoverageState,
  type PaymentKind,
} from '@/app/hooks/use-health-coverage'
import { formatLatency, formatMs, formatPct, formatTokens, humanDuration, kebabLabel } from './format'
import { Timestamp } from './Timestamp'

const STATE_STYLE: Record<CoverageState, { label: string; icon: typeof CheckCircle2; className: string }> = {
  healthy: { label: 'Healthy', icon: CheckCircle2, className: 'bg-status-success/10 text-status-success border-status-success/20' },
  degraded: { label: 'Degraded', icon: AlertTriangle, className: 'bg-status-warning/10 text-status-warning border-status-warning/20' },
  unhealthy: { label: 'Unhealthy', icon: OctagonAlert, className: 'bg-status-danger/10 text-status-danger border-status-danger/20' },
  unknown: { label: 'No data', icon: HelpCircle, className: 'bg-muted text-muted-foreground border-border' },
}

function StatePill({ state }: { state: CoverageState }) {
  const s = STATE_STYLE[state] ?? STATE_STYLE.unknown
  const Icon = s.icon
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap', s.className)}>
      <Icon className="h-3.5 w-3.5" aria-hidden="true" /> {s.label}
    </span>
  )
}

const NO_EVENTS =
  'Nothing was counted in this window, so there is nothing to judge. This is not the same as healthy — it usually means the feature was not used, or events have not reached the counters yet.'

function Card({
  title,
  description,
  state,
  reasons,
  error,
  empty = NO_EVENTS,
  children,
}: {
  title: string
  /** What the section measures and when it turns degraded — only what the backend documents. */
  description: string
  state: CoverageState
  reasons?: string[]
  error?: string
  /** Shown when the section has no data in the window. */
  empty?: string
  children?: ReactNode
}) {
  const s = STATE_STYLE[state] ?? STATE_STYLE.unknown
  const reasonColour = s.className.split(' ').find((c) => c.startsWith('text-'))
  return (
    <section
      aria-label={title}
      className={cn(
        'rounded-xl border bg-card/50 shadow-sm p-4 sm:p-5 space-y-3 min-w-0',
        state === 'unhealthy' && 'border-status-danger/30',
        state === 'degraded' && 'border-status-warning/30',
      )}
    >
      <div className="space-y-1">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-foreground">{title}</h3>
          <StatePill state={state} />
        </div>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      {error ? (
        <p className="text-xs text-status-warning">Could not read this section ({error}). Its state is unknown, not healthy.</p>
      ) : state === 'unknown' ? (
        <p className="text-xs text-muted-foreground">{empty}</p>
      ) : (
        <>
          {reasons && reasons.length > 0 && (
            <ul className={cn('list-disc pl-4 text-xs space-y-0.5', reasonColour)}>
              {reasons.map((r, i) => (
                <li key={i} className="break-words">
                  {r}
                </li>
              ))}
            </ul>
          )}
          {children}
        </>
      )}
    </section>
  )
}

function Stat({ label, value, sub, tone }: { label: string; value: string; sub?: string; tone?: 'bad' }) {
  return (
    <div className="min-w-0 rounded border bg-card px-3 py-2">
      <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className={cn('mt-0.5 text-sm font-semibold tabular-nums', tone === 'bad' ? 'text-status-danger' : 'text-foreground')}>{value}</p>
      {sub && <p className="text-[10px] text-muted-foreground">{sub}</p>}
    </div>
  )
}

function SubHeading({ children }: { children: ReactNode }) {
  return <p className="text-xs font-medium text-muted-foreground">{children}</p>
}

function MiniTable({ label, head, rows }: { label: string; head: string[]; rows: ReactNode[][] }) {
  if (rows.length === 0) return null
  return (
    <div className="overflow-x-auto rounded border bg-card">
      <table className="w-full text-xs" aria-label={label}>
        <thead className="bg-muted/30 text-muted-foreground">
          <tr>
            {head.map((h, i) => (
              <th key={h} scope="col" className={cn('px-2.5 py-1.5 font-medium whitespace-nowrap', i === 0 ? 'text-left' : 'text-right')}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, ri) => (
            <tr key={ri} className="border-t">
              {r.map((c, ci) => (
                <td key={ci} className={cn('px-2.5 py-1.5 tabular-nums align-top', ci === 0 ? 'text-left break-words min-w-[8rem]' : 'text-right whitespace-nowrap')}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** ok / total, or undefined when there is nothing to divide by. */
const safeRate = (num: number | undefined, den: number | undefined) => (den && den > 0 && num !== undefined ? num / den : undefined)

/** "3 (4.2%)" — failed count with its share of attempts; "—" for the share when there were no attempts. */
function Failed({ failed, rate }: { failed: number; rate?: number }) {
  return (
    <span className={cn(failed > 0 && 'text-status-danger font-medium')}>
      {failed.toLocaleString()} ({formatPct(rate, 1)})
    </span>
  )
}

const BAD_OUTCOMES = new Set(['signature_invalid', 'amount_mismatch', 'failed', 'error', 'unhandled'])

function PaymentKindBlock({ label, kind }: { label: string; kind?: PaymentKind }) {
  if (!kind || kind.total === 0) return null
  const rate = kind.successRate ?? safeRate(kind.ok, kind.total)
  return (
    <div className="space-y-1.5">
      <SubHeading>
        {label}: {kind.total.toLocaleString()} · {formatPct(rate)} succeeded
      </SubHeading>
      <MiniTable
        label={label}
        head={['Gateway / product', 'Outcome', 'Count', 'p95']}
        rows={kind.rows.slice(0, 12).map((r) => [
          `${r.gateway ?? '?'} / ${r.product ?? '?'}`,
          <span key="o" className={cn(r.outcome && BAD_OUTCOMES.has(r.outcome) && 'text-status-danger font-medium')}>
            {r.outcome ? kebabLabel(r.outcome) : '—'}
          </span>,
          r.count.toLocaleString(),
          formatLatency(r.p95Ms) ?? '—',
        ])}
      />
    </div>
  )
}

/** Web-vital thresholds (good, poor) — Google's published boundaries; CLS is unitless. Mirrors WEB_VITAL_THRESHOLDS on the backend. */
const VITAL_THRESHOLDS: Record<string, [number, number]> = {
  LCP: [2500, 4000],
  INP: [200, 500],
  CLS: [0.1, 0.25],
  FCP: [1800, 3000],
  TTFB: [800, 1800],
}
/** Same minimum the backend uses before it judges a metric. */
const MIN_VITAL_SAMPLES = 20

function vitalRating(name: string, samples: number, p75?: number): { label: string; className: string } {
  const t = VITAL_THRESHOLDS[name]
  if (p75 === undefined || !t) return { label: 'n/a', className: 'text-muted-foreground' }
  if (samples < MIN_VITAL_SAMPLES) return { label: `Too few samples (<${MIN_VITAL_SAMPLES})`, className: 'text-muted-foreground' }
  if (p75 <= t[0]) return { label: 'Good', className: 'text-status-success' }
  if (p75 <= t[1]) return { label: 'Needs improvement', className: 'text-status-warning' }
  return { label: 'Poor', className: 'text-status-danger' }
}

function fmtVital(name: string, v?: number): string {
  if (v === undefined) return '—'
  return name === 'CLS' ? v.toFixed(3) : formatMs(v)
}

function Rating({ name, samples, p75 }: { name: string; samples: number; p75?: number }) {
  const r = vitalRating(name, samples, p75)
  return (
    <span className={cn('font-medium', r.className)}>
      {fmtVital(name, p75)} · {r.label}
    </span>
  )
}

export function PlatformTab({ range }: { range: CoverageRange }) {
  const { data, isPending, isError, refetch, isFetching } = useHealthCoverage(range)

  if (isError) {
    return (
      <div className="rounded-xl border border-status-danger/30 bg-status-danger/10 p-6 text-center space-y-2" role="alert">
        <AlertTriangle className="h-6 w-6 text-status-danger mx-auto" aria-hidden="true" />
        <p className="text-sm font-medium text-foreground">Could not load platform coverage.</p>
        <button onClick={() => refetch()} className="text-xs text-primary hover:underline inline-flex items-center gap-1">
          <RotateCcw className="h-3 w-3" aria-hidden="true" /> Try again
        </button>
      </div>
    )
  }
  if (isPending || !data) {
    return (
      <div className="space-y-4" aria-busy="true" aria-label="Loading platform coverage">
        <Skeleton className="h-6 w-2/3 max-w-md" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-44 w-full rounded-xl" />
          ))}
        </div>
      </div>
    )
  }

  const { payments, jobs, agents, ai, email, whatsapp, runtime, webVitals } = data
  const verifyRate = payments.verify?.successRate ?? safeRate(payments.verify?.ok, payments.verify?.total)
  const webhookRate = payments.webhook?.successRate ?? safeRate(payments.webhook?.ok, payments.webhook?.total)
  const hasCost = (ai.byProviderModel ?? []).some((r) => r.costUsd !== undefined)
  const stuckByCollection = (payments.stuckOrdersByCollection ?? []).filter((c) => c.stuck > 0 || c.abandoned > 0 || c.error)

  return (
    <div className={cn('space-y-4 transition-opacity', isFetching && 'opacity-80')}>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <div className="space-y-0.5">
          <h2 className="text-base font-semibold text-foreground">Platform areas</h2>
          <p className="text-xs text-muted-foreground max-w-3xl">
            Is each feature area working? Counters are bucketed per clock hour, so “1h” covers the current and previous hour.
            A state of “No data” means nothing was counted, not that the area is healthy.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span>
            Window <Timestamp value={data.from} variant="exact" className="text-foreground" /> to{' '}
            <Timestamp value={data.to} variant="exact" className="text-foreground" />
          </span>
          <span>
            Generated <Timestamp value={data.generatedAt} variant="inline" className="text-foreground" />
          </span>
          <StatePill state={data.state} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card
          title="Payments"
          description="Checkout, payment verification and gateway webhooks, plus orders that hold a gateway payment id but never completed. Degraded when verification success is under 95% (20+ attempts), a signature or amount mismatch occurs, a webhook payment is left unhandled, or an order is stuck."
          state={payments.state}
          reasons={payments.reasons}
          error={payments.error}
        >
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <Stat label="Verify success" value={formatPct(verifyRate)} sub={`${(payments.verify?.total ?? 0).toLocaleString()} verifications`} />
            <Stat label="Webhook success" value={formatPct(webhookRate)} sub={`${(payments.webhook?.total ?? 0).toLocaleString()} webhooks`} />
            <Stat
              label="Stuck orders"
              value={payments.stuckOrders == null ? '—' : payments.stuckOrders.toLocaleString()}
              sub="paid id, not completed"
              tone={payments.stuckOrders ? 'bad' : undefined}
            />
            <Stat label="Abandoned" value={payments.abandonedCheckouts == null ? '—' : payments.abandonedCheckouts.toLocaleString()} />
          </div>
          {payments.stuckOrdersError && <p className="text-xs text-status-warning">Stuck-order check failed: {payments.stuckOrdersError}</p>}
          {stuckByCollection.length > 0 && (
            <MiniTable
              label="Stuck and abandoned orders by collection"
              head={['Collection', 'Stuck', 'Abandoned']}
              rows={stuckByCollection.map((c) => [
                c.error ? `${c.collection} (check failed: ${c.error})` : c.collection,
                <span key="s" className={cn(c.stuck > 0 && 'text-status-danger font-medium')}>{c.stuck.toLocaleString()}</span>,
                c.abandoned.toLocaleString(),
              ])}
            />
          )}
          <PaymentKindBlock label="Verifications" kind={payments.verify} />
          <PaymentKindBlock label="Webhooks" kind={payments.webhook} />
          <PaymentKindBlock label="Checkout starts" kind={payments.init} />
        </Card>

        <Card
          title="Scheduled jobs"
          description="When each scheduled task last succeeded. A task is overdue when its last success is older than twice its schedule interval plus 10 minutes; it is also degraded when its latest run failed."
          state={jobs.state}
          reasons={jobs.reasons}
          error={jobs.error}
          empty="No job runs have been recorded yet. Freshness appears after the first scheduled run following the instrumented deploy."
        >
          <MiniTable
            label="Scheduled job freshness"
            head={['Task', 'Status', 'Last success', 'Last failure']}
            rows={(jobs.tasks ?? []).map((t) => {
              const failedSince =
                !!t.lastFailureAt && (!t.lastSuccessAt || Date.parse(t.lastFailureAt) > Date.parse(t.lastSuccessAt))
              return [
                <div key="t" className="space-y-0.5">
                  <span className="font-medium text-foreground">{t.task}</span>
                  {t.expectedIntervalMinutes ? (
                    <p className="text-[10px] text-muted-foreground">Runs about every {humanDuration(t.expectedIntervalMinutes * 60_000)}</p>
                  ) : null}
                  {failedSince && t.lastError && <p className="text-[10px] text-status-danger break-words whitespace-normal">{t.lastError}</p>}
                </div>,
                t.overdue === true ? (
                  <span key="s" className="text-status-danger font-medium">Overdue</span>
                ) : failedSince ? (
                  <span key="s" className="text-status-warning font-medium">Last run failed</span>
                ) : t.overdue === null ? (
                  <span key="s" className="text-muted-foreground">Unknown</span>
                ) : (
                  <span key="s" className="text-status-success font-medium">On time</span>
                ),
                <Timestamp key="ls" value={t.lastSuccessAt} fallback="Never recorded" />,
                <Timestamp key="lf" value={t.lastFailureAt} fallback="None recorded" className={cn(failedSince && 'text-status-danger')} />,
              ]
            })}
          />
        </Card>

        <Card
          title="Agents"
          description="Agent runs and the tools they call. Degraded when run success is under 90% (10+ runs) or any tool fails more than 20% of the time (10+ calls)."
          state={agents.state}
          reasons={agents.reasons}
          error={agents.error}
        >
          <div className="grid grid-cols-3 gap-2">
            <Stat label="Runs" value={(agents.runs ?? 0).toLocaleString()} />
            <Stat label="Success" value={formatPct(agents.successRate)} />
            <Stat label="p95 duration" value={formatLatency(agents.p95Ms) ?? '—'} />
          </div>
          <SubHeading>Tool calls (busiest first)</SubHeading>
          <MiniTable
            label="Agent tool calls"
            head={['Agent / tool', 'Calls', 'Failed', 'p95']}
            rows={(agents.tools ?? []).slice(0, 12).map((t) => [
              `${t.agent} / ${t.tool}`,
              t.calls.toLocaleString(),
              <Failed key="f" failed={t.failed} rate={safeRate(t.failed, t.calls)} />,
              formatLatency(t.p95Ms) ?? '—',
            ])}
          />
        </Card>

        <Card
          title="AI calls"
          description="Calls to model providers. Degraded when more than 10% fail (20+ calls), and when generation records are dropped for an unknown provider."
          state={ai.state}
          reasons={ai.reasons}
          error={ai.error}
        >
          <div className="grid grid-cols-2 gap-2">
            <Stat label="Calls" value={(ai.total ?? 0).toLocaleString()} />
            <Stat
              label="Failure rate"
              value={formatPct(ai.failureRate)}
              sub={`${(ai.failed ?? 0).toLocaleString()} failed`}
              tone={(ai.failed ?? 0) > 0 && (ai.failureRate ?? 0) > 0.1 ? 'bad' : undefined}
            />
          </div>
          <SubHeading>By provider and model</SubHeading>
          <MiniTable
            label="AI calls by provider and model"
            head={['Provider / model', 'Calls', 'Failed', 'p95', 'Tokens', ...(hasCost ? ['Cost'] : [])]}
            rows={(ai.byProviderModel ?? []).slice(0, 15).map((r) => [
              `${r.provider ?? '?'} / ${r.model ?? '?'}`,
              r.calls.toLocaleString(),
              <Failed key="f" failed={r.failed} rate={r.failureRate} />,
              formatLatency(r.p95Ms) ?? '—',
              formatTokens(r.tokens) ?? '—',
              ...(hasCost ? [r.costUsd !== undefined ? `$${r.costUsd.toFixed(2)}` : '—'] : []),
            ])}
          />
          <SubHeading>By feature</SubHeading>
          <MiniTable
            label="AI calls by feature"
            head={['Feature', 'Calls', 'Failed', 'p95']}
            rows={(ai.byFeature ?? []).slice(0, 15).map((r) => [
              r.feature ? kebabLabel(r.feature) : 'Unlabelled',
              r.calls.toLocaleString(),
              <Failed key="f" failed={r.failed} rate={r.failureRate} />,
              formatLatency(r.p95Ms) ?? '—',
            ])}
          />
          {(ai.rejectedProviderRecords?.length ?? 0) > 0 && (
            <p className="text-xs text-status-warning">
              Dropped for unknown provider: {ai.rejectedProviderRecords!.map((r) => `${r.provider ?? '?'} (${r.count})`).join(', ')}
            </p>
          )}
        </Card>

        <Card
          title="Email"
          description="Email send attempts by category. Degraded when more than 5% fail (20+ attempts)."
          state={email.state}
          reasons={email.reasons}
          error={email.error}
        >
          <div className="grid grid-cols-2 gap-2">
            <Stat label="Attempts" value={(email.total ?? 0).toLocaleString()} />
            <Stat
              label="Failure rate"
              value={formatPct(email.failureRate)}
              sub={`${(email.failed ?? 0).toLocaleString()} failed`}
              tone={(email.failed ?? 0) > 0 && (email.failureRate ?? 0) > 0.05 ? 'bad' : undefined}
            />
          </div>
          <MiniTable
            label="Email by category"
            head={['Category', 'Attempts', 'Failed', 'Last failure']}
            rows={(email.byCategory ?? []).map((c) => [
              kebabLabel(c.category),
              c.attempts.toLocaleString(),
              <Failed key="f" failed={c.failed} rate={safeRate(c.failed, c.attempts)} />,
              <Timestamp key="l" value={c.lastFailAt} fallback="None" variant="inline" className="whitespace-normal" />,
            ])}
          />
        </Card>

        <Card
          title="WhatsApp"
          description="WhatsApp message sends by provider and category. Degraded when more than 10% fail (10+ sends)."
          state={whatsapp.state}
          reasons={whatsapp.reasons}
          error={whatsapp.error}
        >
          <div className="grid grid-cols-2 gap-2">
            <Stat label="Sends" value={(whatsapp.total ?? 0).toLocaleString()} />
            <Stat
              label="Failure rate"
              value={formatPct(whatsapp.failureRate)}
              sub={`${(whatsapp.failed ?? 0).toLocaleString()} failed`}
              tone={(whatsapp.failed ?? 0) > 0 && (whatsapp.failureRate ?? 0) > 0.1 ? 'bad' : undefined}
            />
          </div>
          <MiniTable
            label="WhatsApp by provider and category"
            head={['Provider / category', 'Sends', 'Failed', 'p95']}
            rows={(whatsapp.byCategory ?? []).map((c) => [
              `${c.provider ?? '?'} / ${kebabLabel(c.category)}`,
              c.sends.toLocaleString(),
              <Failed key="f" failed={c.failed} rate={safeRate(c.failed, c.sends)} />,
              formatLatency(c.p95Ms) ?? '—',
            ])}
          />
        </Card>

        <Card
          title="Runtime"
          description="Backend process health per instance. Event-loop delay is the 95th percentile of the sampled p99 values; degraded above 200ms, unhealthy above 1s."
          state={runtime.state}
          reasons={runtime.reasons}
          error={runtime.error}
        >
          <MiniTable
            label="Runtime by instance"
            head={['Instance', 'Event-loop p99', 'Heap avg / max (MB)', 'RSS avg / max (MB)', 'Starts', 'Last sample']}
            rows={(runtime.instances ?? []).map((i) => [
              i.instance,
              <span
                key="e"
                className={cn(
                  (i.eventLoopP99Ms ?? 0) > 1000 ? 'text-status-danger font-medium' : (i.eventLoopP99Ms ?? 0) > 200 && 'text-status-warning font-medium',
                )}
              >
                {formatMs(i.eventLoopP99Ms)}
              </span>,
              `${i.heapUsedMbAvg ?? '—'} / ${i.heapUsedMbMax ?? '—'}`,
              `${i.rssMbAvg ?? '—'} / ${i.rssMbMax ?? '—'}`,
              i.starts !== undefined ? `${i.starts}` : '—',
              <Timestamp key="s" value={i.lastSampleAt} variant="inline" className="whitespace-normal" />,
            ])}
          />
          {runtime.thisProcess && (
            <p className="text-xs text-muted-foreground">
              Process answering this request ({runtime.thisProcess.instance}): up {humanDuration(runtime.thisProcess.uptimeSeconds * 1000)}, started{' '}
              <Timestamp value={runtime.thisProcess.processStartedAt} variant="inline" className="text-foreground" />. More than one start in the
              window means the instance restarted.
            </p>
          )}
        </Card>

        <Card
          title="Web Vitals (p75)"
          description="Real-visitor page performance, sampled from browsers. A metric is only judged once it has 20+ samples, using Google's Core Web Vitals thresholds."
          state={webVitals.state}
          reasons={webVitals.reasons}
          error={webVitals.error}
          empty="No field data yet. It appears once browsers start sending vitals (sampled, so allow some traffic), and a metric needs 20+ samples to be judged."
        >
          <MiniTable
            label="Web vitals by metric"
            head={['Metric', 'Samples', 'p75']}
            rows={(webVitals.metrics ?? []).map((m) => [m.name, m.samples.toLocaleString(), <Rating key="r" name={m.name} samples={m.samples} p75={m.p75} />])}
          />
          <SubHeading>Busiest pages</SubHeading>
          <MiniTable
            label="Web vitals by page"
            head={['Page / metric', 'Samples', 'p75']}
            rows={(webVitals.pages ?? []).slice(0, 15).map((p) => [
              <span key="p" className="font-mono break-all">{p.page}</span>,
              p.samples.toLocaleString(),
              <span key="r" className="inline-flex flex-wrap justify-end gap-x-1">
                <span className="text-muted-foreground">{p.name}</span>
                <Rating name={p.name} samples={p.samples} p75={p.p75} />
              </span>,
            ])}
          />
          <p className="text-xs text-muted-foreground">CLS is unitless; every other value is time.</p>
        </Card>
      </div>
    </div>
  )
}
