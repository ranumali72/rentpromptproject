'use client'
import Link from 'next/link'
import { useState } from 'react'
import { ArrowDownToLine, ArrowUpFromLine, Award, CheckCircle2, Landmark, LineChart, PieChart, Ticket, TrendingUp, Wallet } from 'lucide-react'
import { useAdminCoupons, useAdminTrends } from '@/app/hooks/use-analytics'
import { AdminOrdersTable } from '../../AdminOrdersTable'
import { AdminPayoutsTable } from '../../AdminPayoutsTable'
import { DonutChart, HBarChart, TrendChart } from '../charts'
import { Coin, EmptyState, fmtCompact, fmtFull, KpiCard, KpiSkeleton, Panel, PanelSkeleton, rangeLabel, RankList, userLink } from '../ui'

const humanize = (s: string) => s.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())

export function RevenueTab({ stats, range, loading }: { stats: any; range: string; loading: boolean }) {
  const [view, setView] = useState<'flow' | 'activity'>('flow')
  const trends = useAdminTrends(range)
  const coupons = useAdminCoupons(range)
  const o = stats?.overview
  const lb = stats?.leaderboards

  const feature: { category: string; amount: number }[] = (stats?.featureStats ?? [])
    .filter((f: any) => f.amount > 0)
    .sort((a: any, b: any) => b.amount - a.amount)
  const totalSpend = feature.reduce((a, f) => a + f.amount, 0)
  const top = feature.slice(0, 7)
  const rest = feature.slice(7).reduce((a, f) => a + f.amount, 0)
  const spendSlices = [...top.map((f) => ({ name: humanize(f.category), value: f.amount })), ...(rest > 0 ? [{ name: 'Other', value: rest }] : [])]

  const coinKpi = (n?: number) => (
    <>
      <span title={fmtFull(n, 2)}>{fmtCompact(n)}</span>
      <Coin className="h-4 w-4" />
    </>
  )

  const summary = coupons.data?.summary
  const couponRows: any[] = Array.isArray(coupons.data?.docs) ? coupons.data.docs : []

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {loading ? (
          <KpiSkeleton count={4} />
        ) : (
          <>
            <KpiCard title="Coins purchased" value={coinKpi(o?.gmv30d)} sub="Money in · completed orders" icon={ArrowDownToLine} accent="text-emerald-500" tint="bg-emerald-500/10" />
            <KpiCard title="Coins spent" value={coinKpi(totalSpend)} sub={`${feature.length} spend categories`} icon={ArrowUpFromLine} accent="text-amber-500" tint="bg-amber-500/10" />
            <KpiCard title="Creator payouts" value={coinKpi(o?.totalWithdrawn)} sub="Completed requests" icon={Landmark} accent="text-orange-500" tint="bg-orange-500/10" href="/dashboard/analytics/admin/view/payouts" />
            <KpiCard title="Wallet liability" value={coinKpi(o?.systemLiability)} sub="Held in user wallets" icon={Wallet} accent="text-rose-500" tint="bg-rose-500/10" />
          </>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel
          className="lg:col-span-2"
          title="Money flow"
          description={`${rangeLabel(range)} · ${trends.data?.granularity === 'month' ? 'monthly' : 'daily'}`}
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
          ) : (
            <TrendChart
              points={trends.data?.points}
              granularity={trends.data?.granularity ?? 'day'}
              series={
                view === 'flow'
                  ? [
                      { key: 'gmv', label: 'Coins purchased', color: '#22c55e' },
                      { key: 'spend', label: 'Coins spent', color: '#f59e0b' },
                    ]
                  : [
                      { key: 'orders', label: 'Orders', color: '#06b6d4' },
                      { key: 'actions', label: 'Platform actions', color: '#a855f7' },
                    ]
              }
            />
          )}
        </Panel>

        <Panel title="Where coins are spent" description="Share of total spend" icon={PieChart} iconClass="text-amber-500">
          {loading ? <div className="h-[220px] animate-pulse rounded-lg bg-muted/50" /> : <DonutChart data={spendSlices} centerValue={fmtCompact(totalSpend)} centerLabel="coins spent" height={180} />}
        </Panel>
      </div>

      <Panel title="Spend by category" description="Top categories by coins spent" icon={TrendingUp} iconClass="text-amber-500">
        {loading ? <div className="h-[220px] animate-pulse rounded-lg bg-muted/50" /> : <HBarChart data={top.map((f) => ({ name: humanize(f.category), value: f.amount }))} color="#f59e0b" valueLabel="Coins" />}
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
            <Panel title="Top purchasers" description="Coins purchased" icon={Wallet} iconClass="text-emerald-500" action={{ href: `/dashboard/analytics/admin/view/top-purchasers?range=${range}` }} bodyClassName="p-0">
              <RankList items={lb?.topPurchasers} accent="#22c55e" prefix="+" coin linkFor={userLink} />
            </Panel>
            <Panel title="Top spenders" description="Coins spent" icon={TrendingUp} iconClass="text-red-500" action={{ href: `/dashboard/analytics/admin/view/admin-users-spenders?range=${range}` }} bodyClassName="p-0">
              <RankList items={lb?.topSpenders} accent="#ef4444" prefix="-" coin linkFor={userLink} />
            </Panel>
            <Panel title="Top creators" description="Earnings from content sales" icon={Award} iconClass="text-purple-500" action={{ href: `/dashboard/analytics/admin/view/top-creators?range=${range}` }} bodyClassName="p-0">
              <RankList items={lb?.topCreators} accent="#a855f7" prefix="+" coin linkFor={userLink} />
            </Panel>
            <Panel title="Top payees" description="Withdrawn the most" icon={Landmark} iconClass="text-orange-500" bodyClassName="p-0">
              <RankList items={lb?.topPayees} accent="#f97316" coin linkFor={userLink} />
            </Panel>
          </>
        )}
      </div>

      <Panel
        title="Coupons & discounts"
        description={
          summary
            ? `${summary.activeCoupons} active · ${summary.totalRedemptions} redemptions · ₹${(summary.totalDiscountGiven || 0).toLocaleString()} given`
            : 'Recent coupons and their usage'
        }
        icon={Ticket}
        iconClass="text-pink-500"
        action={{ href: `/dashboard/analytics/admin/view/coupons?range=${range}`, label: 'See full list' }}
        bodyClassName="p-0 overflow-x-auto"
      >
        {coupons.isPending ? (
          <div className="h-32 animate-pulse bg-muted/40" />
        ) : couponRows.length === 0 ? (
          <EmptyState text="No coupons created yet." />
        ) : (
          <table className="w-full min-w-[640px] text-sm">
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

      <AdminOrdersTable isWidget={true} dateRange={range} key={`orders-${range}`} />
      <AdminPayoutsTable isWidget={true} dateRange={range} key={`payouts-${range}`} />
    </div>
  )
}
