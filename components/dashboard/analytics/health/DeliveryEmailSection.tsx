'use client'

import { Fragment, useMemo, useState } from 'react'
import { AlertTriangle, ChevronDown, ChevronRight, Clock, Loader2, Mail, MailCheck, MailOpen, Send, ShieldAlert, XCircle } from 'lucide-react'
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
import { KpiTile, KpiTileSkeleton } from './KpiTile'
import { CopyButton } from './CopyButton'
import { FilterTextInput } from './FilterControls'
import { Timestamp } from './Timestamp'
import { formatPct } from './format'
import {
  CategoryBreakdown,
  CategoryBreakdownSkeleton,
  CategoryPill,
  Detail,
  EMAIL_STATUS_CONFIG,
  EMAIL_STATUS_OPTIONS,
  EmptyBlock,
  ErrorBlock,
  categoryLabel,
  SectionCard,
  StatusChip,
  SubHeading,
  TimelineList,
  maskEmail,
  rangeText,
  safeRate,
  type TimelineStepData,
} from './deliveryShared'
import { useDebouncedUrlText, useHealthUrlState } from './useHealthUrlState'
import { cn } from '@/lib/utils'

const ms = (iso?: string) => (iso ? Date.parse(iso) : NaN)

/**
 * Lifecycle for one email. Created -> Sent -> Delivered -> Opened is the happy path; Bounced, Complained,
 * Delayed and Failed are branches that only appear when they happened. The gap on each step is measured
 * from the latest earlier step that has a timestamp. Only fields the API returns are used: there is no
 * failure timestamp, so a failed send shows no time.
 */
function buildEmailTimeline(row: EmailLogRow): TimelineStepData[] {
  const st = row.status
  const failed = st === 'failed'
  const delivered = Boolean(row.deliveredAt) || st === 'delivered' || st === 'opened' || st === 'clicked'
  const opened = Boolean(row.openedAt) || st === 'opened' || st === 'clicked'
  const bounced = Boolean(row.bouncedAt) || st === 'bounced'
  const complained = Boolean(row.complainedAt) || st === 'complained'

  const steps: TimelineStepData[] = [{ key: 'created', label: 'Created', at: row.createdAt, reached: true }]
  steps.push(
    failed
      ? { key: 'sent', label: 'Sent', reached: false, note: 'Never sent — the send attempt failed' }
      : { key: 'sent', label: 'Sent', at: row.sentAt, reached: true },
  )
  if (!failed) steps.push({ key: 'delivered', label: 'Delivered', at: row.deliveredAt, reached: delivered })
  if (!failed && !bounced) steps.push({ key: 'opened', label: 'Opened', at: row.openedAt, reached: opened })
  if (st === 'delayed') steps.push({ key: 'delayed', label: 'Delayed', reached: true, tone: 'neutral', note: 'Provider reported a delay — time not recorded' })
  if (bounced) steps.push({ key: 'bounced', label: 'Bounced', at: row.bouncedAt, reached: true, tone: 'danger' })
  if (complained) steps.push({ key: 'complained', label: 'Complained', at: row.complainedAt, reached: true, tone: 'danger' })
  if (failed) steps.push({ key: 'failed', label: 'Failed', reached: true, tone: 'danger', note: 'Failure time is not recorded separately' })

  // Gaps: from the latest earlier step that has a time.
  const timed: number[] = []
  for (const s of steps) {
    const t = ms(s.at)
    if (s.reached && !Number.isNaN(t)) {
      const earlier = timed.filter((x) => x <= t)
      if (earlier.length > 0) s.gapMs = t - Math.max(...earlier)
      timed.push(t)
    }
  }
  return steps
}

const COLS = 7

