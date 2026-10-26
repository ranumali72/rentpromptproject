'use client'
import { ChevronRight } from 'lucide-react'
import { dateTimeInTz } from '@/app/hooks/use-analytics'
import { EmptyState, fmtFull } from '../../ui'
import { CATEGORY_META } from '../activityDisplay'
import type { ActivityCategory, AdminUserDetail } from '../activityTypes'
import { fmtDuration, labelize, prettyRoute } from '../usersTable'
import { MiniStat } from './shared'

type Sessions = AdminUserDetail['sessions']

function StepChip({ step }: { step: Sessions['recent'][number]['steps'][number] }) {
  const [category, action = ''] = step.type.split('.')
  const meta = CATEGORY_META[category as ActivityCategory]
  return (
    <span className="inline-flex max-w-full items-center gap-1 rounded-md border bg-muted/40 px-1.5 py-0.5 text-[11px]" title={step.route ? `${prettyRoute(step.route)} (${step.type})` : step.type}>
      <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: meta?.color ?? '#94a3b8' }} aria-hidden />
      <span className="truncate">{step.route ? prettyRoute(step.route) : labelize(action || category)}</span>
    </span>
  )
}

/** Session count and length, then the most recent sessions as a left-to-right trail of pages and actions. */
export function SessionPaths({ sessions, tz }: { sessions: Sessions; tz: string }) {
  return (
    <div className="space-y-4">
      <dl className="grid grid-cols-3 gap-2">
        <MiniStat label="Sessions, 30d" value={fmtFull(sessions.count30d, 0)} />
        <MiniStat label="Avg length" value={fmtDuration(sessions.avgDurationSec)} />
        <MiniStat label="Avg events" value={sessions.avgEvents === null ? '—' : fmtFull(sessions.avgEvents, 1)} />
      </dl>
      {sessions.recent.length === 0 ? (
        <EmptyState text="No sessions recorded yet" className="py-4" />
      ) : (
        <ul className="space-y-3">
          {sessions.recent.map((s) => (
            <li key={s.sessionId}>
              <p className="mb-1.5 flex flex-wrap items-baseline gap-x-2 text-xs">
                <span className="font-medium tabular-nums" suppressHydrationWarning>{dateTimeInTz(s.startedAt, tz).slice(0, 16)}</span>
                <span className="text-muted-foreground">
                  {fmtFull(s.events, 0)} {s.events === 1 ? 'event' : 'events'}
                  {s.entry ? ` · came from ${labelize(s.entry).toLowerCase()}` : ''}
                </span>
              </p>
              <div className="flex flex-wrap items-center gap-1">
                {s.steps.map((st, i) => (
                  <span key={`${st.at}-${i}`} className="inline-flex min-w-0 items-center gap-1">
                    {i > 0 && <ChevronRight className="h-3 w-3 shrink-0 text-muted-foreground" aria-hidden />}
                    <StepChip step={st} />
                  </span>
                ))}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
