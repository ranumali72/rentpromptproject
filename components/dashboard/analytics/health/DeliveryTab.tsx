'use client'

import { Info, MailOpen, MessageSquare, RotateCcw, Send, Timer, XCircle } from 'lucide-react'
import { useHealthDelivery, type DeliveryRange } from '@/app/hooks/use-health-delivery'
import { useFilterChangeSkeleton } from '@/app/hooks/use-filter-change-skeleton'
import { KpiTile, KpiTileSkeleton } from './KpiTile'
import { formatDuration } from './deliveryShared'
import { EmailDeliverySection } from './DeliveryEmailSection'
import { NotificationLogSection } from './DeliveryNotificationSection'

/**
 * The Delivery tab: in-app notifications (full coverage) and outbound email.
 * The two filterable logs live in DeliveryNotificationSection.tsx and
 * DeliveryEmailSection.tsx; their filters are URL-backed (d_* params).
 */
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
            <NotificationLogSection range={range} byCategory={data?.byCategory ?? []} categoryOptions={data?.categoryOptions} />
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
