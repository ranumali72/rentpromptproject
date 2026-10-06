'use client'
import Link from 'next/link'
import { Crown, GitFork, Heart, ShieldCheck, Swords, Trophy } from 'lucide-react'
import { useAdminTopHunters } from '@/app/hooks/use-analytics'
import { fmtFull, KpiCard, KpiSkeleton, Panel, PanelSkeleton, RankList, userLink, type RankItem } from '../ui'

const byUser = (user?: string): RankItem['meta'] =>
  !user || user === 'Anonymous' ? (
    <>by {user || 'Anonymous'}</>
  ) : (
    <>
      by{' '}
      <Link href={`/users/${user}`} className="hover:text-primary hover:underline">
        {user}
      </Link>
    </>
  )

export function CommunityTab({ stats, range, loading }: { stats: any; range: string; loading: boolean }) {
  const hunters = useAdminTopHunters(range)
  const lb = stats?.leaderboards
  const battles = stats?.inventory?.battles
  const traffic = stats?.traffic

  const huntersItems: RankItem[] = (hunters.data ?? []).map((h: any) => ({
    id: h.id,
    name: h.user_name || 'Unknown',
    user_name: h.user_name,
    value: h.joulesTotalEarned || 0,
    thumbnail: h.profileImage || null,
  }))

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {loading ? (
          <KpiSkeleton count={4} />
        ) : (
          <>
            <KpiCard title="Community posts" value={fmtFull(battles?.total, 0)} sub={`${fmtFull(battles?.approved, 0)} live · ${fmtFull(battles?.pending, 0)} pending`} icon={Swords} accent="text-orange-500" tint="bg-orange-500/10" />
            <KpiCard title="Battle rewards" value={fmtFull(traffic?.battles, 0)} sub="Reward payouts in period" icon={ShieldCheck} accent="text-amber-500" tint="bg-amber-500/10" />
            <KpiCard title="Remix rewards" value={fmtFull(traffic?.remix, 0)} sub="Reward payouts in period" icon={GitFork} accent="text-purple-500" tint="bg-purple-500/10" />
            <KpiCard title="Bounty activity" value={fmtFull(traffic?.bounties, 0)} sub={`${fmtFull(stats?.inventory?.bounties?.total, 0)} bounties total`} icon={Trophy} accent="text-pink-500" tint="bg-pink-500/10" />
          </>
        )}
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
            <Panel title="Top battles" description="Highest voted generations" icon={ShieldCheck} iconClass="text-orange-500" action={{ href: `/dashboard/analytics/admin/view/top-battles?range=${range}`, label: 'See full list' }} bodyClassName="p-0">
              <RankList
                items={lb?.topBattles?.map((b: any) => ({ id: b.id, name: b.name || 'Battle', value: b.value, thumbnail: b.image, meta: byUser(b.user) }))}
                accent="#f97316"
                format={(v) => `${fmtFull(v, 0)} votes`}
                emptyText="No battles have received votes in this period."
              />
            </Panel>
            <Panel title="Top remixes" description="Most engaged community content" icon={GitFork} iconClass="text-purple-500" action={{ href: `/dashboard/analytics/admin/view/top-remixes?range=${range}`, label: 'See full list' }} bodyClassName="p-0">
              <RankList
                items={lb?.topRemixes?.map((b: any) => ({ id: b.id, name: b.name || 'Remix', value: b.value, thumbnail: b.image, meta: byUser(b.user) }))}
                accent="#a855f7"
                format={(v) => `${fmtFull(v, 0)} likes`}
                emptyText="No remixes have been created in this period."
              />
            </Panel>
            <Panel title="Top community earners" description="Rewards from battles & remixes" icon={Crown} iconClass="text-yellow-500" action={{ href: `/dashboard/analytics/admin/view/top-community-earners?range=${range}`, label: 'See full list' }} bodyClassName="p-0">
              <RankList
                items={lb?.topCommunityEarners?.map((u: any) => ({
                  id: u.id,
                  name: u.name,
                  user_name: u.user_name,
                  value: u.value?.amount ?? u.value ?? 0,
                  meta: `${u.value?.battles || 0} wins · ${u.value?.remixes || 0} remixes`,
                }))}
                accent="#eab308"
                coin
                linkFor={userLink}
              />
            </Panel>
          </>
        )}
      </div>

      <Panel title="Top bounty hunters" description="Date-filtered · by coins earned" icon={Heart} iconClass="text-amber-500" bodyClassName="p-0">
        {hunters.isPending ? <div className="h-32 animate-pulse bg-muted/40" /> : <RankList items={huntersItems} accent="#f59e0b" coin linkFor={userLink} emptyText="No hunters in this period" />}
      </Panel>
    </div>
  )
}
