'use client'

import { Info } from 'lucide-react'
import { useHealthDelivery, type DeliveryRange } from '@/app/hooks/use-health-delivery'
import { useFilterChangeSkeleton } from '@/app/hooks/use-filter-change-skeleton'
import { EmailDeliverySection } from './DeliveryEmailSection'
import { NotificationDeliverySection } from './DeliveryNotificationSection'
import { ErrorBlock, SectionCard } from './deliveryShared'

/**
 * The Delivery tab: outbound email and in-app notifications, each with summary KPIs, a category breakdown
 * and a filterable log. Log filters are URL-backed (d_* params).
 */
export function DeliveryTab({ range }: { range: DeliveryRange }) {
  const { data, isPending, isFetching, isError, refetch } = useHealthDelivery(range)
  // True right after the shared range filter changes, until the refetch settles, so tiles show
  // skeletons instead of fading stale numbers from the previous range.
  const isFilterChanging = useFilterChangeSkeleton(range, isFetching)
  const loading = isPending || !data || isFilterChanging

  if (isError) {
    return <ErrorBlock message="Could not load delivery health." onRetry={() => refetch()} />
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-2.5 rounded border border-muted-foreground/20 bg-muted-foreground/5 px-4 py-3 text-xs text-muted-foreground">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span className="min-w-0 flex-1 break-words">
          {data?.scopeNote ??
            'In-app notifications: full coverage. Email: sent and failed are always accurate; delivered, opened, bounced and complained depend on the Resend webhook.'}
        </span>
      </div>

      <EmailDeliverySection range={range} email={loading ? undefined : data?.email} emailWebhookConfigured={data?.emailWebhookConfigured} loading={loading} />

      <NotificationDeliverySection range={range} data={data} loading={loading} />

      <SectionCard title="Still not tracked on this platform">
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded border border-dashed bg-muted/20 px-3 py-2.5">
            <p className="text-xs font-medium text-foreground">Opt-out / unsubscribe</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              No suppression list exists. A recipient who complains is visible above (via the Complained status), but nothing currently stops a future send to that address.
            </p>
          </div>
          <div className="rounded border border-dashed bg-muted/20 px-3 py-2.5">
            <p className="text-xs font-medium text-foreground">Did not arrive</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              A true SMTP-level non-delivery with no bounce event at all. Resend has no webhook for this case, so it stays unmeasured here rather than being counted as delivered.
            </p>
          </div>
        </div>
      </SectionCard>
    </div>
  )
}
