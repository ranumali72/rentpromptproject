'use client'
import { Activity, Cpu, Gamepad2, Gift, Globe, LineChart, ShieldCheck, UserPlus, Users } from 'lucide-react'
import { useAdminReferralOffers, useAdminTrends, useUrlParams } from '@/app/hooks/use-analytics'
import { DonutChart, TrendChart } from '../charts'
import { USERS_SECTION_ID, UsersSection } from '../users/UsersSection'
import { useAdminUsers } from '@/app/hooks/use-admin-users'
import { defaultUsersState, toUsersUrlState, withValidSort, type UsersState, type VerifiedFilter } from '../users/usersTable'
import { dimWhen, ErrorState, fmtFull, isStale, KpiCard, KpiSkeleton, Panel, PanelSkeleton, pct, RankList, userLink, type AdminTabProps } from '../ui'

export function GrowthTab({ stats, range, loading, windowLabel, query }: AdminTabProps) {
  const trends = useAdminTrends()
  const offers = useAdminReferralOffers()
  const os = offers.data?.summary
  const o = stats?.overview
  const lb = stats?.leaderboards
  const total = o?.totalUsers ?? 0
  const verified = o?.verifiedUsers ?? 0
  // Server's unverified count when it sends one; otherwise the plain difference (never clamped, so a data mismatch stays visible).
  const unverified = o?.onboarded?.unverified ?? o?.unverifiedUsers ?? total - verified
  // Server total (same window + zone as the chart); never re-sum points client-side. Unknown (loading / failed) is
  // never shown as "0 new accounts".
  const newSignups: number | null = trends.isError ? null : (trends.data?.totals?.signups ?? null)

  // The cards open the list of the people they count: same window, newest first, filtered by verification.
  const { setParams } = useUrlParams()
  const windowed = range !== 'all'
  const showList = (state: UsersState) => {
    setParams({ ...toUsersUrlState(withValidSort(state), windowed), user: null, utab: null })
    document.getElementById(USERS_SECTION_ID)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  // Customers only: the Total / New users card excludes staff, so the list it opens must too.
  const showUsers = (verified: VerifiedFilter) => showList({ ...defaultUsersState('users', windowed), verified, role: 'customers' })

  // Active people come from the SAME source as the list they open (first-party activity, staff excluded), so the
  // number on the card is the number of rows behind it.
  const activeUsersState: UsersState = { ...defaultUsersState('users', windowed), scope: 'active', sort: 'lastSeen', role: 'customers' }
  const activeGuestsState: UsersState = { ...defaultUsersState('guests', windowed), scope: 'active' }
  const activeUsers = useAdminUsers(activeUsersState, null, 10)
  const activeGuests = useAdminUsers(activeGuestsState, null, 10)
  const countOf = (q: typeof activeUsers): { n: number | null; label: string } => {
    const t = q.data?.total
    return t ? { n: t.value, label: `${fmtFull(t.value, 0)}${t.capped ? '+' : ''}` } : { n: null, label: q.isError ? '—' : '…' }
  }
  const usersCount = countOf(activeUsers)
  const guestsCount = countOf(activeGuests)
  const since = activeUsers.data?.trackingSince ?? activeGuests.data?.trackingSince
  const trackedHint = since ? `First-party activity tracking since ${new Date(since).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}` : windowLabel
  const listLabel = windowed ? `the people who signed up · ${windowLabel}` : 'all registered accounts'

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {loading ? (
          <KpiSkeleton count={4} />
        ) : (
          <>
            <KpiCard title={range === 'all' ? 'Total users' : 'New users'} value={fmtFull(total, 0)} sub={range === 'all' ? 'All registered accounts' : `Signed up · ${windowLabel}`} icon={Users} accent="text-indigo-500" tint="bg-indigo-500/10" onClick={() => showUsers('all')} actionLabel={`List ${listLabel}`} hint="Click to list them" />
            <KpiCard title="Verified" value={fmtFull(verified, 0)} sub={`${pct(verified, total)} of users · ${fmtFull(unverified, 0)} unverified`} icon={ShieldCheck} accent="text-emerald-500" tint="bg-emerald-500/10" onClick={() => showUsers('yes')} actionLabel={`List the verified ones among ${listLabel}`} hint="Click to list them" />
            <div className={dimWhen(isStale(activeUsers))}>
              <KpiCard title="Active customers" value={usersCount.label} sub={`Signed in and seen on the site · ${windowLabel} · no staff`} hint={`${trackedHint}. Signed-in customer accounts (staff excluded) seen on the site in the window. Differs from "Active accounts" on Overview, which counts logins and coin transactions.`} icon={Activity} accent="text-sky-500" tint="bg-sky-500/10" onClick={() => showList(activeUsersState)} actionLabel={`List active users · ${windowLabel}`} />
            </div>
            <div className={dimWhen(isStale(activeGuests))}>
              <KpiCard title="Guest visitors" value={guestsCount.label} sub={`Not signed in · ${windowLabel}`} hint={`${trackedHint}. Counts visitors who allowed analytics cookies.`} icon={Globe} accent="text-violet-500" tint="bg-violet-500/10" onClick={() => showList(activeGuestsState)} actionLabel={`List guest visitors · ${windowLabel}`} />
            </div>
          </>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel
          className="lg:col-span-2"
          title="Signups over time"
          description={newSignups === null ? windowLabel : `${windowLabel} · ${fmtFull(newSignups, 0)} new accounts`}
          icon={LineChart}
          iconClass="text-indigo-500"
        >
          {trends.isPending ? (
            <div className="h-[330px] animate-pulse rounded-lg bg-muted/50" />
          ) : trends.isError ? (
            <ErrorState text="Could not load signups." onRetry={() => trends.refetch()} className="h-[330px]" />
          ) : (
            <TrendChart points={trends.data?.points} granularity={trends.data?.granularity ?? 'day'} from={trends.data?.window?.from} to={trends.data?.window?.to} dim={isStale(trends)} series={[{ key: 'signups', label: 'New signups', color: '#6366f1' }]} height={330} />
          )}
        </Panel>

        <div className="grid gap-4">
          <Panel title="Verification" icon={ShieldCheck} iconClass="text-emerald-500">
            {loading ? (
              <div className="h-[140px] animate-pulse rounded-lg bg-muted/50" />
            ) : (
              <>
              <DonutChart
                height={140}
                centerValue={pct(verified, total)}
                centerLabel="verified"
                data={[
                  { name: 'Verified', value: verified, color: '#22c55e' },
                  { name: 'Unverified', value: unverified, color: '#94a3b8' },
                ]}
              />
              <div className="mt-2 flex justify-center gap-4 text-xs">
                <button type="button" onClick={() => showUsers('yes')} className="text-muted-foreground underline-offset-2 hover:text-foreground hover:underline">
                  List verified
                </button>
                <button type="button" onClick={() => showUsers('no')} className="text-muted-foreground underline-offset-2 hover:text-foreground hover:underline">
                  List unverified
                </button>
              </div>
              </>
            )}
          </Panel>
          <Panel title="Active audience" description={windowLabel} icon={UserPlus} iconClass="text-sky-500">
            {activeUsers.isError || activeGuests.isError ? (
              <ErrorState text="Could not load active visitors." onRetry={() => { activeUsers.refetch(); activeGuests.refetch() }} className="h-[140px] py-0" />
            ) : usersCount.n === null || guestsCount.n === null ? (
              <div className="h-[140px] animate-pulse rounded-lg bg-muted/50" />
            ) : (
              <div className={dimWhen(isStale(activeUsers) || isStale(activeGuests))}>
              <DonutChart
                height={140}
                centerValue={fmtFull(usersCount.n + guestsCount.n, 0)}
                centerLabel="active"
                data={[
                  { name: 'Signed-in users', value: usersCount.n, color: '#0ea5e9' },
                  { name: 'Guests', value: guestsCount.n, color: '#a855f7' },
                ]}
              />
              </div>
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
                linkFor={userLink} openUser
              />
            </Panel>
            <Panel title="Heaviest app users" description={`Most generations · ${windowLabel}`} icon={Cpu} iconClass="text-blue-500" bodyClassName="p-0">
              <RankList items={lb?.topAppRunners} accent="#3b82f6" format={(v) => `${fmtFull(v, 0)} runs`} linkFor={userLink} openUser />
            </Panel>
            <Panel title="Top gamers" description={`Joules credited from game rewards · ${windowLabel}`} icon={Gamepad2} iconClass="text-pink-500" action={{ href: `/dashboard/analytics/admin/view/top-gamers?${query}` }} bodyClassName="p-0">
              <RankList items={lb?.topGamers} accent="#ec4899" prefix="+" coin linkFor={userLink} openUser />
            </Panel>
          </>
        )}
      </div>

      <Panel
        title="Referral offers"
        description={
          os && !offers.isError
            ? `${windowLabel} · ${os.liveOffers} live · ${fmtFull(os.newUsers, 0)} new users · ${fmtFull(os.totalJoules, 0)} Joules given · ${fmtFull(os.purchasers, 0)} became buyers (₹${(os.revenueInr || 0).toLocaleString()})`
            : `Extra benefits on partner referral codes · ${windowLabel}`
        }
        icon={Gift}
        iconClass="text-emerald-600"
        action={{ href: `/dashboard/analytics/admin/view/referral-offers?${query}`, label: 'See full report' }}
        bodyClassName="p-0"
      >
        {offers.isPending ? (
          <div className="h-32 animate-pulse bg-muted/40" />
        ) : offers.isError ? (
          <ErrorState text="Could not load referral offers." onRetry={() => offers.refetch()} />
        ) : (
          <div className={dimWhen(isStale(offers))}>
          <RankList
            items={offers.data?.offers.map((x) => ({
              id: x.id,
              name: x.name,
              value: x.period.totalJoules,
              meta: `${x.partner.name} · ${x.period.newUsers} new users · ${x.outcomes.purchasers} buyers · ₹${(x.outcomes.revenueInr || 0).toLocaleString()}`,
            }))}
            accent="#059669"
            format={(v) => `${fmtFull(v, 0)} J given`}
            emptyText="No referral offers yet. Create one in the admin panel under Referral Offers."
          />
          </div>
        )}
      </Panel>

      <UsersSection windowLabel={windowLabel} />
    </div>
  )
}
