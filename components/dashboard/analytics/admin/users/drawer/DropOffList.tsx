'use client'
import { AlertTriangle, Info, ShieldAlert, type LucideIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { AdminUserDetail, DropOffReason } from '../activityTypes'
import { fmtRelative } from '../usersTable'

const TITLE: Record<DropOffReason, string> = {
  unverified_email: 'Email never verified',
  no_activation: 'Never got started',
  hit_paywall: 'Hit a paywall',
  payment_failed: 'Payment failed',
  checkout_abandoned: 'Abandoned checkout',
  run_errors: 'Repeated run errors',
  guest_limit: 'Reached the guest limit',
  short_sessions: 'Very short visits',
  blocked_or_suspended: 'Account restricted',
  no_return_after_first_session: 'Never came back',
}

const SEVERITY: Record<'info' | 'warn' | 'risk', { icon: LucideIcon; cls: string; label: string }> = {
  info: { icon: Info, cls: 'text-sky-500', label: 'Note' },
  warn: { icon: AlertTriangle, cls: 'text-amber-500', label: 'Warning' },
  risk: { icon: ShieldAlert, cls: 'text-red-500', label: 'Risk' },
}

/** Rule-based reasons the server found for inactivity; each can jump to the event that triggered it. */
export function DropOffList({ reasons, onViewEvent }: { reasons: AdminUserDetail['dropOff']['reasons']; onViewEvent: (eventId: string) => void }) {
  return (
    <ul className="divide-y">
      {reasons.map((r) => {
        const s = SEVERITY[r.severity]
        return (
          <li key={r.code} className="flex items-start gap-3 py-2.5 first:pt-0 last:pb-0">
            <s.icon className={`mt-0.5 h-4 w-4 shrink-0 ${s.cls}`} aria-hidden />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">
                {TITLE[r.code]}
                <span className="sr-only"> ({s.label})</span>
              </p>
              <p className="text-xs text-muted-foreground">{r.detail}</p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1">
              {r.at && <span className="text-[11px] text-muted-foreground" suppressHydrationWarning>{fmtRelative(r.at)}</span>}
              {r.evidenceEventId && (
                <Button type="button" variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={() => onViewEvent(r.evidenceEventId as string)}>
                  View event
                </Button>
              )}
            </div>
          </li>
        )
      })}
    </ul>
  )
}
