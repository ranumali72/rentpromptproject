'use client'
import { Eye, MonitorSmartphone, UserRound } from 'lucide-react'
import { useUrlParams } from '@/app/hooks/use-analytics'
import { SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { fmtFull } from '../../ui'
import type { AdminUserDetail } from '../activityTypes'
import { ENGAGEMENT_META, Pill, ProviderBadge, rowTitle, StagePill, StatusPill, UserAvatar } from '../cells'
import { fmtRelative, spendLabel } from '../usersTable'
import { MiniStat } from './shared'

/** Identity block above the tabs: who this is, how they stand, and four headline numbers. */
export function DrawerHeader({ detail, onReveal }: { detail: AdminUserDetail; onReveal: () => void }) {
  const p = detail.profile
  const guest = detail.actorType === 'guest'
  const eng = ENGAGEMENT_META[detail.engagement]
  const contact = [p.emailMasked, p.phoneMasked].filter(Boolean).join(' · ')
  const { setParams } = useUrlParams()
  // A device that signed in / up as exactly one account: one click to that person. Several accounts: a shared device.
  const shared = guest && p.linkedAccounts > 1
  return (
    <div className="space-y-4 border-b px-4 pb-4 pt-5 pr-12 sm:px-6 sm:pr-14">
      <div className="flex min-w-0 items-start gap-3">
        <UserAvatar row={p} className="h-12 w-12" />
        <div className="min-w-0 flex-1">
          <SheetTitle className="truncate text-base" title={rowTitle(p)}>
            {rowTitle(p)}
          </SheetTitle>
          <SheetDescription className="truncate text-xs" title={contact || undefined}>
            {guest ? `Anonymous visitor${p.country ? ` · ${p.country}` : ''}` : contact || 'No contact details on file'}
          </SheetDescription>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
            {guest && p.linkedUserId && !shared && (
              <Button type="button" variant="outline" size="sm" className="h-7 gap-1.5 px-2 text-xs" onClick={() => setParams({ user: p.linkedUserId, utab: null })}>
                <UserRound className="h-3.5 w-3.5" aria-hidden /> Open their account
              </Button>
            )}
            {shared && (
              <span className="inline-flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400" title="This browser signed in as more than one account">
                <MonitorSmartphone className="h-3.5 w-3.5" aria-hidden /> Shared device · {p.linkedAccounts} accounts
              </span>
            )}
            {!guest && <ProviderBadge provider={p.authProvider} />}
            {!guest && <StatusPill status={p.accountStatus} verified={p.verified} />}
            <StagePill stage={detail.stage} />
            <Pill color={eng.color} label={eng.label} title={eng.hint} />
          </div>
        </div>
        {!guest && (
          <Button type="button" variant="outline" size="sm" onClick={onReveal} className="shrink-0 gap-1.5">
            <Eye className="h-3.5 w-3.5" aria-hidden /> Reveal
          </Button>
        )}
      </div>
      <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label="Headline figures">
        <MiniStat label="Runs" value={fmtFull(detail.totals.runs, 0)} title={detail.totals.runFails ? `${fmtFull(detail.totals.runFails, 0)} failed` : undefined} />
        <MiniStat label="Spend" value={spendLabel(detail.totals)} title="Rupees paid through a gateway and Joules spent from the wallet, shown separately" />
        <MiniStat label="Visits" value={fmtFull(detail.totals.sessions, 0)} title="Browser sessions they took part in (a visit ends after 30 minutes without activity)" />
        <MiniStat label="Last seen" value={fmtRelative(detail.milestones.lastSeenAt)} />
      </dl>
    </div>
  )
}
