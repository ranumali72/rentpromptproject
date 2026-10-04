'use client'

import { useMemo, useState } from 'react'
import { ArrowDownToLine, ArrowUpFromLine, Banknote, CheckCircle2, Coins, Gauge, Landmark, LineChart, Lock, Percent, PieChart, ShieldAlert, ShieldCheck, Snowflake, Trophy, Wallet } from 'lucide-react'
import { describeRange, type RangeState } from '@/lib/wallet/filters'
import { fmtAge, fmtCompact, fmtDateTime, fmtJoules, fmtPct, fmtSigned, humanize, SERIES_OPTIONS, chartGranularity, hasActivity, sumPoints, supplySlices, toChartPoints, type SeriesGranularity } from '@/lib/wallet/format';
import { HBarChart, TrendChart } from '../admin/charts'
import { SupplyDonut } from './SupplyDonut'
import { Coin, EmptyState, KpiCard, KpiSkeleton, Panel } from '../admin/ui'
import { useReconciliations, useWalletOverview, useWalletSeries } from './api'
import { Amount, ErrorNote, Segmented, Shimmer, StatusPill, type Tone } from './ui'

const coin = (n: number) => (
  <>
    <span title={`${fmtJoules(n, 6)} Joules`}>{fmtCompact(n)}</span>
    <Coin className="h-4 w-4" />
  </>
)

const GRANULARITY_OPTIONS = [
  { id: 'auto', label: 'Auto' },
  { id: 'day', label: 'Day' },
  { id: 'week', label: 'Week' },
  { id: 'month', label: 'Month' },
] as const

/** The nightly check is "overdue" after 36 h (a missed night plus slack). */
const CHECK_OVERDUE_MS = 36 * 3_600_000
/** A live snapshot is not a locked reading, so tiny differences under traffic are noise; a whole Joule is not. */
const LIVE_GAP_TOLERANCE = 1
const asOfMs = (asOf: string | undefined) => asOf ?? new Date(0).toISOString()

function HealthCard({ title, tone, icon: Icon, headline, detail }: { title: string; tone: Tone; icon: typeof ShieldCheck; headline: string; detail?: string }) {
  const ring = { ok: 'border-emerald-500/30', warn: 'border-amber-500/40', bad: 'border-red-500/40', info: 'border-indigo-500/30', muted: 'border-border' }[tone]
  return (
    <div className={`min-w-0 rounded-xl border bg-card p-3 shadow-sm sm:p-4 ${ring}`}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{title}</p>
        <Icon className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
      </div>
      <div className="mt-2">
        <StatusPill tone={tone} icon={tone === 'ok' ? CheckCircle2 : undefined}>
          {headline}
        </StatusPill>
      </div>
      {detail && <p className="mt-2 break-words text-xs text-muted-foreground">{detail}</p>}
    </div>
  )
}

