'use client'

import { useMemo, useState } from 'react'
import { Banknote, Coins, Gift, Landmark, Percent, ShoppingCart, Trophy, Users } from 'lucide-react'
import { describeRangeLong, type RangeState } from '@/lib/wallet/filters'
import { fmtJoules, fmtKpi, fmtPct, humanize, hasActivity, supplySlices, toChartPoints, type SeriesGranularity } from '@/lib/wallet/format'
import { EmptyState, Panel } from '../admin/ui'
import { useWalletOverview, useWalletSeries } from './api'
import { MovementChart } from './MovementChart'
import { SupplyBreakdown } from './SupplyDonut'
import { WalletHealthCard } from './WalletHealthCard'
import { Amount, BusyRegion, ErrorNote, KpiTile, RankBars, SectionHeader, Segmented, Shimmer } from './ui'

const GRANULARITY_OPTIONS = [
  { id: 'auto', label: 'Auto' },
  { id: 'day', label: 'Day' },
  { id: 'week', label: 'Week' },
  { id: 'month', label: 'Month' },
] as const

type BreakdownKey = 'issued' | 'consumed' | 'commission'
const BREAKDOWN_OPTIONS = [
  { id: 'issued', label: 'Given out' },
  { id: 'consumed', label: 'Spent' },
  { id: 'commission', label: 'Platform earnings' },
] as const

const BREAKDOWN_STYLE: Record<BreakdownKey, { color: string; empty: string }> = {
  issued: { color: '#6366f1', empty: 'Nothing was given out in this period.' },
  consumed: { color: '#f59e0b', empty: 'Nothing was spent in this period.' },
  commission: { color: '#22c55e', empty: 'The platform earned nothing in this period.' },
}

const PANEL_BODY = 'p-3 sm:p-5'
const plural = (n: number, one: string, many: string) => (n === 1 ? one : many)

