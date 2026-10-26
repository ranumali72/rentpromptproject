'use client'
import { Activity, CalendarClock, Compass, Fingerprint, Flag, LineChart, LogOut, Route, ShieldQuestion } from 'lucide-react'
import { dayInTz, formatDay } from '@/app/hooks/use-analytics'
import { DonutChart, TrendChart } from '../../charts'
import { EmptyState, fmtCompact, fmtFull, Panel, RankList } from '../../ui'
import { CATEGORY_META } from '../activityDisplay'
import type { AdminUserDetail } from '../activityTypes'
import { prettyRoute } from '../usersTable'
import { DropOffList } from './DropOffList'
import { Heatmap } from './Heatmap'
import { IdentityPanel } from './IdentityPanel'
import { MilestoneStepper } from './MilestoneStepper'
import { SessionPaths } from './SessionPaths'

const SERIES = [
  { key: 'events', label: 'Events', color: '#6366f1' },
  { key: 'runs', label: 'AI runs', color: '#8b5cf6' },
]

export function OverviewTab({ detail, onViewEvent }: { detail: AdminUserDetail; onViewEvent: (eventId: string) => void }) {
  const { last30, navigation: nav, dropOff } = detail
  const guest = detail.actorType === 'guest'
  const tz = last30.tz
  const untracked = detail.totals.events === 0
  const points = last30.points
  const donut = detail.categories.map((c) => ({ name: CATEGORY_META[c.category].label, value: c.count, color: CATEGORY_META[c.category].color }))
  const total = detail.categories.reduce((a, c) => a + c.count, 0)

  return (
    <div className="space-y-4">
      <Panel title="Journey" icon={Flag} iconClass="text-indigo-500">
        <MilestoneStepper milestones={detail.milestones} guest={guest} tz={tz} verified={detail.profile.verified} trackingSince={detail.trackingSince} />
      </Panel>

      {dropOff.reasons.length > 0 && (
        <Panel title="Why they may have left" description={detail.daysInactive !== null ? `Last seen ${detail.daysInactive} ${detail.daysInactive === 1 ? 'day' : 'days'} ago` : undefined} icon={ShieldQuestion} iconClass="text-amber-500">
          <DropOffList reasons={dropOff.reasons} onViewEvent={onViewEvent} />
        </Panel>
      )}

      {untracked ? (
        <Panel title="Activity" icon={Activity}>
          <EmptyState text={`No tracked activity yet${detail.trackingSince ? ` — tracking started ${formatDay(dayInTz(detail.trackingSince, tz))}` : ''}`} />
        </Panel>
      ) : (
        <>
          <Panel title="Last 30 days" description={`Daily activity · ${tz}`} icon={LineChart} iconClass="text-indigo-500">
            <TrendChart points={points} granularity="day" from={points[0]?.date} to={points[points.length - 1]?.date} series={SERIES} height={200} />
          </Panel>

          <div className="grid gap-4 md:grid-cols-2">
            <Panel title="What they do" description="Events by area, last 90 days" icon={Compass} iconClass="text-violet-500">
              <DonutChart stacked height={150} centerValue={fmtCompact(total)} centerLabel="events" data={donut} />
            </Panel>
            <Panel title="When they are active" description="Last 90 days" icon={CalendarClock} iconClass="text-sky-500">
              <Heatmap cells={detail.heatmap.cells} tz={detail.heatmap.tz} />
            </Panel>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Panel title="Top pages" icon={Route} iconClass="text-emerald-500" bodyClassName="p-0">
              <RankList
                items={nav.topRoutes.map((r) => ({ id: r.route, name: prettyRoute(r.route), value: r.views, meta: r.avgDwellMs > 0 ? `avg ${fmtFull(r.avgDwellMs / 1000, 0)}s on page` : undefined }))}
                accent="#10b981"
                format={(v) => `${fmtFull(v, 0)} views`}
                emptyText="No page views yet"
              />
            </Panel>
            <Panel title="Where they leave" icon={LogOut} iconClass="text-rose-500" bodyClassName="p-0">
              <RankList items={nav.exitRoutes.map((r) => ({ id: r.route, name: prettyRoute(r.route), value: r.count }))} accent="#f43f5e" format={(v) => `${fmtFull(v, 0)} exits`} emptyText="No exits recorded" />
            </Panel>
          </div>

          <Panel title="Recent sessions" icon={Activity} iconClass="text-primary">
            <SessionPaths sessions={detail.sessions} tz={tz} />
          </Panel>
        </>
      )}

      <Panel title="Identity & acquisition" icon={Fingerprint} iconClass="text-slate-500">
        <IdentityPanel detail={detail} tz={tz} />
      </Panel>
    </div>
  )
}