export function WalletOverviewView({ range, tz }: { range: RangeState; tz: string }) {
  const overview = useWalletOverview(range, tz)
  const [granularity, setGranularity] = useState<SeriesGranularity | 'auto'>('auto')
  const series = useWalletSeries(range, tz, granularity)
  const recon = useReconciliations(range, tz)
  const [shown, setShown] = useState<string[]>(['issued', 'consumed'])

  const o = overview.data
  const s = series.data
  const points = useMemo(() => toChartPoints(s?.buckets, s?.granularity ?? 'day'), [s])
  const totals = useMemo(() => sumPoints(points), [points])
  const slices = useMemo(() => supplySlices(o?.supply), [o?.supply])
  const rangeText = describeRange(range)

  if (overview.isError && !o) return <ErrorNote error={overview.error} what="the wallet overview" onRetry={() => overview.refetch()} />

  if (o && !o.opened) {
    return (
      <Panel title="The platform wallet has not been opened" icon={ShieldAlert} iconClass="text-amber-500">
        <p className="text-sm text-muted-foreground">{o.message}</p>
      </Panel>
    )
  }

  const r = o?.reconciliation
  // "Balanced" is only believable if the check is recent AND today's live totals agree with it. A stored result five
  // weeks old, or a live snapshot that is visibly off, must not be shown as a green tick.
  const checkAgeMs = r?.lastRunAt ? new Date(asOfMs(o?.asOf)).getTime() - new Date(r.lastRunAt).getTime() : null
  const overdue = r?.status === 'balanced' && checkAgeMs !== null && checkAgeMs > CHECK_OVERDUE_MS
  const liveGap = o ? o.supply.unaccounted : 0
  const liveOff = Math.abs(liveGap) >= LIVE_GAP_TOLERANCE
  const booksHeadline = !r
    ? ''
    : r.status === 'drift'
      ? `Unexplained gap ${fmtSigned(r.gap, 6)} J`
      : r.status === 'error'
        ? 'Last check failed'
        : r.status === 'never_run'
          ? 'Not checked yet'
          : liveOff
            ? `Live totals off by ${fmtSigned(liveGap, 2)} J`
            : overdue
              ? 'Check overdue'
              : 'Balanced'
  const reconTone: Tone = !r
    ? 'muted'
    : r.status === 'drift'
      ? 'bad'
      : r.status === 'error'
        ? 'warn'
        : r.status === 'never_run'
          ? 'muted'
          : liveOff
            ? 'bad'
            : overdue
              ? 'warn'
              : 'ok'
  const outbox = o?.outbox
  const cap = o?.issuanceCap

  return (
    <div className="space-y-6">
      {/* ── Health first: a problem here should never need scrolling to find ─────────────────────────────────── */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4" role="group" aria-label="Wallet health">
        {!o ? (
          Array.from({ length: 4 }).map((_, i) => <Shimmer key={i} className="h-28" />)
        ) : (
          <>
            <HealthCard
              title="Books"
              icon={reconTone === 'bad' || reconTone === 'warn' ? ShieldAlert : ShieldCheck}
              tone={reconTone}
              headline={booksHeadline}
              detail={
                (liveOff ? `Wallet + user balances + escrow differ from total supply by ${fmtSigned(liveGap, 6)} J right now. ` : '') +
                (r!.lastRunAt
                  ? `Last nightly check ${fmtDateTime(r!.lastRunAt, tz)}${overdue ? ' — it should run every night' : ''}${r!.passes && r!.passes > 1 ? ` · confirmed over ${r!.passes} readings` : ''}`
                  : 'The check runs every night at 04:00.')
              }
            />
            <HealthCard
              title="In flight"
              icon={Gauge}
              tone={outbox!.count === 0 ? 'ok' : outbox!.stalled ? 'bad' : 'info'}
              headline={outbox!.count === 0 ? 'Everything recorded' : outbox!.stalled ? `${outbox!.count} stalled` : `${outbox!.count} being recorded`}
              detail={
                outbox!.count === 0
                  ? 'No movement is waiting to reach the ledger.'
                  : `Net ${fmtSigned(outbox!.net, 6)} J · oldest ${fmtAge(outbox!.oldestAgeSeconds)}${outbox!.stalled ? ' — the sweeper is behind' : ''}`
              }
            />
            <HealthCard
              title="Wallet"
              icon={o.walletStatus === 'frozen' ? Snowflake : Wallet}
              tone={o.walletStatus === 'frozen' ? 'warn' : 'ok'}
              headline={o.walletStatus === 'frozen' ? 'Frozen' : 'Active'}
              detail={o.walletStatus === 'frozen' ? 'Free issuance, admin grants and mints are blocked. Paid purchases and spending continue.' : 'Opened ' + fmtDateTime(o.openedAt, tz)}
            />
            <HealthCard
              title="Issuance cap"
              icon={Lock}
              tone={!cap!.enabled ? 'muted' : (cap!.utilizationPct ?? 0) >= 90 ? 'bad' : (cap!.utilizationPct ?? 0) >= 75 ? 'warn' : 'ok'}
              headline={!cap!.enabled ? 'No cap set' : `${cap!.utilizationPct ?? 0}% used`}
              detail={!cap!.enabled ? 'Set one in the platform-wallet record to limit admin grants.' : `${fmtJoules(cap!.issuedToDate, 0)} of ${fmtJoules(cap!.cap, 0)} Joules issued`}
            />
          </>
        )}
      </div>

      {/* ── Headline numbers ────────────────────────────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {!o ? (
          <KpiSkeleton count={8} />
        ) : (
          <>
            <KpiCard title="Total supply" value={coin(o.supply.total)} sub="Every Joule that exists" icon={Coins} accent="text-indigo-500" tint="bg-indigo-500/10" hint="Wallet + held by users + in escrow" />
            <KpiCard title="Held by users" value={coin(o.supply.outstanding)} sub={`${fmtJoules(o.supply.holders, 0)} holders · ${fmtCompact(o.supply.promoLocked)} promo-locked`} icon={Wallet} accent="text-emerald-500" tint="bg-emerald-500/10" hint="What the platform owes if everyone cashed out" />
            <KpiCard title="In escrow" value={coin(o.supply.escrow)} sub={`${o.supply.escrowedMilestones} milestones held`} icon={Lock} accent="text-amber-500" tint="bg-amber-500/10" />
            <KpiCard title="Unissued" value={coin(o.supply.wallet)} sub={fmtPct(o.supply.wallet, o.supply.total) + ' of supply'} icon={Landmark} accent="text-sky-500" tint="bg-sky-500/10" hint="Still in the platform wallet" />
            <KpiCard title="Issued" value={coin(o.movement.issued)} sub={`${fmtCompact(o.movement.issuedCashFunded)} paid · ${fmtCompact(o.movement.issuedFree)} free`} icon={ArrowDownToLine} accent="text-indigo-500" tint="bg-indigo-500/10" hint={rangeText} />
            <KpiCard title="Consumed" value={coin(o.movement.consumed)} sub="Spent on services" icon={ArrowUpFromLine} accent="text-amber-500" tint="bg-amber-500/10" hint={rangeText} />
            <KpiCard title="Commission" value={coin(o.movement.commission)} sub="Platform earnings" icon={Percent} accent="text-emerald-500" tint="bg-emerald-500/10" hint={rangeText} />
            <KpiCard title="Redeemed" value={coin(o.movement.redeemed)} sub="Cashed out for money" icon={Banknote} accent="text-red-500" tint="bg-red-500/10" hint={rangeText} />
          </>
        )}
      </div>

      {/* ── Movement over time + where the Joules are ──────────────────────────────────────────────────────── */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Panel
          className="lg:col-span-2"
          title="Movement over time"
          description={`${rangeText} · by ${s?.granularity ?? '…'}`}
          icon={LineChart}
          iconClass="text-indigo-500"
          right={<Segmented size="sm" label="Chart granularity" value={granularity} options={GRANULARITY_OPTIONS} onChange={(v) => setGranularity(v as SeriesGranularity | 'auto')} />}
        >
          <div className="mb-3 flex flex-wrap gap-1.5" role="group" aria-label="Series shown">
            {SERIES_OPTIONS.map((opt) => {
              const on = shown.includes(opt.key)
              return (
                <button
                  key={opt.key}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setShown((cur) => (on ? (cur.length > 1 ? cur.filter((k) => k !== opt.key) : cur) : [...cur, opt.key]))}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-colors ${on ? 'bg-background font-medium shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
                >
                  <span className="h-2 w-2 rounded-full" style={{ background: opt.color, opacity: on ? 1 : 0.35 }} aria-hidden />
                  {opt.label}
                  {on && <span className="tabular-nums text-muted-foreground">{fmtCompact(totals[opt.key])}</span>}
                </button>
              )
            })}
          </div>
          {series.isError && !s ? (
            <ErrorNote error={series.error} what="the chart" onRetry={() => series.refetch()} />
          ) : !s ? (
            <Shimmer className="h-[260px]" />
          ) : !hasActivity(points) ? (
            <EmptyState text="No movement in this period" className="h-[200px]" />
          ) : (
            <TrendChart points={points as any} granularity={chartGranularity(s.granularity)} series={SERIES_OPTIONS.filter((x) => shown.includes(x.key))} />
          )}
          {s && s.unplottedEntries > 0 && (
            <p role="alert" className="mt-2 text-xs text-amber-400">
              {s.unplottedEntries} entries fall outside the drawn axis, so the chart total is incomplete.
            </p>
          )}
        </Panel>

        <Panel title="Where the Joules are" description="Share of total supply right now" icon={PieChart} iconClass="text-amber-500">
          {!o ? <Shimmer className="h-[220px]" /> : slices.length === 0 ? <EmptyState text="Nothing in circulation yet" className="h-[200px]" /> : <SupplyDonut slices={slices} centerValue={fmtCompact(o.supply.total)} />}
        </Panel>
      </div>

      {/* ── Breakdowns ─────────────────────────────────────────────────────────────────────────────────────── */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Panel title="Issued by source" description={rangeText} icon={ArrowDownToLine} iconClass="text-indigo-500">
          {!o ? <Shimmer className="h-40" /> : <HBarChart data={o.issuanceByCategory.filter((c) => c.net > 0).map((c) => ({ name: c.categoryLabel ?? humanize(c.category), value: c.net }))} color="#6366f1" valueLabel="Issued" />}
        </Panel>
        <Panel title="Consumed by service" description={rangeText} icon={ArrowUpFromLine} iconClass="text-amber-500">
          {!o ? <Shimmer className="h-40" /> : <HBarChart data={o.consumptionByCategory.filter((c) => c.net > 0).map((c) => ({ name: c.categoryLabel ?? humanize(c.category), value: c.net }))} color="#f59e0b" valueLabel="Consumed" />}
        </Panel>
        <Panel title="Commission by source" description={`${rangeText} · net of refunds`} icon={Percent} iconClass="text-emerald-500" className="md:col-span-2 xl:col-span-1">
          {!o ? <Shimmer className="h-40" /> : <HBarChart data={o.commissionByCategory.filter((c) => c.net !== 0).map((c) => ({ name: humanize(c.category), value: c.net }))} color="#22c55e" valueLabel="Commission" />}
        </Panel>
      </div>

      {/* ── Reconciliation history + top holders ───────────────────────────────────────────────────────────── */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Panel
          className="lg:col-span-2"
          title="Nightly check history"
          description={recon.data ? `${recon.data.summary.balanced} balanced · ${recon.data.summary.drift} drift · ${recon.data.summary.errors} failed` : rangeText}
          icon={ShieldCheck}
          iconClass="text-emerald-500"
          right={recon.data && recon.data.summary.currentProblemStreak > 0 ? <StatusPill tone="bad">{recon.data.summary.currentProblemStreak} night(s) with a problem</StatusPill> : undefined}
        >
          {recon.isError && !recon.data ? (
            <ErrorNote error={recon.error} what="the check history" onRetry={() => recon.refetch()} />
          ) : !recon.data ? (
            <Shimmer className="h-40" />
          ) : recon.data.runs.length === 0 ? (
            <EmptyState text="The nightly check has not run in this period" className="h-[140px]" />
          ) : (
            <>
              <ul className="divide-y rounded-lg border" aria-label="Recent nightly checks">
                {recon.data.runs.slice(0, 8).map((run) => (
                  <li key={run.runAt} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-3 py-2 text-sm">
                    <span className="min-w-0 truncate text-muted-foreground">{fmtDateTime(run.runAt, tz)}</span>
                    <span className="flex flex-wrap items-center gap-2">
                      <StatusPill tone={run.status === 'balanced' ? 'ok' : run.status === 'drift' ? 'bad' : 'warn'}>{run.status === 'balanced' ? 'Balanced' : run.status === 'drift' ? `Gap ${fmtSigned(run.gap, 6)}` : 'Failed'}</StatusPill>
                      {run.pendingCount > 0 && <StatusPill tone={run.outboxStalled ? 'bad' : 'info'}>{run.pendingCount} in flight</StatusPill>}
                      <span className="hidden text-xs text-muted-foreground sm:inline">{run.passes} reading{run.passes === 1 ? '' : 's'}</span>
                    </span>
                  </li>
                ))}
              </ul>
              {recon.data.truncated && <p className="mt-2 text-xs text-muted-foreground">Showing the most recent {recon.data.runs.length} checks.</p>}
            </>
          )}
        </Panel>

        <Panel title="Largest balances" description="Who the platform owes the most" icon={Trophy} iconClass="text-purple-500" bodyClassName="p-0">
          {!o ? (
            <Shimmer className="m-4 h-40" />
          ) : o.topHolders.length === 0 ? (
            <EmptyState text="No balances yet" className="h-[140px]" />
          ) : (
            <ol className="divide-y">
              {o.topHolders.map((h, i) => (
                <li key={h.id} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="w-5 shrink-0 text-xs tabular-nums text-muted-foreground">{i + 1}</span>
                    <span className="min-w-0 truncate" title={h.email}>{h.name || h.email}</span>
                  </span>
                  <Amount value={h.balance} />
                </li>
              ))}
            </ol>
          )}
        </Panel>
      </div>
    </div>
  )
}
