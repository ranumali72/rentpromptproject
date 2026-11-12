'use client'
import { useState } from 'react'
import Link from 'next/link'
import {
  Activity,
  AlertTriangle,
  BookOpen,
  Box,
  CheckCircle2,
  Gift,
  GraduationCap,
  Image as ImageIcon,
  Landmark,
  Layers,
  LineChart,
  MessageSquare,
  Swords,
  Trophy,
  Users,
  Video,
  Wallet,
  Zap,
} from 'lucide-react'
import { useAdminTrends } from '@/app/hooks/use-analytics'
import { ColumnChart, StatusStackedBars, TrendChart, type StatusRow } from '../charts'
import {
  Coin,
  ErrorState,
  fmtCompact,
  fmtFull,
  KpiCard,
  KpiSkeleton,
  Panel,
  PanelSkeleton,
  isStale,
  JoulesIssuedKpi,
  pct,
  RankList,
  userLink,
  type AdminTabProps,
} from '../ui'

export const INVENTORY_META: { key: string; label: string; icon: any }[] = [
  { key: 'products', label: 'Assets', icon: Layers },
  { key: 'rapps', label: 'AI Apps', icon: Zap },
  { key: 'prompts', label: 'Prompts', icon: BookOpen },
  { key: 'courses', label: 'Courses', icon: GraduationCap },
  { key: 'workshops', label: 'Workshops', icon: Video },
  { key: 'battles', label: 'Battles & Remixes', icon: Swords },
  { key: 'blogs', label: 'Blogs', icon: ImageIcon },
  { key: 'models', label: 'Models', icon: Box },
  { key: 'bounties', label: 'Bounties', icon: Gift },
]

export const inventoryRows = (inventory: any): StatusRow[] =>
  INVENTORY_META.map(({ key, label }) => {
    const c = inventory?.[key] ?? {}
    return {
      name: label,
      approved: c.approved ?? 0,
      pending: c.pending ?? 0,
      denied: c.denied ?? 0,
      completed: c.completed ?? 0,
      expired: c.expired ?? 0,
    }
  })

const METRICS = [
  // Trend `gmv` = Joules credited by completed coin orders, bonus/coupon Joules included (not money).
  { id: 'gmv', label: 'Joules credited', color: '#22c55e', digits: 2 },
  { id: 'signups', label: 'New signups', color: '#6366f1', digits: 0 },
  { id: 'spend', label: 'Coins spent', color: '#f59e0b', digits: 2 },
  { id: 'orders', label: 'Orders', color: '#06b6d4', digits: 0 },
] as const

