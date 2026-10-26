'use client'
import type { ReactNode } from 'react'
import { Network, TriangleAlert } from 'lucide-react'
import { dayInTz, formatDay } from '@/app/hooks/use-analytics'
import type { AdminUserDetail } from '../activityTypes'
import { fmtRelative, labelize, prettyRoute, SOURCE_NAME } from '../usersTable'
import { SectionTitle } from './shared'

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-1.5 text-sm">
      <dt className="shrink-0 text-muted-foreground">{label}</dt>
      <dd className="min-w-0 truncate text-right font-medium">{children}</dd>
    </div>
  )
}

/** Where the person came from, the devices tied to them and any shared-network warning. */
export function IdentityPanel({ detail, tz }: { detail: AdminUserDetail; tz: string }) {
  const { identity, profile } = detail
  const acq = identity.acquisition
  const utm = [acq?.utmSource, acq?.utmMedium, acq?.utmCampaign].filter(Boolean).join(' / ')
  return (
    <div className="space-y-4">
      <div>
        <SectionTitle>Acquisition</SectionTitle>
        {acq ? (
          <dl className="divide-y">
            {acq.entry && <Row label="Arrived via">{acq.source && acq.source !== 'other' ? `${SOURCE_NAME[acq.source] ?? labelize(acq.source)} (${labelize(acq.entry)})` : labelize(acq.entry)}</Row>}
            {utm && <Row label="Campaign">{utm}</Row>}
            {acq.landingRoute && <Row label="Landing page">{prettyRoute(acq.landingRoute)}</Row>}
            {acq.at && <Row label="First visit"><span suppressHydrationWarning>{formatDay(dayInTz(acq.at, tz))}</span></Row>}
          </dl>
        ) : (
          <p className="text-sm text-muted-foreground">
            {identity.firstSeenAsGuest
              ? 'Their first visit was not recorded (it happened before analytics consent was given).'
              : profile.signedUpAt && detail.trackingSince && profile.signedUpAt < detail.trackingSince
                ? 'Signed up before activity tracking started, so where they came from is unknown.'
                : 'No tracked visit before sign-up (analytics cookies declined, or signed up from the mobile app).'}
          </p>
        )}
        {profile.referredBy && (
          <p className="mt-2 text-xs text-muted-foreground">
            Referred by <span className="font-medium text-foreground">{profile.referredBy.name ?? 'another user'}</span>
          </p>
        )}
        {identity.firstSeenAsGuest && <p className="mt-1 text-xs text-muted-foreground">Browsed as a guest before signing up.</p>}
      </div>

      {identity.linkedGuests.length > 0 && (
        <div>
          <SectionTitle>Linked devices</SectionTitle>
          <ul className="divide-y rounded-lg border">
            {identity.linkedGuests.map((g) => (
              <li key={g.key} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-3 py-2 text-xs">
                <span className="font-mono" title="Anonymous device id">{g.key.slice(2, 10)}</span>
                <span className="text-muted-foreground" suppressHydrationWarning>
                  linked at {labelize(g.via).toLowerCase()} · last seen {fmtRelative(g.lastSeenAt)}
                </span>
                {g.sharedWithOtherUsers > 0 && (
                  <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400">
                    <TriangleAlert className="h-3 w-3" aria-hidden /> Shared with {g.sharedWithOtherUsers} other {g.sharedWithOtherUsers === 1 ? 'account' : 'accounts'}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {identity.networkAccounts !== null && identity.networkAccounts > 1 && (
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <Network className="h-3.5 w-3.5 shrink-0" aria-hidden />
          {profile.networkHash ? `Network ${profile.networkHash} is` : 'This network is'} shared with {identity.networkAccounts} accounts.
        </p>
      )}
    </div>
  )
}
