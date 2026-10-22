'use client'
import { Activity, Cpu, Gamepad2, Globe, LineChart, ShieldCheck, UserPlus, Users } from 'lucide-react'
import { useAdminTrends } from '@/app/hooks/use-analytics'
import { DonutChart, TrendChart } from '../charts'
import { fmtFull, KpiCard, KpiSkeleton, Panel, PanelSkeleton, pct, RankList, userLink, type AdminTabProps } from '../ui'

export function GrowthTab({ stats, range, loading, windowLabel, query }: AdminTabProps) {
  const trends = useAdminTrends()
  const o = stats?.overview
  const lb = stats?.leaderboards
  const total = o?.totalUsers ?? 0
  const verified = o?.verifiedUsers ?? 0
  const ab = o?.activeBreakdown
  // Server's unverified count when it sends one; otherwise the plain difference (never clamped, so a data mismatch stays visible).
  const unverified = o?.onboarded?.unverified ?? o?.unverifiedUsers ?? total - verified
  const guestsApprox = Boolean(ab?.guestsNote)
  // Server total (same window + zone as the chart); never re-sum points client-side.
  const newSignups = trends.data?.totals?.signups ?? 0

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {loading ? (
          <KpiSkeleton count={4} />
        ) : (
          <>
            <KpiCard title={range === 'all' ? 'Total users' : 'New users'} value={fmtFull(total, 0)} sub={range === 'all' ? 'All registered accounts' : `Signed up · ${windowLabel}`} icon={Users} accent="text-indigo-500" tint="bg-indigo-500/10" />
            <KpiCard title="Verified" value={fmtFull(verified, 0)} sub={`${pct(verified, total)} of users · ${fmtFull(unverified, 0)} unverified`} icon={ShieldCheck} accent="text-emerald-500" tint="bg-emerald-500/10" />
            <KpiCard title="Active registered" value={fmtFull(ab?.registered, 0)} sub="Logged in or transacted" hint={windowLabel} icon={Activity} accent="text-sky-500" tint="bg-sky-500/10" />
            <KpiCard title={guestsApprox ? 'Guest visitors (approx.)' : 'Guest visitors'} value={fmtFull(ab?.guests, 0)} sub="Unique anonymous fingerprints" icon={Globe} accent="text-violet-500" tint="bg-violet-500/10" hint={ab?.guestsNote ?? windowLabel} />
          </>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel
          className="lg:col-span-2"
          title="Signups over time"
          description={`${windowLabel} · ${fmtFull(newSignups, 0)} new accounts`}
          icon={LineChart}
          iconClass="text-indigo-500"
        >
          {trends.isPending ? (
            <div className="h-[330px] animate-pulse rounded-lg bg-muted/50" />
          ) : (
            <TrendChart points={trends.data?.points} granularity={trends.data?.granularity ?? 'day'} from={trends.data?.window?.from} to={trends.data?.window?.to} dim={trends.isPlaceholderData} series={[{ key: 'signups', label: 'New signups', color: '#6366f1' }]} height={330} />
          )}
        </Panel>

        <div className="grid gap-4">
          <Panel title="Verification" icon={ShieldCheck} iconClass="text-emerald-500">
            {loading ? (
              <div className="h-[140px] animate-pulse rounded-lg bg-muted/50" />
            ) : (
              <DonutChart
                height={140}
                centerValue={pct(verified, total)}
                centerLabel="verified"
                data={[
                  { name: 'Verified', value: verified, color: '#22c55e' },
                  { name: 'Unverified', value: unverified, color: '#94a3b8' },
                ]}
              />
            )}
          </Panel>
          <Panel title="Active audience" description={windowLabel} icon={UserPlus} iconClass="text-sky-500">
            {loading ? (
              <div className="h-[140px] animate-pulse rounded-lg bg-muted/50" />
            ) : (
              <DonutChart
                height={140}
                centerValue={fmtFull((ab?.registered ?? 0) + (ab?.guests ?? 0), 0)}
                centerLabel="active"
                data={[
                  { name: 'Registered', value: ab?.registered ?? 0, color: '#0ea5e9' },
                  { name: guestsApprox ? 'Guests (approx.)' : 'Guests', value: ab?.guests ?? 0, color: '#a855f7' },
                ]}
              />
            )}
          </Panel>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {loading ? (
          <>
            <PanelSkeleton />
            <PanelSkeleton />
            <PanelSkeleton />
          </>
        ) : (
          <>
            <Panel title="Top referrers" description={`Referral earnings (coins) · ${windowLabel}`} icon={Users} iconClass="text-emerald-500" action={{ href: `/dashboard/analytics/admin/view/top-referrers?${query}` }} bodyClassName="p-0">
              <RankList
                items={lb?.topReferrers?.map((u: any) => ({ ...u, meta: u.referredCount > 0 ? `${u.referredCount} referrals` : undefined }))}
                accent="#10b981"
                prefix="+"
                coin
                linkFor={userLink}
              />
            </Panel>
            <Panel title="Heaviest app users" description={`Most generations · ${windowLabel}`} icon={Cpu} iconClass="text-blue-500" bodyClassName="p-0">
              <RankList items={lb?.topAppRunners} accent="#3b82f6" format={(v) => `${fmtFull(v, 0)} runs`} linkFor={userLink} />
            </Panel>
            <Panel title="Top gamers" description={`Game reward coins · ${windowLabel}`} icon={Gamepad2} iconClass="text-pink-500" action={{ href: `/dashboard/analytics/admin/view/top-gamers?${query}` }} bodyClassName="p-0">
              <RankList items={lb?.topGamers} accent="#ec4899" prefix="+" coin linkFor={userLink} />
            </Panel>
          </>
        )}
      </div>
    </div>
  )
}
