'use client'

import { track } from './analytics'

export type PurchaseOrderType = 'product' | 'course' | 'workshop' | 'rapp' | 'joules'

/**
 * Fires the Meta Purchase pixel for /thank-you and /payment-success pages,
 * gated by the backend (order must be `_isPaid` and not already claimed) —
 * never trusts the URL for eligibility or for the value/name sent to Meta.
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
    const status = await statusRes.json()
    if (!status.eligible || status.alreadyTracked) return

    // Claim before firing so two near-simultaneous loads can't both fire — only the claim winner does.
    const claimRes = await fetch(`${base}/api/purchase-tracking/${safeType}/${safeOrderId}/claim`, {
      method: 'POST',
    })
    if (!claimRes.ok) return
    const claimResult = await claimRes.json()
    if (!claimResult.claimed) return

    track(
      'PAYMENT_SUCCESS',
      {
        currency: status.currency,
        value: status.value,
        revenue: status.value,
        purchase_type: type,
        item_name: status.contentName,
        order_id: orderId,
      },
      { eventId: orderId },
    )
  } catch {
    /* never break the success page over an analytics call */
  }
}
