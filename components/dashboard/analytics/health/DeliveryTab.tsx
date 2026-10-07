'use client'

import { useState } from 'react'
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Copy,
  Info,
  Loader2,
  Mail,
  MailOpen,
  MessageSquare,
  MousePointerClick,
  RotateCcw,
  Send,
  Timer,
  XCircle,
} from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  useHealthDelivery,
  useHealthEmailLog,
  useHealthNotificationLog,
  type DeliveryRange,
  type EmailDeliverySummary,
  type EmailStatus,
  type EmailLogRow,
  type NotificationLogRow,
  type NotificationLogUser,
} from '@/app/hooks/use-health-delivery'
import { useFilterChangeSkeleton } from '@/app/hooks/use-filter-change-skeleton'
import { StatTile } from './StatTile'
import { KpiTile, KpiTileSkeleton } from './KpiTile'
import { timeAgo } from './timeAgo'
import { cn } from '@/lib/utils'

function formatDuration(ms?: number): string {
  if (ms === undefined) return '—'
  if (ms < 60_000) return `${Math.round(ms / 1000)}s`
  if (ms < 3_600_000) return `${Math.round(ms / 60_000)}m`
  return `${(ms / 3_600_000).toFixed(1)}h`
}

const EMAIL_STATUS_OPTIONS: Array<{ value: EmailStatus; label: string }> = [
  { value: 'sent', label: 'Sent' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'opened', label: 'Opened' },
  { value: 'clicked', label: 'Clicked' },
  { value: 'bounced', label: 'Bounced' },
  { value: 'complained', label: 'Complained' },
  { value: 'delayed', label: 'Delayed' },
  { value: 'failed', label: 'Failed' },
]

