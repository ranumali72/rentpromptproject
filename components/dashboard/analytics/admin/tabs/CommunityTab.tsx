'use client'
import Link from 'next/link'
import { Crown, GitFork, Heart, ShieldCheck, Swords, Trophy } from 'lucide-react'
import { useAdminTopHunters } from '@/app/hooks/use-analytics'
import { dimWhen, ErrorState, fmtFull, isStale, KpiCard, KpiSkeleton, Panel, PanelSkeleton, RankList, userLink, type AdminTabProps, type RankItem } from '../ui'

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

/**
 * Unit of the Top battles / Top remixes values. The server tags them `metric: 'wins' | 'remixRewards'` (reward
 * credits, every range). Untagged (older backend): windowed values are reward credits too, but all-time values are
 * the lifetime vote / like counters on the item, so they are labelled as such.
 */
const communityUnit = (list: any[] | undefined, kind: 'battles' | 'remixes', range: string): { one: string; many: string } => {
  const metric = list?.find((x) => x?.metric)?.metric
  if (metric === 'wins' || (!metric && kind === 'battles' && range !== 'all')) return { one: 'win', many: 'wins' }
  if (metric === 'remixRewards' || (!metric && kind === 'remixes' && range !== 'all')) return { one: 'rewarded remix', many: 'rewarded remixes' }
  return kind === 'battles' ? { one: 'vote', many: 'votes' } : { one: 'like', many: 'likes' }
}
const unitText = (v: number, u: { one: string; many: string }) => `${fmtFull(v, 0)} ${Math.abs(v) === 1 ? u.one : u.many}`

export function CommunityTab({ stats, range, loading, windowLabel, query }: AdminTabProps) {
  const hunters = useAdminTopHunters()
  const lb = stats?.leaderboards
  const battleUnit = communityUnit(lb?.topBattles, 'battles', range)
  const remixUnit = communityUnit(lb?.topRemixes, 'remixes', range)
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
            <KpiCard title="Community posts" value={fmtFull(battles?.total, 0)} sub={`${fmtFull(battles?.approved, 0)} live · ${fmtFull(battles?.pending, 0)} pending`} hint={`Created in the window: ${windowLabel}`} icon={Swords} accent="text-orange-500" tint="bg-orange-500/10" />
            <KpiCard title="Battle rewards" value={fmtFull(traffic?.battles, 0)} sub="Reward payouts (count) in window" hint={windowLabel} icon={ShieldCheck} accent="text-amber-500" tint="bg-amber-500/10" />
            <KpiCard title="Remix rewards" value={fmtFull(traffic?.remix, 0)} sub="Reward payouts (count) in window" hint={windowLabel} icon={GitFork} accent="text-purple-500" tint="bg-purple-500/10" />
            <KpiCard title="Bounty activity" value={fmtFull(traffic?.bounties, 0)} sub={`${fmtFull(stats?.inventory?.bounties?.total, 0)} bounties created in window`} hint={windowLabel} icon={Trophy} accent="text-pink-500" tint="bg-pink-500/10" />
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
            <Panel title="Top battles" description={`Most battle ${battleUnit.many} · ${windowLabel}`} icon={ShieldCheck} iconClass="text-orange-500" action={{ href: `/dashboard/analytics/admin/view/top-battles?${query}`, label: 'See full list' }} bodyClassName="p-0">
              <RankList
                items={lb?.topBattles?.map((b: any) => ({ id: b.id, name: b.name || 'Battle', value: b.value, thumbnail: b.image, meta: byUser(b.user) }))}
                accent="#f97316"
                format={(v) => unitText(v, battleUnit)}
                emptyText="No battle rewards in this window."
              />
            </Panel>
            <Panel title="Top remixes" description={`Most ${remixUnit.many} · ${windowLabel}`} icon={GitFork} iconClass="text-purple-500" action={{ href: `/dashboard/analytics/admin/view/top-remixes?${query}`, label: 'See full list' }} bodyClassName="p-0">
              <RankList
                items={lb?.topRemixes?.map((b: any) => ({ id: b.id, name: b.name || 'Remix', value: b.value, thumbnail: b.image, meta: byUser(b.user) }))}
                accent="#a855f7"
                format={(v) => unitText(v, remixUnit)}
                emptyText="No remix rewards in this window."
              />
            </Panel>
            <Panel title="Top community earners" description={`Coins from battles & remixes · ${windowLabel}`} icon={Crown} iconClass="text-yellow-500" action={{ href: `/dashboard/analytics/admin/view/community-earners?${query}`, label: 'See full list' }} bodyClassName="p-0">
              <RankList
                items={lb?.topCommunityEarners?.map((u: any) => ({
                  id: u.id,
                  name: u.name,
                  user_name: u.user_name,
                  value: u.value?.amount ?? u.value ?? 0,
                  meta: `${u.value?.battles || 0} wins · ${u.value?.remixes || 0} rewarded remixes`,
                }))}
                accent="#eab308"
                coin
                linkFor={userLink} openUser
              />
            </Panel>
          </>
        )}
      </div>

      <Panel title="Top bounty hunters" description={`Coins earned · ${windowLabel}`} icon={Heart} iconClass="text-amber-500" bodyClassName="p-0">
        {hunters.isPending ? (
          <div className="h-32 animate-pulse bg-muted/40" />
        ) : hunters.isError ? (
          <ErrorState text="Could not load bounty hunters." onRetry={() => hunters.refetch()} />
        ) : (
          <div className={dimWhen(isStale(hunters))}>
            <RankList items={huntersItems} accent="#f59e0b" coin linkFor={userLink} openUser emptyText="No hunters in this window" />
          </div>
        )}
      </Panel>
    </div>
  )
}