function EmailRowView({ row, open, onToggle }: { row: EmailLogRow; open: boolean; onToggle: () => void }) {
  const cfg = EMAIL_STATUS_CONFIG[row.status] ?? EMAIL_STATUS_CONFIG.sent
  const detailId = `email-detail-${row.id}`
  const steps = useMemo(() => buildEmailTimeline(row), [row])

  return (
    <Fragment>
      <tr onClick={onToggle} className={cn('cursor-pointer border-t align-top transition-colors hover:bg-muted/30', open && 'bg-muted/20')}>
        <td className="w-8 py-2 pl-2 pr-0">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={detailId}
            aria-label={`${open ? 'Collapse' : 'Expand'} delivery details for ${row.subject || 'email'}`}
            className="rounded p-1 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {open ? <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" /> : <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />}
          </button>
        </td>
        <td className="whitespace-nowrap px-3 py-2 text-xs">
          <Timestamp value={row.createdAt} />
        </td>
        <td className="whitespace-nowrap px-3 py-2 font-mono text-xs text-foreground">{maskEmail(row.to)}</td>
        <td className="max-w-[18rem] px-3 py-2 text-xs text-foreground">
          <span className="line-clamp-2 break-words" title={row.subject}>
            {row.subject || '(no subject)'}
          </span>
        </td>
        <td className="px-3 py-2">
          <CategoryPill category={row.category} />
        </td>
        <td className="px-3 py-2">
          <StatusChip label={cfg.label} icon={cfg.icon} tone={cfg.tone} />
        </td>
        <td className="whitespace-nowrap px-3 py-2 text-xs text-muted-foreground">{row.source === 'webhook' ? 'Webhook' : 'App'}</td>
      </tr>
      {open && (
        <tr id={detailId} className="border-t bg-muted/10">
          <td colSpan={COLS} className="px-4 py-4 sm:px-6">
            <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
              <div className="space-y-2">
                <SubHeading>Delivery timeline</SubHeading>
                <TimelineList steps={steps} />
              </div>
              <div className="space-y-4">
                {row.errorMessage && (
                  <div className="rounded border border-status-danger/30 bg-status-danger/5 p-3">
                    <p className="mb-1 flex items-center gap-1 text-[11px] font-medium uppercase tracking-wide text-status-danger">
                      <XCircle className="h-3 w-3" aria-hidden="true" /> Error message
                    </p>
                    <p className="whitespace-pre-wrap break-words font-mono text-xs text-foreground">{row.errorMessage}</p>
                  </div>
                )}
                <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Detail label="Recipient">
                    <span className="font-mono">{row.to}</span>
                  </Detail>
                  <Detail label="From">{row.fromAddress ? <span className="font-mono">{row.fromAddress}</span> : <span className="text-muted-foreground">Not recorded</span>}</Detail>
                  <Detail label="Subject" className="sm:col-span-2">
                    {row.subject || '(no subject)'}
                  </Detail>
                  <Detail label="Source">
                    {row.source === 'webhook' ? 'Created by a provider webhook event (the send was not logged by the app)' : 'Logged by the app when it sent the email'}
                  </Detail>
                  <Detail label="Resend message ID">
                    {row.resendId ? (
                      <span className="inline-flex max-w-full items-center gap-2 rounded border bg-card px-2 py-1">
                        <span className="truncate font-mono">{row.resendId}</span>
                        <CopyButton text={row.resendId} ariaLabel="Copy Resend message id" />
                      </span>
                    ) : (
                      <span className="text-muted-foreground">None recorded</span>
                    )}
                  </Detail>
                </dl>
              </div>
            </div>
          </td>
        </tr>
      )}
    </Fragment>
  )
}

const HEADERS = ['', 'Time', 'Recipient', 'Subject', 'Category', 'Status', 'Source']

