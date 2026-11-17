'use client'
import { memo, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { ChevronDown } from 'lucide-react'
import { dateTimeInTz } from '@/app/hooks/use-analytics'
import { cn } from '@/lib/utils'
import { CATEGORY_META } from '../activityDisplay'
import type { AdminActivityEvent } from '../activityTypes'
import { fmtMetaValue, labelize, prettyRoute } from '../usersTable'

const INITIATOR: Record<AdminActivityEvent['initiator'], string | null> = { self: null, admin: 'by an admin', system: 'by the system', other_user: 'by another user' }

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 break-words">{children}</dd>
    </>
  )
}

function TargetLink({ target }: { target: NonNullable<AdminActivityEvent['target']> }) {
  const text = target.title ?? `${labelize(target.kind)} ${target.id.slice(-6)}`
  if (!target.href) return <>{text}</>
  const cls = 'text-primary hover:underline'
  return target.href.startsWith('/') ? (
    <Link href={target.href} className={cls}>
      {text}
    </Link>
  ) : (
    <a href={target.href} target="_blank" rel="noopener noreferrer" className={cls}>
      {text}
    </a>
  )
}

/** One timeline entry: icon, label and time at a glance; the full record opens on demand. */
export const ActivityEvent = memo(function ActivityEvent({ event: e, tz, highlighted }: { event: AdminActivityEvent; tz: string; highlighted: boolean }) {
  const [open, setOpen] = useState(false)
  const cat = CATEGORY_META[e.category]
  const failed = e.outcome === 'fail'
  const initiator = INITIATOR[e.initiator]
  const meta = Object.entries(e.meta)
  const ctx = [e.ctx.device, e.ctx.os, e.ctx.browser, [e.ctx.city, e.ctx.region].filter(Boolean).join(', ') || null, e.ctx.country, e.ctx.app].filter(Boolean).join(' · ')
  const full = dateTimeInTz(e.ts, tz)
  return (
    <li id={`evt-${e.id}`} className={cn('rounded-lg transition-colors duration-500 motion-reduce:transition-none', highlighted && 'bg-primary/10 ring-1 ring-primary/40')}>
      <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)} className="flex w-full items-start gap-3 rounded-lg px-2 py-2 text-left hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full" style={{ background: `${cat.color}1f` }}>
          <cat.icon className="h-3.5 w-3.5" style={{ color: cat.color }} aria-hidden />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="text-sm font-medium">{prettyRoute(e.label)}</span>
            {failed && <span className="rounded bg-red-500/10 px-1.5 text-[10px] font-semibold uppercase text-red-600 dark:text-red-400">Failed</span>}
            {e.asGuest && <span className="rounded bg-muted px-1.5 text-[10px] font-medium text-muted-foreground">as guest</span>}
            {initiator && <span className="text-[11px] text-muted-foreground">{initiator}</span>}
          </span>
          <span className="block truncate text-[11px] text-muted-foreground">
            {cat.label}
            {e.route ? ` · ${prettyRoute(e.route)}` : ''}
          </span>
        </span>
        <time dateTime={e.ts} title={full} className="shrink-0 pt-0.5 text-[11px] tabular-nums text-muted-foreground" suppressHydrationWarning>
          {full.slice(11, 19)}
        </time>
        <ChevronDown className={cn('mt-1 h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform motion-reduce:transition-none', open && 'rotate-180')} aria-hidden />
      </button>
      {open && (
        <dl className="mx-2 mb-2 ml-12 grid grid-cols-[7rem_minmax(0,1fr)] gap-x-3 gap-y-1 rounded-md bg-muted/40 px-3 py-2 text-xs">
          {e.target && (
            <Detail label="Related to">
              <TargetLink target={e.target} />
            </Detail>
          )}
          {meta.map(([k, v]) => (
            <Detail key={k} label={labelize(k)}>
              {fmtMetaValue(v)}
            </Detail>
          ))}
          <Detail label="Recorded">{full}</Detail>
          {ctx && <Detail label="Device">{ctx}</Detail>}
          <Detail label="Source">{e.source === 'client' ? 'Browser' : 'Server'}</Detail>
          {e.sessionId && <Detail label="Session"><span className="font-mono">{e.sessionId}</span></Detail>}
          {e.requestId && <Detail label="Request"><span className="font-mono">{e.requestId}</span></Detail>}
        </dl>
      )}
    </li>
  )
})