export function OverviewTab({ stats, range, loading, windowLabel, query }: AdminTabProps) {
  const [metric, setMetric] = useState<(typeof METRICS)[number]['id']>('gmv')
  const trends = useAdminTrends()
  const o = stats?.overview
  const lb = stats?.leaderboards
  const m = METRICS.find((x) => x.id === metric)!
  const guestsApprox = Boolean(o?.activeBreakdown?.guestsNote)
  // Server-named fields first; the *30d names are what older backends still send.
  const activeUsers = o?.activeUsers ?? o?.activeUsers30d

  // Everything waiting on a moderator. Prefer the backend's all-time backlog (`attention`): the
  // inventory counts only include items created inside the selected range, so they would hide an
  // old submission that is still pending. Fall back to them only if the backlog is unavailable.
  const backlog = stats?.attention
  const attention = INVENTORY_META.map(({ key, label, icon }) => ({
    key,
    label,
    icon,
    pending: backlog ? (backlog[key] ?? 0) : (stats?.inventory?.[key]?.pending ?? 0),
  }))
    .filter((a) => a.pending > 0)
    .sort((a, b) => b.pending - a.pending)
  const openInquiries: number = backlog
    ? (backlog.openInquiries ?? 0)
    : (o?.recentQueries ?? []).filter((q: any) => q.status === 'open' || !q.status).length

  const traffic = stats?.traffic
  const trafficData = traffic
    ? [
        { name: 'App runs', value: traffic.rapps },
        { name: 'Assets', value: traffic.products },
        { name: 'Prompts', value: traffic.prompts },
        { name: 'Courses', value: traffic.courses },
        { name: 'Workshops', value: traffic.workshops },
        { name: 'Bounties', value: traffic.bounties },
        { name: 'Battles', value: traffic.battles },
        { name: 'Remixes', value: traffic.remix },
      ]
    : []

  return (
    <div className="space-y-6">
      {/* KPI strip */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {loading ? (
          <KpiSkeleton count={6} />
        ) : (
          <>
            <KpiCard
              title={range === 'all' ? 'Total users' : 'New users'}
              value={fmtFull(o?.totalUsers, 0)}
              sub={`${pct(o?.verifiedUsers ?? 0, o?.totalUsers ?? 0)} verified · ${fmtFull(o?.verifiedUsers, 0)}`}
              hint={`${range === 'all' ? 'All registered accounts' : `Accounts created in the window: ${windowLabel}`} (${o?.staffExcluded ? 'staff accounts excluded' : 'staff included'}).`}
              icon={Users}
              accent="text-indigo-500"
              tint="bg-indigo-500/10"
            />
            {/* Registered accounts only: guests are reported beside the number, never inside it. Not the same
                definition as "Active customers" under Users & growth (first-party site visits). Staff wording follows
                the backend's `staffExcluded` flag (older backends included staff and send no flag). */}
            <KpiCard
              title="Active accounts"
              value={fmtFull(activeUsers, 0)}
              sub={`Registered · +${fmtFull(o?.activeBreakdown?.guests, 0)} guest visitors${guestsApprox ? ' (approx.)' : ''} not included`}
              icon={Activity}
              accent="text-sky-500"
              tint="bg-sky-500/10"
              hint={`${windowLabel}. Registered accounts (${o?.staffExcluded ? 'staff excluded' : 'staff included'}) that logged in or had a coin transaction in the window. Guest visitors (unique anonymous view fingerprints) are shown separately and are not part of this number${guestsApprox ? ` (approx.: ${o.activeBreakdown.guestsNote})` : ''}.`}
            />
            <JoulesIssuedKpi overview={o} windowLabel={windowLabel} />
            <KpiCard
              title="Creator payouts (Joules)"
              value={<><span title={`${fmtFull(o?.totalWithdrawn, 2)} J`}>{fmtCompact(o?.totalWithdrawn)}</span><Coin className="h-4 w-4" /></>}
              sub="Joules paid out · completed requests"
              hint={`${windowLabel}. Payouts COMPLETED in the period, net of any later reversal, in Joules (withdrawn from the Joule balance, not rupees). The list it opens shows payout REQUESTS by the date they were made, in every status, so its total can differ.`}
              icon={Landmark}
              accent="text-orange-500"
              tint="bg-orange-500/10"
              href={`/dashboard/analytics/admin/view/payouts?${query}`}
            />
            <KpiCard
              title="Wallet liability"
              value={<><span title={fmtFull(o?.systemLiability, 2)}>{fmtCompact(o?.systemLiability)}</span><Coin className="h-4 w-4" /></>}
              sub="Coins users hold right now (not window-based)"
              icon={Wallet}
              accent="text-rose-500"
              tint="bg-rose-500/10"
              hint="Sum of positive coin balances of customer accounts (admin and enterprise-admin wallets and negative balances left out) — what the platform owes users. The Wallet tab's 'circulation' counts every account, so the two differ by design."
            />
            <KpiCard
              title="Platform actions"
              value={<span title={fmtFull(o?.platformActions, 0)}>{fmtCompact(o?.platformActions)}</span>}
              sub="Generations + purchases"
              hint={windowLabel}
              icon={Zap}
              accent="text-violet-500"
              tint="bg-violet-500/10"
            />
          </>
        )}
      </div>

      {/* Trend + needs attention */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Panel
          className="lg:col-span-2"
          title="Platform trend"
          description={`${windowLabel} · ${trends.data?.granularity === 'month' ? 'monthly' : 'daily'} buckets`}
          icon={LineChart}
          iconClass="text-emerald-500"
          right={
            <div className="flex flex-wrap justify-end gap-1 rounded-lg bg-muted p-0.5">
              {METRICS.map((x) => (
                <button
                  key={x.id}
                  onClick={() => setMetric(x.id)}
                  className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
                    metric === x.id ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {x.label}
                </button>
              ))}
            </div>
          }
        >
          {trends.isPending ? (
            <div className="h-[340px] animate-pulse rounded-lg bg-muted/50" />
          ) : trends.isError ? (
            <ErrorState text="Could not load the trend." onRetry={() => trends.refetch()} className="h-[260px]" />
          ) : (
            <TrendChart
              points={trends.data?.points}
              granularity={trends.data?.granularity ?? 'day'}
              series={[{ key: m.id, label: m.label, color: m.color, digits: m.digits }]}
              from={trends.data?.window?.from}
              to={trends.data?.window?.to}
              dim={isStale(trends)}
              height={340}
            />
          )}
        </Panel>

        <Panel title="Needs attention" description={backlog ? 'Waiting on a moderator · all time (not window-based)' : `Waiting on a moderator · created in ${windowLabel}`} icon={AlertTriangle} iconClass="text-amber-500" bodyClassName="p-0">
          {loading ? (
            <div className="h-48 animate-pulse bg-muted/40" />
          ) : attention.length === 0 && openInquiries === 0 ? (
            <div className="flex flex-col items-center gap-2 py-10 text-sm text-muted-foreground">
              <CheckCircle2 className="h-5 w-5 text-emerald-500" /> Nothing pending — all clear.
            </div>
          ) : (
            <ul className="divide-y">
              {attention.map((a) => (
                <li key={a.key} className="flex items-center justify-between gap-3 px-4 py-2.5">
                  <span className="flex items-center gap-2 text-sm">
                    <a.icon className="h-4 w-4 text-muted-foreground" /> {a.label}
                  </span>
                  <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-xs font-semibold tabular-nums text-amber-600 dark:text-amber-400">
                    {a.pending.toLocaleString()} pending
                  </span>
                </li>
              ))}
              {openInquiries > 0 && (
                <li>
                  <Link
                    href={`/dashboard/analytics/admin/view/contact-queries?${query}`}
                    className="flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-muted/40"
                  >
                    <span className="flex items-center gap-2 text-sm">
                      <MessageSquare className="h-4 w-4 text-muted-foreground" /> Open inquiries
                    </span>
                    <span className="rounded-full bg-blue-500/15 px-2 py-0.5 text-xs font-semibold tabular-nums text-blue-600 dark:text-blue-400">
                      {openInquiries} open
                    </span>
                  </Link>
                </li>
              )}
            </ul>
          )}
        </Panel>
      </div>

      {/* Inventory health + traffic */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Panel
          className="lg:col-span-2"
          title="Content inventory health"
          description={`Items created in the window · ${windowLabel}`}
          icon={Layers}
          iconClass="text-purple-500"
        >
          {loading ? <div className="h-[340px] animate-pulse rounded-lg bg-muted/50" /> : <StatusStackedBars rows={inventoryRows(stats?.inventory)} />}
        </Panel>
        <Panel title="Activity by channel" description={windowLabel} icon={Activity} iconClass="text-sky-500">
          {loading ? <div className="h-[220px] animate-pulse rounded-lg bg-muted/50" /> : <ColumnChart data={trafficData} height={300} />}
        </Panel>
      </div>

      {/* Top performers snapshot */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {loading ? (
          <>
            <PanelSkeleton />
            <PanelSkeleton />
            <PanelSkeleton />
          </>
        ) : (
          <>
            <Panel title="Top creators" description={`Coins earned · ${windowLabel}`} icon={Trophy} iconClass="text-purple-500" action={{ href: `/dashboard/analytics/admin/view/top-creators?${query}` }} bodyClassName="p-0">
              <RankList items={lb?.topCreators} accent="#a855f7" prefix="+" coin linkFor={userLink} openUser />
            </Panel>
            <Panel title="Top purchasers" description={`Joules credited by coin orders (incl. bonus) · ${windowLabel}`} icon={Wallet} iconClass="text-emerald-500" action={{ href: `/dashboard/analytics/admin/view/top-purchasers?${query}` }} bodyClassName="p-0">
              <RankList items={lb?.topPurchasers} accent="#22c55e" prefix="+" coin linkFor={userLink} openUser />
            </Panel>
            <Panel title="Top apps" description={`By runs · ${windowLabel}`} icon={Zap} iconClass="text-blue-500" action={{ href: `/dashboard/analytics/admin/view/top-apps?${query}` }} bodyClassName="p-0">
              <RankList
                items={lb?.topApps?.map((a: any) => ({
                  id: a.id,
                  name: a.name,
                  value: a.value,
                  thumbnail: a.thumbnail,
                  meta: `${fmtFull(a.views, 0)} views · ${fmtFull(a.earnings, 0)} J earned`,
                }))}
                accent="#3b82f6"
                format={(v) => `${fmtFull(v, 0)} runs`}
                linkFor={(r) => {
                  const a = lb?.topApps?.find((x: any) => x.id === r.id)
                  return a?.slug ? `/ai-apps/${a.slug}` : null
                }}
              />
            </Panel>
          </>
        )}
      </div>
    </div>
  )
}
