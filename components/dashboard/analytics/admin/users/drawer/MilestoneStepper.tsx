'use client'
import { Check } from 'lucide-react'
import { dayInTz, formatDay } from '@/app/hooks/use-analytics'
import { cn } from '@/lib/utils'
import type { AdminUserMilestones } from '../activityTypes'

const USER_STEPS = [
  ['signedUpAt', 'Signed up'],
  ['verifiedAt', 'Verified'],
  ['firstRunAt', 'First run'],
  ['firstCreateAt', 'First creation'],
  ['firstPurchaseAt', 'First purchase'],
  ['firstGameAt', 'First game'],
] as const satisfies ReadonlyArray<readonly [keyof AdminUserMilestones, string]>

const GUEST_STEPS = [
  ['firstSeenAt', 'First seen'],
  ['firstRunAt', 'First run'],
  ['firstGameAt', 'First game'],
] as const satisfies ReadonlyArray<readonly [keyof AdminUserMilestones, string]>

type StepState = { at: string } | { before: true } | { unknown: true } | null

/**
 * Segmented progress bar through the account lifecycle: a filled segment is a milestone this person reached.
 * People who signed up before activity tracking started are not shown as "not reached" for things they may have done
 * back then: verified accounts show "Before tracking", the rest "Not since tracking".
 */
export function MilestoneStepper({
  milestones,
  guest,
  tz,
  verified = null,
  trackingSince = null,
}: {
  milestones: AdminUserMilestones
  guest: boolean
  tz: string
  verified?: boolean | null
  trackingSince?: string | null
}) {
  const steps = guest ? GUEST_STEPS : USER_STEPS
  const preTracking = !guest && !!trackingSince && !!milestones.signedUpAt && milestones.signedUpAt < trackingSince
  const stateOf = (key: (typeof steps)[number][0]): StepState => {
    const at = milestones[key]
    if (at) return { at }
    if (key === 'verifiedAt' && verified) return { before: true }
    if (preTracking && key !== 'signedUpAt') return { unknown: true }
    return null
  }
  return (
    <ol className={cn('grid gap-x-2 gap-y-3', guest ? 'grid-cols-3' : 'grid-cols-3 sm:grid-cols-6')}>
      {steps.map(([key, label]) => {
        const st = stateOf(key)
        const reached = !!st && !('unknown' in st)
        const unknown = !!st && 'unknown' in st
        return (
          <li key={key} className="min-w-0">
            <div className={cn('h-1 rounded-full', reached ? 'bg-primary' : unknown ? 'bg-primary/20' : 'bg-muted')} aria-hidden />
            <p className={cn('mt-2 flex items-center gap-1 truncate text-xs font-medium', !reached && 'text-muted-foreground')}>
              {reached && <Check className="h-3 w-3 shrink-0 text-primary" aria-hidden />}
              <span className="truncate">{label}</span>
              <span className="sr-only">{reached ? ' reached' : unknown ? ' not since tracking started' : ' not reached'}</span>
            </p>
            <p className="truncate text-[11px] text-muted-foreground" suppressHydrationWarning title={unknown ? 'Signed up before activity tracking started; earlier activity is not recorded.' : undefined}>
              {st && 'at' in st ? formatDay(dayInTz(st.at, tz)) : st && 'before' in st ? 'Before tracking' : unknown ? 'Not since tracking' : '—'}
            </p>
          </li>
        )
      })}
    </ol>
  )
}
