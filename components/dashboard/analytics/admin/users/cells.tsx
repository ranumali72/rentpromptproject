'use client'
import { memo } from 'react'
import { UserRound } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'
import { PROVIDER_META } from './activityDisplay'
import type { AdminUserRow, AuthMethod, Engagement, Stage } from './activityTypes'

export const STAGE_META: Record<Stage, { label: string; color: string; hint: string }> = {
  visitor: { label: 'Visitor', color: '#94a3b8', hint: 'Seen on the site, no account' },
  signed_up: { label: 'Signed up', color: '#6366f1', hint: 'Account created, email not verified' },
  verified: { label: 'Verified', color: '#0ea5e9', hint: 'Verified, has not run or created anything yet' },
  activated: { label: 'Activated', color: '#22c55e', hint: 'Ran a model, created something or played a game' },
  paying: { label: 'Paying', color: '#f59e0b', hint: 'Made at least one purchase' },
  repeat: { label: 'Repeat', color: '#a855f7', hint: 'Several purchases or regularly active' },
}

export const ENGAGEMENT_META: Record<Engagement, { label: string; color: string; hint: string }> = {
  new: { label: 'New', color: '#0ea5e9', hint: 'Signed up in the last 7 days' },
  active: { label: 'Active', color: '#22c55e', hint: 'Seen in the last 3 days' },
  cooling: { label: 'Cooling', color: '#f59e0b', hint: 'Last seen 3 to 14 days ago' },
  dormant: { label: 'Dormant', color: '#f97316', hint: 'Last seen 14 to 30 days ago' },
  churned: { label: 'Churned', color: '#ef4444', hint: 'Not seen for 30 days or more' },
}

const STATUS_META = {
  active: { label: 'Active', color: '#22c55e' },
  suspended: { label: 'Suspended', color: '#f59e0b' },
  blocked: { label: 'Blocked', color: '#ef4444' },
} as const

const initials = (name: string | null) =>
  (name ?? '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('')

/** Display name of a row: guests have no profile, so they are identified by a short slice of their key. */
export const rowTitle = (r: Pick<AdminUserRow, 'name' | 'actorType' | 'key'>) => r.name || (r.actorType === 'guest' ? `Guest ${r.key.slice(2, 8)}` : 'Unnamed user')

export function UserAvatar({ row, className }: { row: Pick<AdminUserRow, 'name' | 'avatarUrl' | 'actorType'>; className?: string }) {
  return (
    <Avatar className={cn('h-9 w-9 border bg-muted', className)}>
      {row.avatarUrl && <AvatarImage src={row.avatarUrl} alt="" />}
      <AvatarFallback className="text-xs font-semibold text-muted-foreground">
        {row.actorType === 'guest' ? <UserRound className="h-4 w-4" aria-hidden /> : initials(row.name) || <UserRound className="h-4 w-4" aria-hidden />}
      </AvatarFallback>
    </Avatar>
  )
}

/** Avatar, name and masked contact: the table's identity cell (and the drawer header's). */
export function UserCell({ row }: { row: AdminUserRow }) {
  const guestSub = () => {
    if (row.linkedAccounts > 1) return `Shared device · ${row.linkedAccounts} accounts`
    if (row.linkedUserId) return 'Signed in as an account'
    return row.country ? `Visitor · ${row.country}` : 'Anonymous visitor'
  }
  const sub = row.emailMasked ?? row.phoneMasked ?? (row.actorType === 'guest' ? guestSub() : null)
  return (
    <span className="flex min-w-0 items-center gap-3">
      <UserAvatar row={row} />
      <span className="min-w-0">
        <span className="block truncate text-sm font-medium" title={rowTitle(row)}>
          {rowTitle(row)}
        </span>
        {sub && <span className="block truncate text-[11px] text-muted-foreground">{sub}</span>}
      </span>
    </span>
  )
}

export function Pill({ color, label, title, className }: { color: string; label: string; title?: string; className?: string }) {
  return (
    <span title={title} className={cn('inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border bg-muted/40 px-2 py-0.5 text-[11px] font-medium', className)}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: color }} aria-hidden />
      {label}
    </span>
  )
}

export function ProviderBadge({ provider, className }: { provider: AuthMethod | null; className?: string }) {
  if (!provider) return <span className="text-muted-foreground">—</span>
  const { label, icon: Icon } = PROVIDER_META[provider]
  return (
    <span className={cn('inline-flex items-center gap-1.5 whitespace-nowrap text-xs', className)}>
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden />
      {label}
    </span>
  )
}

export function StatusPill({ status, verified }: { status: AdminUserRow['accountStatus']; verified: boolean | null }) {
  if (!status) return <span className="text-muted-foreground">—</span>
  const m = STATUS_META[status]
  return (
    <span className="inline-flex items-center gap-2">
      <Pill color={m.color} label={m.label} />
      {verified === false && <span className="text-[11px] text-muted-foreground" title="Email address not verified">Unverified</span>}
    </span>
  )
}

export function StagePill({ stage }: { stage: Stage }) {
  const m = STAGE_META[stage]
  return <Pill color={m.color} label={m.label} title={m.hint} />
}

/** Coloured dot (with text for screen readers) for how recently the actor was seen. */
export function EngagementDot({ engagement, className }: { engagement: Engagement; className?: string }) {
  const m = ENGAGEMENT_META[engagement]
  return (
    <span className={cn('inline-flex h-2 w-2 shrink-0 rounded-full', className)} style={{ background: m.color }} title={`${m.label}: ${m.hint}`}>
      <span className="sr-only">{m.label}</span>
    </span>
  )
}

const SPARK = { w: 72, h: 22, pad: 2 }

/** 14-day activity line as one small SVG (no chart library per row). */
export const Sparkline = memo(function Sparkline({ values, className }: { values: number[] | null; className?: string }) {
  if (!values?.length) return <span className="text-muted-foreground">—</span>
  const max = Math.max(...values, 1)
  const step = values.length > 1 ? (SPARK.w - SPARK.pad * 2) / (values.length - 1) : 0
  const pts = values.map((v, i) => [SPARK.pad + i * step, SPARK.h - SPARK.pad - (v / max) * (SPARK.h - SPARK.pad * 2)] as const)
  const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')
  const area = `${line} L${pts[pts.length - 1][0].toFixed(1)} ${SPARK.h} L${pts[0][0].toFixed(1)} ${SPARK.h} Z`
  const total = values.reduce((a, v) => a + v, 0)
  return (
    <svg viewBox={`0 0 ${SPARK.w} ${SPARK.h}`} width={SPARK.w} height={SPARK.h} role="img" aria-label={`${total} events in the last ${values.length} days`} className={cn('shrink-0 text-primary', className)}>
      {total > 0 ? (
        <>
          <path d={area} fill="currentColor" opacity={0.12} />
          <path d={line} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : (
        <line x1={SPARK.pad} x2={SPARK.w - SPARK.pad} y1={SPARK.h - SPARK.pad} y2={SPARK.h - SPARK.pad} stroke="currentColor" strokeWidth={1} strokeDasharray="2 3" opacity={0.35} />
      )}
    </svg>
  )
})
