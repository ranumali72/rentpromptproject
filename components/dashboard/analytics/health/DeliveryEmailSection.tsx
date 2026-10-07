'use client'

import { useState } from 'react'
import { AlertTriangle, ChevronDown, ChevronRight, Loader2, Mail } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  useHealthEmailLog,
  type DeliveryRange,
  type EmailDeliverySummary,
  type EmailLogRow,
  type EmailStatus,
} from '@/app/hooks/use-health-delivery'
import { useFilterChangeSkeleton } from '@/app/hooks/use-filter-change-skeleton'
import { StatTile } from './StatTile'
import { CopyButton } from './CopyButton'
import { FilterTextInput } from './FilterControls'
import { timeAgo } from './timeAgo'
import { EMAIL_STATUS_ICON, EMAIL_STATUS_OPTIONS, TimelineStep, categoryLabel } from './deliveryShared'
import { useDebouncedUrlText, useHealthUrlState } from './useHealthUrlState'
import { cn } from '@/lib/utils'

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
  const { icon: Icon, className } = EMAIL_STATUS_ICON[row.status]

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
              <span className="inline-flex max-w-full items-center gap-2 rounded border bg-card px-2 py-1">
                <span className="truncate font-mono text-xs text-foreground">{row.resendId}</span>
                <CopyButton text={row.resendId} ariaLabel="Copy Resend message id" />
              </span>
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

/**
 * The email half of the Delivery tab — real send/delivery tracking with a
 * filterable log. Kept as a sub-component of this file (not its own file)
 * since DeliveryTab.tsx is its only consumer — matches the same
 * internal-sub-component pattern DependencyPanel.tsx already uses.
 */
export function EmailDeliverySection({
  range,
  email,
  emailWebhookConfigured,
}: {
  range: DeliveryRange
  email: EmailDeliverySummary
  emailWebhookConfigured: boolean
}) {
  const url = useHealthUrlState()
  const statusRaw = url.get('d_es')
  const status: EmailStatus | 'all' = EMAIL_STATUS_OPTIONS.some((o) => o.value === statusRaw) ? (statusRaw as EmailStatus) : 'all'
  const category = url.get('d_ec') ?? 'all'
  const recipient = url.get('d_to') ?? ''
  const [recipientText, setRecipientText] = useDebouncedUrlText('d_to')
  const setStatus = (v: EmailStatus | 'all') => url.set({ d_es: v === 'all' ? null : v })
  const setCategory = (v: string) => url.set({ d_ec: v === 'all' ? null : v })
  // Every category ever recorded (backend categoryOptions), not just this window's — falls back for older backends.
  const categories = Array.from(
    new Set([...(email.categoryOptions ?? email.byCategory.map((c) => c.category)), ...(category !== 'all' ? [category] : [])]),
  )
  const recipientTooShort = recipient.trim().length > 0 && recipient.trim().length < 3
  const logQuery = useHealthEmailLog(range, {
    status: status === 'all' ? undefined : status,
    category: category === 'all' ? undefined : category,
    recipient,
  })
  // True right after range/status/category changes, until that refetch
  // settles — renders a full skeleton for a deliberate filter change rather
  // than fading the previous (now-stale) list underneath a spinner.
  const isFilterChanging = useFilterChangeSkeleton(`${range}|${status}|${category}|${recipient}`, logQuery.isFetching)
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
          <FilterTextInput
            label="Recipient contains"
            placeholder="Recipient email…"
            value={recipientText}
            onChange={setRecipientText}
            className="w-full sm:w-56"
            invalidHint={recipientTooShort ? 'Type at least 3 characters.' : undefined}
          />
          {categories.length > 0 && (
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="h-7 w-[160px] text-xs">
                <SelectValue placeholder="All categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                {categories.map((c) => (
                  <SelectItem key={c} value={c}>
                    {categoryLabel(c)}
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