function categoryLabel(category: string): string {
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

const EMAIL_STATUS_ICON: Record<EmailStatus, { icon: typeof Send; className: string }> = {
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
function TimelineStep({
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

/**
 * Click-to-expand debug panel — the full timeline (not just current status),
 * source (app-instrumented vs. reactively created by an unmatched webhook
 * event), fromAddress, and the Resend message id, which is the one thing
 * that lets an admin cross-reference this exact send in the Resend
 * dashboard for detail (SMTP response, spam signals) this app never
 * captures on its own.
 */
function EmailRow({ row }: { row: EmailLogRow }) {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const { icon: Icon, className } = EMAIL_STATUS_ICON[row.status]

  const handleCopyResendId = async (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!row.resendId) return
    try {
      await navigator.clipboard.writeText(row.resendId)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // Clipboard permission denied — the id is still visible to select by hand, nothing to recover.
    }
  }

  return (
    <li className="overflow-hidden transition-colors">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-3 py-2 text-left text-xs rounded hover:bg-muted/30 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      >
        <div className="flex items-center gap-2 min-w-0 flex-1">
          {open ? (
            <ChevronDown className="h-3 w-3 text-muted-foreground shrink-0" />
          ) : (
            <ChevronRight className="h-3 w-3 text-muted-foreground shrink-0" />
          )}
          <Icon className={cn('h-3.5 w-3.5 shrink-0', className)} aria-hidden="true" />
          <div className="min-w-0">
            <p className="font-medium text-foreground truncate">{row.subject || '(no subject)'}</p>
            <p className="text-[10px] text-muted-foreground truncate">{row.to}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className={cn('text-[10px] font-medium capitalize hidden sm:inline', className)}>{row.status}</span>
          <span className="text-[10px] text-muted-foreground bg-muted rounded-full px-1.5 py-0.5 hidden md:inline">{categoryLabel(row.category)}</span>
          {row.errorMessage && (
            <span className="text-[10px] text-status-danger truncate max-w-[160px] hidden sm:inline-block" title={row.errorMessage}>
              {row.errorMessage}
            </span>
          )}
          <span className="text-[10px] text-muted-foreground w-14 text-right tabular-nums">{timeAgo(row.createdAt)}</span>
        </div>
      </button>

      {open && (
        <div className="rounded px-3 py-3 mb-1 space-y-3 bg-muted/10 text-xs">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground mb-1.5">Timeline</p>
            <ul className="space-y-1">
              <TimelineStep label="Sent" at={row.sentAt ?? row.createdAt} reached />
              <TimelineStep label="Delivered" at={row.deliveredAt} reached={Boolean(row.deliveredAt)} />
              <TimelineStep label="Opened" at={row.openedAt} reached={Boolean(row.openedAt)} />
              {row.status === 'bounced' && <TimelineStep label="Bounced" at={row.bouncedAt} reached tone="critical" />}
              {row.status === 'complained' && <TimelineStep label="Complained" at={row.complainedAt} reached tone="critical" />}
            </ul>
          </div>

          {row.errorMessage && (
            <div>
              <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground mb-1">Error</p>
              <p className="text-status-danger break-words">{row.errorMessage}</p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-x-4 gap-y-2">
            <div>
              <p className="text-[10px] text-muted-foreground mb-0.5">Source</p>
              <p className="text-foreground">
                {row.source === 'webhook' ? 'Created by webhook (uninstrumented send path)' : 'App-instrumented send'}
              </p>
            </div>
            {row.fromAddress && (
              <div className="min-w-0">
                <p className="text-[10px] text-muted-foreground mb-0.5">From</p>
                <p className="text-foreground font-mono truncate">{row.fromAddress}</p>
              </div>
            )}
          </div>

          {row.resendId ? (
            <div>
              <p className="text-[10px] text-muted-foreground mb-1">
                Resend message ID — cross-reference this in the Resend dashboard for delivery detail this app doesn't capture
              </p>
              <button
                type="button"
                onClick={handleCopyResendId}
                className="inline-flex items-center gap-1.5 font-mono text-[11px] text-foreground bg-card border rounded px-2 py-1 hover:bg-muted/40 transition-colors max-w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <span className="truncate">{row.resendId}</span>
                {copied ? (
                  <Check className="h-3 w-3 text-status-success shrink-0" />
                ) : (
                  <Copy className="h-3 w-3 text-muted-foreground shrink-0" />
                )}
              </button>
            </div>
          ) : (
            <p className="text-[10px] text-muted-foreground">No Resend message ID recorded for this email.</p>
          )}
        </div>
      )}
    </li>
  )
}

/** Mirrors EmailRow's collapsed layout so the loading state reads as "this exact list is loading," not a generic placeholder. */
function EmailRowSkeleton() {
  return (
    <li className="flex items-center justify-between gap-3 py-2">
      <div className="flex items-center gap-2 min-w-0 flex-1">
        <Skeleton className="h-3 w-3 rounded-sm shrink-0" />
        <Skeleton className="h-3.5 w-3.5 rounded-full shrink-0" />
        <div className="min-w-0 flex-1 space-y-1">
          <Skeleton className="h-3 w-2/5 rounded" />
          <Skeleton className="h-2.5 w-1/3 rounded" />
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <Skeleton className="h-2.5 w-12 rounded hidden sm:block" />
        <Skeleton className="h-4 w-16 rounded-full hidden md:block" />
        <Skeleton className="h-2.5 w-8 rounded" />
      </div>
    </li>
  )
}

function displayUser(u?: NotificationLogUser): string {
  if (!u) return 'System'
  return u.userName || u.email || u.id
}

const READ_FILTER_OPTIONS: Array<{ value: 'all' | 'true' | 'false'; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'false', label: 'Unread' },
  { value: 'true', label: 'Read' },
]

/**
 * Click-to-expand row for one notification — deliberately much thinner than
 * EmailRow's timeline/source/external-id treatment: this channel has no
 * external provider and no failure pipeline. A notification document
 * existing at all already means "delivered," and the only other state is
 * read/unread, so there's nothing else here to debug beyond who it went to,
 * who sent it, what it said, what category it belongs to, what it linked
 * to, and exactly when it was opened.
 */
function NotificationRow({ row }: { row: NotificationLogRow }) {
  const [open, setOpen] = useState(false)
  const Icon = row.read ? MailOpen : Mail

  return (
    <li className="overflow-hidden transition-colors">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-3 py-2 text-left text-xs rounded hover:bg-muted/30 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      >
        <div className="flex items-center gap-2 min-w-0">
          {open ? (
            <ChevronDown className="h-3 w-3 text-muted-foreground shrink-0" />
          ) : (
            <ChevronRight className="h-3 w-3 text-muted-foreground shrink-0" />
          )}
          <Icon className={cn('h-3.5 w-3.5 shrink-0', row.read ? 'text-status-success' : 'text-muted-foreground')} aria-hidden="true" />
          <div className="min-w-0">
            <p className="font-medium text-foreground truncate">{row.message}</p>
            <p className="text-[10px] text-muted-foreground truncate">{displayUser(row.recipient)}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span
            className={cn('text-[10px] font-medium hidden sm:inline', row.read ? 'text-status-success' : 'text-muted-foreground')}
          >
            {row.read ? 'Read' : 'Unread'}
          </span>
          <span className="text-[10px] text-muted-foreground bg-muted rounded-full px-1.5 py-0.5 hidden md:inline">
            {categoryLabel(row.category)}
          </span>
          <span className="text-[10px] text-muted-foreground w-14 text-right tabular-nums">{timeAgo(row.createdAt)}</span>
        </div>
      </button>

      {open && (
        <div className="rounded px-3 py-3 mb-1 space-y-3 bg-muted/10 text-xs">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground mb-1.5">Timeline</p>
            <ul className="space-y-1">
              <TimelineStep label="Created" at={row.createdAt} reached />
              <TimelineStep label="Opened" at={row.readAt} reached={Boolean(row.readAt)} />
            </ul>
          </div>

          <div className="grid grid-cols-2 gap-x-4 gap-y-2">
            <div className="min-w-0">
              <p className="text-[10px] text-muted-foreground mb-0.5">Recipient</p>
              <p className="text-foreground truncate">{displayUser(row.recipient)}</p>
            </div>
            <div className="min-w-0">
              <p className="text-[10px] text-muted-foreground mb-0.5">Sender</p>
              <p className="text-foreground truncate">{displayUser(row.sender)}</p>
            </div>
            <div className="min-w-0 md:hidden">
              <p className="text-[10px] text-muted-foreground mb-0.5">Category</p>
              <p className="text-foreground truncate">{categoryLabel(row.category)}</p>
            </div>
          </div>

          {row.link ? (
            <div className="min-w-0">
              <p className="text-[10px] text-muted-foreground mb-1">Link</p>
              <a
                href={row.link}
                target="_blank"
                rel="noreferrer"
                className="inline-block font-mono text-[11px] text-primary hover:underline break-all"
              >
                {row.link}
              </a>
            </div>
          ) : (
            <p className="text-[10px] text-muted-foreground">This notification has no link.</p>
          )}
        </div>
      )}
    </li>
  )
}

/** Mirrors NotificationRow's collapsed layout so the loading state reads as "this exact list is loading," not a generic placeholder. */
function NotificationRowSkeleton() {
  return (
    <li className="flex items-center justify-between gap-3 py-2">
      <div className="flex items-center gap-2 min-w-0 flex-1">
        <Skeleton className="h-3 w-3 rounded-sm shrink-0" />
        <Skeleton className="h-3.5 w-3.5 rounded-full shrink-0" />
        <div className="min-w-0 flex-1 space-y-1">
          <Skeleton className="h-3 w-3/5 rounded" />
          <Skeleton className="h-2.5 w-1/3 rounded" />
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <Skeleton className="h-2.5 w-10 rounded hidden sm:block" />
        <Skeleton className="h-4 w-16 rounded-full hidden md:block" />
        <Skeleton className="h-2.5 w-8 rounded" />
      </div>
    </li>
  )
}

/**
 * The "Recent notifications" list behind the in-app aggregate above it —
 * same filterable-log pattern as EmailDeliverySection, backed by
 * useHealthNotificationLog with both a read/unread filter and (mirroring
 * the email log) a category filter, plus the same byCategory chip strip
 * email shows above its own log — so a category that's gone unusually
 * quiet, or is throwing an outsized share of some other signal, is visible
 * at a glance before drilling into individual rows.
 */
function NotificationLogSection({ range, byCategory }: { range: DeliveryRange; byCategory: Array<{ category: string; count: number }> }) {
  const [readFilter, setReadFilter] = useState<'all' | 'true' | 'false'>('all')
  const [category, setCategory] = useState<string>('all')
  const logQuery = useHealthNotificationLog(range, {
    read: readFilter === 'all' ? undefined : readFilter === 'true',
    category: category === 'all' ? undefined : category,
  })
  const isFilterChanging = useFilterChangeSkeleton(`${range}|${readFilter}|${category}`, logQuery.isFetching)
  const showLogSkeleton = logQuery.isPending || isFilterChanging
  const isUpdating = logQuery.isFetching && !logQuery.isPending && !isFilterChanging

  return (
    <div className="space-y-3">
      {byCategory.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {byCategory.map((c) => (
            <span key={c.category} className="text-[10px] text-muted-foreground bg-muted rounded-full px-2 py-0.5">
              {categoryLabel(c.category)} · {c.count}
            </span>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground mr-1 flex items-center gap-1.5">
          Recent notifications
          {isUpdating && <Loader2 className="h-3 w-3 animate-spin" aria-label="Updating" />}
        </p>
        <Select value={readFilter} onValueChange={(v) => setReadFilter(v as 'all' | 'true' | 'false')}>
          <SelectTrigger className="h-7 w-[120px] text-xs">
            <SelectValue placeholder="All" />
          </SelectTrigger>
          <SelectContent>
            {READ_FILTER_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {byCategory.length > 0 && (
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="h-7 w-[170px] text-xs">
              <SelectValue placeholder="All categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {byCategory.map((c) => (
                <SelectItem key={c.category} value={c.category}>
                  {categoryLabel(c.category)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      {showLogSkeleton ? (
        <ul className="divide-y">
          {[...Array(3)].map((_, i) => (
            <NotificationRowSkeleton key={i} />
          ))}
        </ul>
      ) : logQuery.isError ? (
        <p className="text-xs text-muted-foreground py-2">Could not load recent notifications.</p>
      ) : !logQuery.data || logQuery.data.notifications.length === 0 ? (
        <p className="text-xs text-muted-foreground py-2">No notifications match this filter in the selected range.</p>
      ) : (
        <>
          <ul className={cn('divide-y max-h-72 overflow-y-auto transition-opacity', isUpdating && 'opacity-50')}>
            {logQuery.data.notifications.map((row) => (
              <NotificationRow key={row.id} row={row} />
            ))}
          </ul>
          {logQuery.data.truncated && (
            <p className="text-[10px] text-muted-foreground">
              Showing the {logQuery.data.notifications.length} most recent of{' '}
              {logQuery.data.totalInRange.toLocaleString()} — older ones in this range are cut off, not missing.
            </p>
          )}
        </>
      )}
    </div>
  )
}

/**
 * The email half of the Delivery tab — real send/delivery tracking with a
 * filterable log. Kept as a sub-component of this file (not its own file)
 * since DeliveryTab.tsx is its only consumer — matches the same
 * internal-sub-component pattern DependencyPanel.tsx already uses.
 */
function EmailDeliverySection({
  range,
  email,
  emailWebhookConfigured,
}: {
  range: DeliveryRange
  email: EmailDeliverySummary
  emailWebhookConfigured: boolean
}) {
  const [status, setStatus] = useState<EmailStatus | 'all'>('all')
  const [category, setCategory] = useState<string>('all')
  const logQuery = useHealthEmailLog(range, {
    status: status === 'all' ? undefined : status,
    category: category === 'all' ? undefined : category,
  })
  // True right after range/status/category changes, until that refetch
  // settles — renders a full skeleton for a deliberate filter change rather
  // than fading the previous (now-stale) list underneath a spinner.
  const isFilterChanging = useFilterChangeSkeleton(`${range}|${status}|${category}`, logQuery.isFetching)
  const showLogSkeleton = logQuery.isPending || isFilterChanging
  // isLoading only covers a filter combo's very first fetch — re-selecting one
  // already cached shows the stale list instantly with isLoading false while
  // isFetching stays true, so that's what actually catches "did my filter
  // change do anything?" once a deliberate change (isFilterChanging) is
  // already accounted for with the heavier skeleton treatment above.
  const isUpdating = logQuery.isFetching && !logQuery.isPending && !isFilterChanging

  return (
    <div className="rounded border bg-card p-4 sm:p-6 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-foreground flex items-center gap-1.5">
          <Mail className="h-4 w-4 text-muted-foreground" /> Email
        </h3>
        <span className="text-[11px] text-muted-foreground tabular-nums">{email.attempted.toLocaleString()} attempted</span>
      </div>

      {!emailWebhookConfigured && (
        <p className="flex items-start gap-1.5 text-[11px] text-status-warning bg-status-warning/5 border border-status-warning/20 rounded px-2.5 py-1.5">
          <AlertTriangle className="h-3 w-3 shrink-0 mt-0.5" />
          <span className="min-w-0 flex-1 break-words">
            Sent/failed counts below are real. Delivered/opened/bounced/complained are all showing 0 because the
            Resend webhook isn't configured yet — add an endpoint in the Resend dashboard pointing at
            <code className="font-mono mx-1">/api/webhooks/resend</code> and set{' '}
            <code className="font-mono">RESEND_WEBHOOK_SECRET</code>, not because nothing happened.
          </span>
        </p>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <StatTile
          label="Sent"
          value={email.sent.toLocaleString()}
          sub={`${email.failed} failed`}
          tone={email.failed > 0 ? 'warning' : 'neutral'}
          info="Real send attempts recorded by the app itself the moment a send was tried — always accurate, doesn't depend on Resend's webhook."
        />
        <StatTile
          label="Delivered"
          value={email.delivered.toLocaleString()}
          sub={`${(email.deliveryRate * 100).toFixed(0)}% of sent`}
          info="Confirmed delivered by Resend's webhook. Reads as 0 if the webhook isn't configured yet — that means unmeasured, not that nothing arrived."
        />
        <StatTile
          label="Opened"
          value={email.opened.toLocaleString()}
          sub={`${(email.openRate * 100).toFixed(0)}% of delivered`}
          info="The email's tracking pixel loaded — same webhook dependency as Delivered. Many email clients block tracking pixels by default, so this always understates real opens."
        />
        <StatTile
          label="Bounced / complained"
          value={(email.bounced + email.complained).toLocaleString()}
          sub={`${email.bounced} bounced, ${email.complained} complained`}
          tone={email.bounced + email.complained > 0 ? 'critical' : 'neutral'}
          info="Bounced: the address rejected it (invalid, full mailbox, blocked). Complained: the recipient marked it as spam — worth investigating immediately, since repeated complaints can hurt sender reputation for everyone."
        />
      </div>

      {email.byCategory.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {email.byCategory.map((c) => (
            <span key={c.category} className="text-[10px] text-muted-foreground bg-muted rounded-full px-2 py-0.5">
              {categoryLabel(c.category)} · {c.count}
            </span>
          ))}
        </div>
      )}

      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground mr-1 flex items-center gap-1.5">
            Recent emails
            {isUpdating && <Loader2 className="h-3 w-3 animate-spin" aria-label="Updating" />}
          </p>
          <Select value={status} onValueChange={(v) => setStatus(v as EmailStatus | 'all')}>
            <SelectTrigger className="h-7 w-[130px] text-xs">
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {EMAIL_STATUS_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {email.byCategory.length > 0 && (
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="h-7 w-[160px] text-xs">
                <SelectValue placeholder="All categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                {email.byCategory.map((c) => (
                  <SelectItem key={c.category} value={c.category}>
                    {categoryLabel(c.category)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        {showLogSkeleton ? (
          <ul className="divide-y">
            {[...Array(3)].map((_, i) => (
              <EmailRowSkeleton key={i} />
            ))}
          </ul>
        ) : logQuery.isError ? (
          <p className="text-xs text-muted-foreground py-2">Could not load recent emails.</p>
        ) : !logQuery.data || logQuery.data.emails.length === 0 ? (
          <p className="text-xs text-muted-foreground py-2">No emails match this filter in the selected range.</p>
        ) : (
          <>
            <ul className={cn('divide-y max-h-72 overflow-y-auto transition-opacity', isUpdating && 'opacity-50')}>
              {logQuery.data.emails.map((row) => (
                <EmailRow key={row.id} row={row} />
              ))}
            </ul>
            {logQuery.data.truncated && (
              <p className="text-[10px] text-muted-foreground">
                Showing the {logQuery.data.emails.length} most recent of {logQuery.data.totalInRange.toLocaleString()}{' '}
                — older ones in this range are cut off, not missing.
              </p>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export function DeliveryTab({ range }: { range: DeliveryRange }) {
  const { data, isPending: isLoading, isFetching, isError, refetch } = useHealthDelivery(range)
  // True right after the shared range filter changes, until this refetch
  // settles — renders the stat tiles as skeletons instead of fading stale
  // ones from the previous range.
  const isFilterChanging = useFilterChangeSkeleton(range, isFetching)
  const showSkeleton = isLoading || !data || isFilterChanging

  return (
    <div className="space-y-6">
      {isError ? (
        <div className="rounded border border-status-danger/20 bg-status-danger/5 p-6 text-center space-y-2">
          <XCircle className="h-6 w-6 text-status-danger mx-auto" />
          <p className="text-sm font-medium text-foreground">Could not load delivery health.</p>
          <button onClick={() => refetch()} className="text-xs text-primary hover:underline inline-flex items-center gap-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">
            <RotateCcw className="h-3 w-3" /> Try again
          </button>
        </div>
      ) : (
        <>
          <div className="flex items-start gap-2.5 rounded border border-muted-foreground/20 bg-muted-foreground/5 px-4 py-3 text-xs text-muted-foreground">
            <Info className="h-3.5 w-3.5 shrink-0 mt-0.5" />
            <span className="min-w-0 flex-1 break-words">
              {data?.scopeNote ?? 'In-app notifications: full coverage. Email: real, see the section below for what it can and can\'t see yet.'}
            </span>
          </div>

          <h3 className="text-sm font-semibold text-foreground flex items-center gap-1.5 -mb-1">
            <MessageSquare className="h-4 w-4 text-muted-foreground" /> In-app notifications
          </h3>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {showSkeleton ? (
              [...Array(4)].map((_, i) => <KpiTileSkeleton key={i} />)
            ) : (
              <>
                <KpiTile
                  label="Delivered"
                  value={data.totalSent.toLocaleString()}
                  icon={Send}
                  color="bg-muted text-muted-foreground"
                  info="Every in-app notification created in the selected range. Unlike email, this channel has no send failures to worry about — a document either exists or it doesn't."
                  content={
                    <>
                      <h2 className="text-2xl font-bold text-foreground tabular-nums">
                        {data.totalSent.toLocaleString()}
                      </h2>
                      <p className="text-[10px] text-muted-foreground mt-1">In-app notifications created</p>
                    </>
                  }
                />
                <KpiTile
                  label="Opened"
                  icon={MailOpen}
                  color="bg-status-success/10 text-status-success"
                  info="Marked read by the recipient — the bell icon was clicked or the notification was otherwise dismissed."
                  content={
                    <h2 className="text-2xl font-bold text-foreground tabular-nums">
                      {data.opened.toLocaleString()}
                      <span className="text-sm font-normal text-muted-foreground ml-1.5">
                        {(data.openRate * 100).toFixed(1)}%
                      </span>
                    </h2>
                  }
                />
                <KpiTile
                  label="Unopened"
                  value={data.unopened.toLocaleString()}
                  icon={MailOpen}
                  color="bg-muted text-muted-foreground"
                  info="Still sitting unread. Not necessarily a problem on its own — check Median time to open for whether these are just recent, or genuinely being missed."
                />
                <KpiTile
                  label="Median time to open"
                  value={formatDuration(data.medianTimeToOpenMs)}
                  icon={Timer}
                  color="bg-muted text-muted-foreground"
                  info="The middle value, not the average — half of opened notifications were read faster than this, half slower. Resistant to one outlier (a notification opened days later) skewing the number."
                />
              </>
            )}
          </div>

          <div className="rounded border bg-card p-4 sm:p-6">
            <NotificationLogSection range={range} byCategory={data?.byCategory ?? []} />
          </div>

          {data && <EmailDeliverySection range={range} email={data.email} emailWebhookConfigured={data.emailWebhookConfigured} />}

          <div className="rounded border bg-card p-4 sm:p-6 space-y-2">
            <h3 className="text-sm font-semibold text-foreground mb-1">Still not tracked on this platform</h3>
            <div className="rounded border border-dashed bg-muted/20 px-3 py-2.5">
              <p className="text-xs font-medium text-muted-foreground">Opt-out / unsubscribe</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">
                No suppression list exists — a recipient who complains is visible above (via the "complained" status),
                but nothing currently stops a future send to that address.
              </p>
            </div>
            <div className="rounded border border-dashed bg-muted/20 px-3 py-2.5">
              <p className="text-xs font-medium text-muted-foreground">Did not arrive</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">
                A true SMTP-level non-delivery with no bounce event at all — Resend has no webhook for this case, so
                it stays unmeasured here rather than being counted as delivered.
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
