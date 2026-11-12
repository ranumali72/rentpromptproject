'use client'
import Link from 'next/link'
import { useState } from 'react'
import { ArrowDownToLine, ArrowUpFromLine, Award, CheckCircle2, Landmark, LineChart, PieChart, Ticket, TrendingUp, Wallet } from 'lucide-react'
import { useAdminCoupons, useAdminTrends } from '@/app/hooks/use-analytics'
import { AdminOrdersTable } from '../../AdminOrdersTable'
import { AdminPayoutsTable } from '../../AdminPayoutsTable'
import { DonutChart, HBarChart, TrendChart } from '../charts'
import { Coin, dimWhen, EmptyState, ErrorState, fmtCompact, fmtFull, isStale, JoulesIssuedKpi, KpiCard, KpiSkeleton, Panel, PanelSkeleton, RankList, userLink, type AdminTabProps } from '../ui'

const humanize = (s: string) => s.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())

export function RevenueTab({ stats, range, loading, windowLabel, query }: AdminTabProps) {
  const [view, setView] = useState<'flow' | 'activity'>('flow')
  const trends = useAdminTrends()
  const coupons = useAdminCoupons()
  const o = stats?.overview
  const lb = stats?.leaderboards

  const feature: { category: string; amount: number }[] = (stats?.featureStats ?? [])
    .filter((f: any) => f.amount > 0)
    .sort((a: any, b: any) => b.amount - a.amount)
  // Sum of the category rows: it is what the donut/bars are drawn from, so they always agree.
  const categorySpend = feature.reduce((a, f) => a + f.amount, 0)
  // Headline = the server's window total (same one the trend chart uses); category sum only as a fallback.
  const totalSpend = trends.data?.totals?.spend ?? categorySpend
  // The spend headline comes from the trends query: dim it while that query still shows another window.
  const trendsStale = isStale(trends)
  const top = feature.slice(0, 7)
  const rest = feature.slice(7).reduce((a, f) => a + f.amount, 0)
  const spendSlices = [...top.map((f) => ({ name: humanize(f.category), value: f.amount })), ...(rest > 0 ? [{ name: 'Other', value: rest }] : [])]

  const coinKpi = (n?: number) => (
    <>
      <span title={`${fmtFull(n, 2)} J`}>{fmtCompact(n)}</span>
      <Coin className="h-4 w-4" />
    </>
  )

  const paid = o?.paid
  const inrKpi = (n?: number) => <span title={`₹${fmtFull(n, 2)}`}>₹{fmtCompact(n)}</span>

  const summary = coupons.data?.summary
  const couponRows: any[] = Array.isArray(coupons.data?.docs) ? coupons.data.docs : []

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {loading ? (
          <KpiSkeleton count={4} />
        ) : (
          <>
            <JoulesIssuedKpi overview={o} windowLabel={windowLabel} />
            <div className={dimWhen(trendsStale)}>
              <KpiCard title="Coins spent" value={coinKpi(totalSpend)} sub={`${feature.length} spend categories`} hint={windowLabel} icon={ArrowUpFromLine} accent="text-amber-500" tint="bg-amber-500/10" />
            </div>
            <KpiCard title="Creator payouts (Joules)" value={coinKpi(o?.totalWithdrawn)} sub="Joules paid out · completed requests" hint={`${windowLabel}. Payouts COMPLETED in the period, net of any later reversal, in Joules (withdrawn from the Joule balance, not rupees). The list it opens shows payout REQUESTS by the date they were made, in every status, so its total can differ.`} icon={Landmark} accent="text-orange-500" tint="bg-orange-500/10" href={`/dashboard/analytics/admin/view/payouts?${query}`} />
            <KpiCard title="Wallet liability" value={coinKpi(o?.systemLiability)} sub="Held in user wallets right now (not window-based)" icon={Wallet} accent="text-rose-500" tint="bg-rose-500/10" />
          </>
        )}
      </div>

      {!loading && paid && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <KpiCard title="Joules sold (₹)" value={inrKpi(paid.baseInr)} sub="Joule top-ups only · base price · completed orders" hint={`${windowLabel}. Course, workshop, card product, AI-app and game-plan payments are not in these four cards.`} icon={Wallet} accent="text-emerald-500" tint="bg-emerald-500/10" />
          <KpiCard title="GST charged" value={inrKpi(paid.gstInr)} sub="Tax collected on top of base price" hint={windowLabel} icon={Landmark} accent="text-sky-500" tint="bg-sky-500/10" />
          <KpiCard title="Gateway charges" value={inrKpi(paid.gatewayFeeInr)} sub="Payment gateway fee charged to customers" hint={windowLabel} icon={ArrowUpFromLine} accent="text-amber-500" tint="bg-amber-500/10" />
          <KpiCard title="Total charged" value={inrKpi(paid.totalInr)} sub="Joule top-ups · base + GST + gateway" hint={`${windowLabel}. Joule top-up orders only. Older orders without a stored base price are in this total but not split into base / GST / gateway.`} icon={ArrowDownToLine} accent="text-primary" tint="bg-primary/10" />
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel
          className="lg:col-span-2"
          title="Money flow"
          description={`${windowLabel} · ${trends.data?.granularity === 'month' ? 'monthly' : 'daily'} buckets`}
          icon={LineChart}
          iconClass="text-emerald-500"
          right={
            <div className="flex gap-1 rounded-lg bg-muted p-0.5">
              {([['flow', 'Purchased vs spent'], ['activity', 'Orders & actions']] as const).map(([id, label]) => (
                <button
                  key={id}
                  onClick={() => setView(id)}
                  className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${view === id ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
                >
                  {label}
                </button>
              ))}
            </div>
          }
        >
          {trends.isPending ? (
            <div className="h-[260px] animate-pulse rounded-lg bg-muted/50" />
          ) : trends.isError ? (
            <ErrorState text="Could not load the money flow." onRetry={() => trends.refetch()} className="h-[260px]" />
          ) : (
            <TrendChart
              points={trends.data?.points}
              granularity={trends.data?.granularity ?? 'day'}
              from={trends.data?.window?.from}
              to={trends.data?.window?.to}
              dim={trendsStale}
              series={
                view === 'flow'
                  ? [
                      { key: 'gmv', label: 'Joules credited (incl. bonus)', color: '#22c55e', digits: 2 },
                      { key: 'spend', label: 'Coins spent', color: '#f59e0b', digits: 2 },
                    ]
                  : [
                      { key: 'orders', label: 'Orders', color: '#06b6d4' },
                      { key: 'actions', label: 'Platform actions', color: '#a855f7' },
                    ]
              }
            />
          )}
        </Panel>

        <Panel title="Where coins are spent" description={`Share of coins spent · ${windowLabel}`} icon={PieChart} iconClass="text-amber-500">
          {loading ? <div className="h-[220px] animate-pulse rounded-lg bg-muted/50" /> : <DonutChart data={spendSlices} centerValue={fmtCompact(categorySpend)} centerTitle={`${fmtFull(categorySpend, 2)} J`} centerLabel="coins spent" height={180} stacked />}
        </Panel>
      </div>

      <Panel title="Spend by category" description={`Top categories by coins spent · ${windowLabel}`} icon={TrendingUp} iconClass="text-amber-500">
        {loading ? <div className="h-[220px] animate-pulse rounded-lg bg-muted/50" /> : <HBarChart data={top.map((f) => ({ name: humanize(f.category), value: f.amount }))} color="#f59e0b" valueLabel="Coins" digits={2} />}
      </Panel>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {loading ? (
          <>
            <PanelSkeleton />
            <PanelSkeleton />
            <PanelSkeleton />
            <PanelSkeleton />
          </>
        ) : (
          <>
            <Panel title="Top purchasers" description={`Joules credited by coin orders (incl. bonus) · ${windowLabel}`} icon={Wallet} iconClass="text-emerald-500" action={{ href: `/dashboard/analytics/admin/view/top-purchasers?${query}` }} bodyClassName="p-0">
              <RankList items={lb?.topPurchasers} accent="#22c55e" prefix="+" coin linkFor={userLink} openUser />
            </Panel>
            <Panel title="Top spenders" description={`Coins spent · ${windowLabel}`} icon={TrendingUp} iconClass="text-red-500" action={{ href: `/dashboard/analytics/admin/view/top-spenders?${query}` }} bodyClassName="p-0">
              <RankList items={lb?.topSpenders} accent="#ef4444" prefix="-" coin linkFor={userLink} openUser />
            </Panel>
            <Panel title="Top creators" description={`Coins earned from content sales · ${windowLabel}`} icon={Award} iconClass="text-purple-500" action={{ href: `/dashboard/analytics/admin/view/top-creators?${query}` }} bodyClassName="p-0">
              <RankList items={lb?.topCreators} accent="#a855f7" prefix="+" coin linkFor={userLink} openUser />
            </Panel>
            <Panel title="Top payees" description={`Most Joules withdrawn · ${windowLabel}`} icon={Landmark} iconClass="text-orange-500" bodyClassName="p-0">
              <RankList items={lb?.topPayees} accent="#f97316" coin linkFor={userLink} openUser />
            </Panel>
          </>
        )}
      </div>

      <Panel
        title="Coupons & discounts"
        description={
          summary && !coupons.isError
            ? `${windowLabel}: ${fmtFull(summary.totalRedemptions, 0)} redemptions · ₹${fmtFull(summary.totalDiscountGiven, 2)} (INR) discount given · ${fmtFull(summary.activeCoupons, 0)} coupons live now (all time, not window-based)`
            : `Recent coupons and their usage · ${windowLabel}`
        }
        icon={Ticket}
        iconClass="text-pink-500"
        action={{ href: `/dashboard/analytics/admin/view/coupons?${query}`, label: 'See full list' }}
        bodyClassName="p-0 overflow-x-auto"
      >
        {coupons.isPending ? (
          <div className="h-32 animate-pulse bg-muted/40" />
        ) : coupons.isError ? (
          <ErrorState text="Could not load coupons." onRetry={() => coupons.refetch()} />
        ) : couponRows.length === 0 ? (
          <EmptyState text="No coupons created yet." />
        ) : (
          <table className={`w-full min-w-[640px] text-sm ${dimWhen(isStale(coupons))}`}>
            <thead className="bg-muted/40 text-[10px] uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-4 py-2 text-left font-medium">Code</th>
                <th className="px-4 py-2 text-left font-medium">Category</th>
                <th className="px-4 py-2 text-center font-medium">Status</th>
                <th className="px-4 py-2 text-center font-medium">Discount</th>
                <th className="px-4 py-2 text-center font-medium">Redemptions</th>
                <th className="px-4 py-2 text-right font-medium">Discount given</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {couponRows.map((c: any) => (
                <tr key={c.id} className="transition-colors hover:bg-muted/40">
                  <td className="px-4 py-2.5 font-mono font-semibold">{c.code}</td>
                  <td className="px-4 py-2.5 capitalize text-muted-foreground">{c.appliesTo === 'joules' ? 'Joule purchase' : c.appliesTo || 'Legacy'}</td>
                  <td className="px-4 py-2.5 text-center">
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                        c.status === 'active' ? 'text-emerald-600' : c.status === 'expired' ? 'text-muted-foreground' : c.status === 'scheduled' ? 'text-blue-600' : 'text-red-500'
                      }`}
                    >
                      {c.status === 'active' && <CheckCircle2 className="h-3 w-3" />}
                      <span className="capitalize">{c.status}</span>
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-center">{c.discountType === 'percentage' ? `${c.discountValue}%` : `₹${c.discountValue}`}</td>
                  <td className="px-4 py-2.5 text-center font-semibold text-blue-600">{(c.redemptions || 0).toLocaleString()}</td>
                  <td className="px-4 py-2.5 text-right font-semibold text-green-600">₹{(c.discountGiven || 0).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Panel>

      <AdminOrdersTable isWidget={true} dateRange={range} key={`orders-${query}`} />
      <AdminPayoutsTable isWidget={true} dateRange={range} key={`payouts-${query}`} />
    </div>
  )
}
