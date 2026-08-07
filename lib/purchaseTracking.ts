'use client'

import { track } from './analytics'

export type PurchaseOrderType = 'product' | 'course' | 'workshop' | 'rapp' | 'joules'

/** What the backend gate returns. The browser decides nothing itself. */
interface PurchaseTrackingStatus {
  eligible: boolean
  alreadyTracked: boolean
  value: number
  currency: string
  contentIds?: string[]
  contentName?: string
  contentCategory?: string
  trafficSource?: string
  isMetaAttributed?: boolean
  utmSource?: string
  utmCampaign?: string
  utmContent?: string
}

/**
 * Fires the Meta Purchase pixel on success pages, gated by the backend (paid,
 * non-zero, not internal QA, not already claimed). The URL is never trusted.
 */
export async function trackVerifiedPurchase(
  type: PurchaseOrderType,
  orderId: string | null | undefined,
): Promise<void> {
  if (!orderId) return
  const base = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL
  // orderId comes from a URL param — encode so a malformed link can't reshape the request path.
  const safeType = encodeURIComponent(type)
  const safeOrderId = encodeURIComponent(orderId)

  try {
    const statusRes = await fetch(`${base}/api/purchase-tracking/${safeType}/${safeOrderId}`)
    if (!statusRes.ok) return
    const status: PurchaseTrackingStatus = await statusRes.json()
    if (!status.eligible || status.alreadyTracked) return

    // Claim before firing so two near-simultaneous loads can't both fire — only the claim winner does.
    const claimRes = await fetch(`${base}/api/purchase-tracking/${safeType}/${safeOrderId}/claim`, {
      method: 'POST',
    })
    if (!claimRes.ok) return
    const claimResult = await claimRes.json()
    if (!claimResult.claimed) return

    // Same campaign params the CAPI event sends, so the two can be reconciled.
    const attributionProps = {
      traffic_source: status.trafficSource,
      is_meta_attributed: status.isMetaAttributed,
      utm_source: status.utmSource,
      utm_campaign: status.utmCampaign,
      utm_content: status.utmContent,
    }

    track(
      'PAYMENT_SUCCESS',
      {
        currency: status.currency,
        value: status.value,
        revenue: status.value,
        purchase_type: type,
        item_name: status.contentName,
        order_id: orderId,
        ...attributionProps,
      },
      { eventId: orderId },
    )

    // ProductPurchase / ProductPurchaseMeta are server-side only (see
    // sendMetaProductPurchase) — one emitter, so one sale can't be counted twice.
    // event_id dedup is only guaranteed for standard events like Purchase above.
  } catch {
    /* never break the success page over an analytics call */
  }
}
