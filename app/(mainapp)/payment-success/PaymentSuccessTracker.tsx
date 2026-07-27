'use client'

import { useEffect, useRef } from 'react'
import { trackVerifiedPurchase } from '@/lib/purchaseTracking'

/**
 * Fires the Purchase pixel once the order is completed — backend-gated
 * (see lib/purchaseTracking.ts) so a refresh can't fire it twice.
 *
 * Only PAYMENT_SUCCESS is fired here, not JOULES_PURCHASE_COMPLETED — the
 * backend already emits that server-side; firing both would double-count.
 */
export default function PaymentSuccessTracker({
  orderId,
  status,
}: {
  orderId: string
  status: string
  revenue?: number
  credits?: number
  paymentMethod?: string
}) {
  const fired = useRef(false)

  useEffect(() => {
    if (fired.current || status !== 'completed') return
    fired.current = true
    trackVerifiedPurchase('joules', orderId)
  }, [])

  return null
}