function TableShell({ children, busy }: { children: React.ReactNode; busy?: boolean }) {
  return (
    <div className={cn('overflow-x-auto rounded border transition-opacity', busy && 'opacity-50')}>
      <table className="w-full min-w-[820px] border-collapse text-left">
        <caption className="sr-only">Recent emails, newest first. Select a row to see its delivery timeline.</caption>
        <thead className="bg-muted/40">
          <tr>
            {HEADERS.map((h, i) => (
              <th key={i} scope="col" className="px-3 py-2 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                {h || <span className="sr-only">Expand</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  )
}

function SkeletonRows() {
  return (
    <>
      {[...Array(5)].map((_, i) => (
        <tr key={i} className="border-t">
          <td className="py-3 pl-3">
            <Skeleton className="h-3 w-3 rounded-sm" />
          </td>
          <td className="px-3 py-3 space-y-1">
            <Skeleton className="h-3 w-32" />
            <Skeleton className="h-2.5 w-14" />
          </td>
          <td className="px-3 py-3">
            <Skeleton className="h-3 w-36" />
          </td>
          <td className="px-3 py-3">
            <Skeleton className="h-3 w-56" />
          </td>
          <td className="px-3 py-3">
            <Skeleton className="h-5 w-20 rounded-full" />
          </td>
          <td className="px-3 py-3">
            <Skeleton className="h-5 w-20 rounded-full" />
          </td>
          <td className="px-3 py-3">
            <Skeleton className="h-3 w-10" />
          </td>
        </tr>
      ))}
    </>
  )
}

function KpiGrid({ email, webhookConfigured }: { email: EmailDeliverySummary; webhookConfigured: boolean }) {
  const needsWebhook = webhookConfigured ? undefined : 'Needs Resend webhook'
  const rate = (fraction: number | null) => (fraction === null ? '—' : formatPct(fraction))
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <KpiTile
        label="Sent"
        icon={Send}
        color="bg-muted text-muted-foreground"
        info="Send attempts that did not fail outright (attempted minus failed). Recorded by the app at send time, so this does not depend on the provider webhook."
        content={
          <>
            <h2 className="text-2xl font-bold tabular-nums text-foreground">{email.sent.toLocaleString()}</h2>
            <p className="mt-1 text-[11px] text-muted-foreground">{email.attempted.toLocaleString()} attempted</p>
          </>
        }
      />
      <KpiTile
        label="Delivered"
        icon={MailCheck}
        color="bg-status-success/10 text-status-success"
        info="Confirmed delivered by the Resend webhook (includes emails later opened or clicked). If the webhook is not configured this reads 0, which means unmeasured, not that nothing arrived."
        content={
          <>
            <h2 className="text-2xl font-bold tabular-nums text-foreground">
              {email.delivered.toLocaleString()}
              <span className="ml-1.5 text-sm font-normal text-muted-foreground">{rate(safeRate(email.delivered, email.sent))}</span>
            </h2>
            <p className="mt-1 text-[11px] text-muted-foreground">{needsWebhook ?? 'of sent'}</p>
          </>
        }
      />
      <KpiTile
        label="Opened"
        icon={MailOpen}
        color="bg-status-success/10 text-status-success"
        info="Open events reported by the Resend webhook (includes clicked). Same webhook dependency as Delivered; email clients that block tracking pixels are never counted, so this understates real opens."
        content={
          <>
            <h2 className="text-2xl font-bold tabular-nums text-foreground">
              {email.opened.toLocaleString()}
              <span className="ml-1.5 text-sm font-normal text-muted-foreground">{rate(safeRate(email.opened, email.delivered))}</span>
            </h2>
            <p className="mt-1 text-[11px] text-muted-foreground">{needsWebhook ?? 'of delivered'}</p>
          </>
        }
      />
      <KpiTile
        label="Bounced"
        icon={XCircle}
        color={email.bounced > 0 ? 'bg-status-danger/10 text-status-danger' : 'bg-muted text-muted-foreground'}
        info="The receiving server rejected the email (invalid address, full mailbox, blocked). Reported by the Resend webhook."
        content={
          <>
            <h2 className={cn('text-2xl font-bold tabular-nums', email.bounced > 0 ? 'text-status-danger' : 'text-foreground')}>
              {email.bounced.toLocaleString()}
              <span className="ml-1.5 text-sm font-normal text-muted-foreground">{rate(safeRate(email.bounced, email.sent))}</span>
            </h2>
            <p className="mt-1 text-[11px] text-muted-foreground">{needsWebhook ?? 'of sent'}</p>
          </>
        }
      />
      <KpiTile
        label="Complained"
        icon={ShieldAlert}
        color={email.complained > 0 ? 'bg-status-danger/10 text-status-danger' : 'bg-muted text-muted-foreground'}
        info="The recipient marked the email as spam. Worth investigating quickly: repeated complaints can hurt sender reputation."
        content={
          <>
            <h2 className={cn('text-2xl font-bold tabular-nums', email.complained > 0 ? 'text-status-danger' : 'text-foreground')}>
              {email.complained.toLocaleString()}
              <span className="ml-1.5 text-sm font-normal text-muted-foreground">{rate(safeRate(email.complained, email.sent))}</span>
            </h2>
            <p className="mt-1 text-[11px] text-muted-foreground">{needsWebhook ?? 'of sent'}</p>
          </>
        }
      />
      <KpiTile
        label="Failed"
        icon={XCircle}
        color={email.failed > 0 ? 'bg-status-danger/10 text-status-danger' : 'bg-muted text-muted-foreground'}
        info="The send itself errored before Resend accepted it. Logged by the app at send time; open a row to read the error message."
        content={
          <>
            <h2 className={cn('text-2xl font-bold tabular-nums', email.failed > 0 ? 'text-status-danger' : 'text-foreground')}>
              {email.failed.toLocaleString()}
              <span className="ml-1.5 text-sm font-normal text-muted-foreground">{rate(safeRate(email.failed, email.attempted))}</span>
            </h2>
            <p className="mt-1 text-[11px] text-muted-foreground">of attempted</p>
          </>
        }
      />
      <KpiTile
        label="Delayed"
        icon={Clock}
        color={email.delayed > 0 ? 'bg-status-warning/10 text-status-warning' : 'bg-muted text-muted-foreground'}
        info="Emails whose latest status is Delayed: the provider reported a temporary delivery delay."
        content={
          <>
            <h2 className={cn('text-2xl font-bold tabular-nums', email.delayed > 0 ? 'text-status-warning' : 'text-foreground')}>{email.delayed.toLocaleString()}</h2>
            <p className="mt-1 text-[11px] text-muted-foreground">{needsWebhook ?? 'currently delayed'}</p>
          </>
        }
      />
      <KpiTile
        label="Delivery rate"
        icon={MailCheck}
        color="bg-muted text-muted-foreground"
        info="Delivered divided by sent, as reported by the API."
        value={rate(safeRate(email.delivered, email.sent))}
      />
    </div>
  )
}

function KpiGridSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {[...Array(8)].map((_, i) => (
        <KpiTileSkeleton key={i} />
      ))}
    </div>
  )
}

/**
 * The email half of the Delivery tab: summary KPIs, category breakdown and a filterable log table whose rows
 * expand into a per-email delivery timeline.
 */
export function EmailDeliverySection({
  range,
  email,
  emailWebhookConfigured,
  loading,
}: {
  range: DeliveryRange
  email?: EmailDeliverySummary
  emailWebhookConfigured?: boolean
  loading: boolean
}) {
  const url = useHealthUrlState()
  const statusRaw = url.get('d_es')
  const status: EmailStatus | 'all' = EMAIL_STATUS_OPTIONS.some((o) => o.value === statusRaw) ? (statusRaw as EmailStatus) : 'all'
  const category = url.get('d_ec') ?? 'all'
  const recipient = url.get('d_to') ?? ''
  const [recipientText, setRecipientText] = useDebouncedUrlText('d_to')
  const [subjectText, setSubjectText] = useState('')
  const [openId, setOpenId] = useState<string | null>(null)
  const setStatus = (v: EmailStatus | 'all') => url.set({ d_es: v === 'all' ? null : v })
  const setCategory = (v: string) => url.set({ d_ec: v === 'all' ? null : v })
  // Every category ever recorded (backend categoryOptions), not just this window's.
  const categories = Array.from(
    new Set([...(email?.categoryOptions ?? email?.byCategory.map((c) => c.category) ?? []), ...(category !== 'all' ? [category] : [])]),
  )
  const recipientTooShort = recipient.trim().length > 0 && recipient.trim().length < 3
  const logQuery = useHealthEmailLog(range, {
    status: status === 'all' ? undefined : status,
    category: category === 'all' ? undefined : category,
    recipient,
  })
  const isFilterChanging = useFilterChangeSkeleton(`${range}|${status}|${category}|${recipient}`, logQuery.isFetching)
  const showLogSkeleton = logQuery.isPending || isFilterChanging
  const isUpdating = logQuery.isFetching && !logQuery.isPending && !isFilterChanging

  const subjectNeedle = subjectText.trim().toLowerCase()
  const rows = useMemo(() => {
    const all = logQuery.data?.emails ?? []
    return subjectNeedle ? all.filter((r) => (r.subject ?? '').toLowerCase().includes(subjectNeedle)) : all
  }, [logQuery.data, subjectNeedle])
  const anyFilter = status !== 'all' || category !== 'all' || recipient.trim().length > 0

  const showSummarySkeleton = loading || !email

  return (
    <SectionCard
      title="Email"
      icon={Mail}
      aside={email ? <span className="tabular-nums">{email.attempted.toLocaleString()} attempted in {rangeText(range)}</span> : undefined}
    >
      {emailWebhookConfigured === false && (
        <p className="flex items-start gap-1.5 rounded border border-status-warning/20 bg-status-warning/5 px-3 py-2 text-xs text-status-warning">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="min-w-0 flex-1 break-words">
            Sent and failed counts are real. Delivered, opened, bounced and complained read 0 because the Resend webhook is not configured yet. Add an endpoint in the Resend
            dashboard pointing at <code className="mx-0.5 font-mono">/api/webhooks/resend</code> and set <code className="font-mono">RESEND_WEBHOOK_SECRET</code>. That means unmeasured, not that nothing happened.
          </span>
        </p>
      )}

      {email && email.sampled && (
        <p className="flex items-start gap-1.5 rounded border border-status-warning/20 bg-status-warning/5 px-3 py-2 text-xs text-status-warning">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Email counts are capped: {email.totalInRange.toLocaleString()} emails were sent in this range but only the first 20,000 were counted.
        </p>
      )}

      {showSummarySkeleton || !email ? <KpiGridSkeleton /> : <KpiGrid email={email} webhookConfigured={emailWebhookConfigured !== false} />}

      {email && email.attempted === 0 ? (
        <EmptyBlock icon={Mail} title={`No emails were sent in ${rangeText(range)}`} hint="Try a longer range. Emails appear here as soon as the app attempts to send one." />
      ) : (
        <>
          <div className="space-y-2">
            <SubHeading>By category</SubHeading>
            {showSummarySkeleton || !email ? <CategoryBreakdownSkeleton /> : <CategoryBreakdown items={email.byCategory} emptyText="No categorised emails in this range." />}
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <SubHeading>Email log</SubHeading>
              {isUpdating && <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" aria-label="Updating" />}
            </div>
            <div className="flex flex-wrap items-start gap-2">
              <Select value={status} onValueChange={(v) => setStatus(v as EmailStatus | 'all')}>
                <SelectTrigger className="h-8 w-[140px] text-xs" aria-label="Filter by status">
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
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="h-8 w-[180px] text-xs" aria-label="Filter by category">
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
              <FilterTextInput
                label="Recipient contains"
                placeholder="Search recipient (3+ chars)…"
                value={recipientText}
                onChange={setRecipientText}
                className="w-full sm:w-56"
                invalidHint={recipientTooShort ? 'Type at least 3 characters.' : undefined}
              />
              <FilterTextInput label="Subject contains" placeholder="Filter loaded subjects…" value={subjectText} onChange={setSubjectText} className="w-full sm:w-56" />
            </div>

            {logQuery.isError && !showLogSkeleton ? (
              <ErrorBlock message="Could not load the email log." onRetry={() => logQuery.refetch()} />
            ) : showLogSkeleton ? (
              <TableShell>
                <SkeletonRows />
              </TableShell>
            ) : rows.length === 0 ? (
              <EmptyBlock
                icon={Mail}
                title={
                  subjectNeedle || anyFilter
                    ? 'No emails match these filters'
                    : `No emails were logged in ${rangeText(range)}`
                }
                hint={subjectNeedle || anyFilter ? 'Clear a filter or widen the time range.' : undefined}
              />
            ) : (
              <>
                <TableShell busy={isUpdating}>
                  {rows.map((row) => (
                    <EmailRowView key={row.id} row={row} open={openId === row.id} onToggle={() => setOpenId((cur) => (cur === row.id ? null : row.id))} />
                  ))}
                </TableShell>
                <p className="text-xs text-muted-foreground">
                  {logQuery.data?.truncated ? (
                    <>
                      Showing the {logQuery.data.emails.length} most recent of {logQuery.data.totalInRange.toLocaleString()} matching emails. The list is capped at 100, so older emails in this range are not shown (they are not missing).
                    </>
                  ) : (
                    <>Showing all {logQuery.data?.emails.length ?? 0} matching emails.</>
                  )}
                  {subjectNeedle && ` Subject filter applies to the loaded rows only (${rows.length} shown).`} Recipients are shortened in the table; open a row for the full address.
                </p>
              </>
            )}
          </div>
        </>
      )}
    </SectionCard>
  )
}
