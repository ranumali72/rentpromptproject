import { AlertTriangle, CheckCircle2, Clock, MailOpen, MousePointerClick, Send, XCircle } from 'lucide-react'
import type { EmailStatus } from '@/app/hooks/use-health-delivery'
import { cn } from '@/lib/utils'

/** Helpers shared by the Delivery tab's email and notification sections. */

export function formatDuration(ms?: number): string {
  if (ms === undefined) return '—'
  if (ms < 60_000) return `${Math.round(ms / 1000)}s`
  if (ms < 3_600_000) return `${Math.round(ms / 60_000)}m`
  return `${(ms / 3_600_000).toFixed(1)}h`
}

export const EMAIL_STATUS_OPTIONS: Array<{ value: EmailStatus; label: string }> = [
  { value: 'sent', label: 'Sent' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'opened', label: 'Opened' },
  { value: 'clicked', label: 'Clicked' },
  { value: 'bounced', label: 'Bounced' },
  { value: 'complained', label: 'Complained' },
  { value: 'delayed', label: 'Delayed' },
  { value: 'failed', label: 'Failed' },
]

export function categoryLabel(category: string): string {
  // Campaign sends are logged as "campaign:<type>"; say so, so they are not mistaken for account emails.
  const [prefix, rest] = category.startsWith('campaign:') ? ['Campaign · ', category.slice('campaign:'.length)] : ['', category]
  return (
    prefix +
    rest
      .split(/[-_]/)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ')
  )
}

export const EMAIL_STATUS_ICON: Record<EmailStatus, { icon: typeof Send; className: string }> = {
  sent: { icon: Send, className: 'text-muted-foreground' },
  delivered: { icon: CheckCircle2, className: 'text-status-success' },
  opened: { icon: MailOpen, className: 'text-status-success' },
  clicked: { icon: MousePointerClick, className: 'text-status-success' },
  bounced: { icon: XCircle, className: 'text-status-danger' },
  complained: { icon: AlertTriangle, className: 'text-status-danger' },
  delayed: { icon: Clock, className: 'text-status-warning' },
  failed: { icon: XCircle, className: 'text-status-danger' },
}

/** One stage in an email's lifecycle — a filled dot + timestamp once reached, a dim placeholder dash while still pending, so the row reads as a timeline rather than a flat field list. */
export function TimelineStep({
  label,
  at,
  reached,
  tone = 'neutral',
}: {
  label: string
  at?: string
  reached: boolean
  tone?: 'neutral' | 'critical'
}) {
  return (
    <li className="flex items-center gap-2">
      <span
        className={cn(
          'h-1.5 w-1.5 rounded-full shrink-0',
          !reached && 'bg-muted-foreground/30',
          reached && tone === 'critical' && 'bg-status-danger',
          reached && tone === 'neutral' && 'bg-status-success',
        )}
      />
      <span className={cn('w-16 shrink-0', reached ? 'text-foreground' : 'text-muted-foreground')}>{label}</span>
      <span className="text-muted-foreground tabular-nums">{reached && at ? new Date(at).toLocaleString() : '—'}</span>
    </li>
  )
}