export function WalletOverviewView({ range, tz, onOpenChecks }: { range: RangeState; tz: string; onOpenChecks?: () => void }) {
  const overview = useWalletOverview(range, tz)
  const [granularity, setGranularity] = useState<SeriesGranularity | 'auto'>('auto')
  const series = useWalletSeries(range, tz, granularity)
  const [breakdown, setBreakdown] = useState<BreakdownKey>('issued')

  const o = overview.data
  const s = series.data
  const points = useMemo(() => toChartPoints(s?.buckets, s?.granularity ?? 'day'), [s])
  const slices = useMemo(() => supplySlices(o?.supply), [o?.supply])
  const rangeText = describeRangeLong(range, tz)

  // The period numbers belong to the PREVIOUS filters while a new range loads (placeholder data): show skeletons, not stale values.
  const periodLoading = !o || overview.isPlaceholderData
  const chartBusy = series.isPlaceholderData

  if (overview.isError && !o) return <ErrorNote error={overview.error} what="the summary" onRetry={() => overview.refetch()} />

  if (o && !o.opened) {
    return (
      <div className="mx-auto max-w-lg rounded-xl border bg-[hsl(var(--card))] p-4 text-center sm:p-8">
        <h3 className="!text-base font-semibold">The wallet isn&apos;t set up yet</h3>
        {o.message && <p className="mt-2 text-sm text-muted-foreground">{o.message}</p>}
        <p className="mt-2 text-sm text-muted-foreground">Ask an engineer to open the platform wallet.</p>
      </div>
    )
  }

  const supply = o?.supply
  const mv = o?.movement
  const breakdownItems = !o
    ? []
    : (breakdown === 'issued' ? o.issuanceByCategory.filter((c) => c.net > 0) : breakdown === 'consumed' ? o.consumptionByCategory.filter((c) => c.net > 0) : o.commissionByCategory.filter((c) => c.net !== 0)).map((c) => ({
        name: ('categoryLabel' in c && c.categoryLabel) || humanize(c.category),
        value: c.net,
      }))

  return (
    <div className="!space-y-3 sm:!space-y-6">
      <WalletHealthCard overview={o} tz={tz} onOpenChecks={onOpenChecks} />

      {/* ── Live snapshot: never depends on the date range ───────────────────────────────────────────────────── */}
      <section className="!space-y-3" aria-label="Right now">
        <SectionHeader title="Right now" note="Live · not affected by the date range" />
        <div className="grid [&.grid]:!grid-cols-[minmax(0,1fr)] [&.grid]:!gap-3 sm:[&.grid]:!grid-cols-2 sm:[&.grid]:!gap-4 lg:[&.grid]:!grid-cols-4">
          <KpiTile icon={Coins} label="All Joules in existence" value={supply?.total ?? 0} meaning="Users + bounties + platform reserve" loading={!o} />
          <KpiTile
            icon={Users}
            label="Held by users"
            value={supply?.outstanding ?? 0}
            meaning="What the platform owes if everyone cashed out"
            extra={supply ? `${fmtKpi(Math.max(0, supply.outstanding - supply.promoLocked))} can be cashed out · ${fmtKpi(supply.promoLocked)} bonus only` : undefined}
            loading={!o}
          />
          <KpiTile
            icon={Trophy}
            label="Held for bounties"
            value={supply?.escrow ?? 0}
            meaning={`${fmtJoules(supply?.escrowedMilestones ?? 0, 0)} ${plural(supply?.escrowedMilestones ?? 0, 'milestone', 'milestones')} waiting to be paid or refunded`}
            loading={!o}
          />
          <KpiTile icon={Landmark} label="Platform reserve" value={supply?.wallet ?? 0} meaning={`${supply ? fmtPct(supply.wallet, supply.total) : '—'} of all Joules · not given out yet`} loading={!o} />
        </div>
        <Panel title="Where all Joules are" bodyClassName={PANEL_BODY}>
          {!o ? <Shimmer className="h-16" /> : slices.length === 0 ? <EmptyState text="No Joules exist yet." className="py-6" /> : <SupplyBreakdown slices={slices} />}
        </Panel>
      </section>

      {/* ── Everything below follows the date range ──────────────────────────────────────────────────────────── */}
      <section className="!space-y-3" aria-label="In the selected period">
        <SectionHeader title="In the selected period" note={rangeText} />
        <div className="grid [&.grid]:!grid-cols-[minmax(0,1fr)] [&.grid]:!gap-3 sm:[&.grid]:!grid-cols-2 sm:[&.grid]:!gap-4 lg:[&.grid]:!grid-cols-4">
          <KpiTile
            icon={Gift}
            label="Given out to users"
            value={mv?.issued ?? 0}
            meaning="Bought or earned in this period"
            extra={mv ? `${fmtKpi(mv.issuedCashFunded)} paid for · ${fmtKpi(mv.issuedFree)} free` : undefined}
            loading={periodLoading}
          />
          <KpiTile icon={ShoppingCart} label="Spent by users" value={mv?.consumed ?? 0} meaning="Used on generations, apps and more" loading={periodLoading} />
          <KpiTile icon={Percent} label="Platform earnings" value={mv?.commission ?? 0} meaning="Commission on usage and sales" loading={periodLoading} />
          <KpiTile icon={Banknote} label="Cashed out" value={mv?.redeemed ?? 0} meaning="Paid out to users as money" loading={periodLoading} />
        </div>
      </section>

      <Panel
        title="How Joules moved"
        description={`${rangeText} · by ${s?.granularity ?? '…'}`}
        bodyClassName={PANEL_BODY}
        right={<Segmented size="sm" label="Chart granularity" value={granularity} options={GRANULARITY_OPTIONS} onChange={(v) => setGranularity(v as SeriesGranularity | 'auto')} />}
      >
        {series.isError && !s ? (
          <ErrorNote error={series.error} what="the chart" onRetry={() => series.refetch()} />
        ) : !s ? (
          <Shimmer className="h-[220px] sm:h-[280px]" />
        ) : (
          <BusyRegion busy={chartBusy}>
            {!hasActivity(points) ? <EmptyState text="No Joules moved in this period." className="h-[200px]" /> : <MovementChart points={points} granularity={s.granularity} />}
            {s.unplottedEntries > 0 && (
              <p role="alert" className="mt-2 text-xs text-amber-400">
                {s.unplottedEntries} entries fall outside the drawn axis, so the chart total is incomplete.
              </p>
            )}
          </BusyRegion>
        )}
      </Panel>

      <div className="grid [&.grid]:!grid-cols-[minmax(0,1fr)] [&.grid]:!gap-3 sm:[&.grid]:!gap-4 lg:[&.grid]:!grid-cols-3">
        <Panel
          className="lg:col-span-2"
          title="Breakdown"
          description={rangeText}
          bodyClassName={PANEL_BODY}
          right={<Segmented size="sm" label="Breakdown of" value={breakdown} options={BREAKDOWN_OPTIONS} onChange={(v) => setBreakdown(v as BreakdownKey)} />}
        >
          {!o ? (
            <Shimmer className="h-40" />
          ) : (
            <BusyRegion busy={overview.isPlaceholderData}>
              <RankBars items={breakdownItems} color={BREAKDOWN_STYLE[breakdown].color} max={6} emptyText={BREAKDOWN_STYLE[breakdown].empty} />
            </BusyRegion>
          )}
        </Panel>

        <Panel title="Biggest balances" description="Users holding the most Joules right now" bodyClassName="p-0">
          {!o ? (
            <Shimmer className="m-3 sm:m-4 h-40" />
          ) : o.topHolders.length === 0 ? (
            <EmptyState text="No user holds any Joules yet." className="h-[140px]" />
          ) : (
            <ol className="divide-y">
              {o.topHolders.slice(0, 5).map((h, i) => (
                <li key={h.id} className="flex items-center justify-between gap-3 px-3 py-2.5 text-sm max-sm:flex-col max-sm:items-stretch max-sm:gap-0.5 sm:px-5">
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="w-5 shrink-0 text-xs tabular-nums text-muted-foreground">{i + 1}</span>
                    <span className="min-w-0 truncate" title={h.email ?? undefined}>
                      {h.name || h.email || h.id}
                    </span>
                  </span>
                  <Amount value={h.balance} className="max-sm:ml-7" />
                </li>
              ))}
            </ol>
          )}
        </Panel>
      </div>
    </div>
  )
}
