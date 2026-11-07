'use client'
import { BarChart3, Cpu, LineChart } from 'lucide-react'
import { useAnalyticsFilter } from '@/app/hooks/use-analytics'
import { useAdminUserInsights } from '@/app/hooks/use-admin-users'
import { HBarChart, TrendChart } from '../../charts'
import { EmptyState, fmtCompact, fmtFull, Panel } from '../../ui'
import { labelize } from '../usersTable'
import { MiniStat, QueryBoundary } from './shared'

const SERIES = [
  { key: 'runs', label: 'Runs', color: '#8b5cf6' },
  { key: 'fails', label: 'Failed', color: '#ef4444' },
]

export function UsageTab({ userRef }: { userRef: string }) {
  const { tz } = useAnalyticsFilter()
  const query = useAdminUserInsights(userRef, 'usage')
  return (
    <QueryBoundary query={query}>
      {(u) => {
        const runs = u.bySurface.reduce((a, s) => a + s.runs, 0)
        const fails = u.bySurface.reduce((a, s) => a + s.fails, 0)
        const joules = u.bySurface.reduce((a, s) => a + s.costJoules, 0)
        if (runs === 0 && u.runsByDay.length === 0) return <EmptyState text="No AI runs in this period" />
        return (
          <div className="space-y-4">
            <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <MiniStat label="Runs" value={fmtFull(runs, 0)} />
              {/* `runs` counts successful runs only, so the share is fails / (runs + fails): the server's failRate. */}
              <MiniStat label="Failed" value={runs + fails ? `${fmtFull(fails, 0)} (${fmtFull((u.failRate ?? fails / (runs + fails)) * 100, 1)}%)` : '—'} title="Share of attempted runs that failed" />
              <MiniStat label="Joules spent" value={fmtFull(joules, 0)} title={u.freeTierRuns ? `${fmtFull(u.freeTierRuns, 0)} runs used the free tier` : undefined} />
              <MiniStat label="Tokens" value={`${fmtCompact(u.tokens.input)} in / ${fmtCompact(u.tokens.output)} out`} />
            </dl>
            <Panel title="Runs per day" description={`${tz}${u.freeTierRuns ? ` · ${fmtFull(u.freeTierRuns, 0)} on the free tier` : ''}`} icon={LineChart} iconClass="text-violet-500">
              <TrendChart points={u.runsByDay} granularity="day" from={u.window.since?.slice(0, 10)} to={u.window.until?.slice(0, 10)} series={SERIES} height={190} />
            </Panel>
            <div className="grid gap-4 md:grid-cols-2">
              <Panel title="Where they run" description="Runs by surface" icon={BarChart3} iconClass="text-sky-500">
                <HBarChart data={u.bySurface.map((s) => ({ name: labelize(s.surface), value: s.runs }))} color="#0ea5e9" valueLabel="Runs" />
              </Panel>
              <Panel title="Favourite models" description="Top models by runs" icon={Cpu} iconClass="text-indigo-500">
                <HBarChart data={u.byModel.map((m) => ({ name: m.modelName ?? `Model ${m.modelId.slice(-6)}`, value: m.runs }))} color="#6366f1" valueLabel="Runs" />
              </Panel>
            </div>
          </div>
        )
      }}
    </QueryBoundary>
  )
}
