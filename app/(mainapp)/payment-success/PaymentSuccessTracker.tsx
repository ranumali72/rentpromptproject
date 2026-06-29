'use client'

import { useEffect, useRef } from 'react'
import { track } from '@/lib/analytics'

/**
 * Fires the client-side PAYMENT_SUCCESS conversion once, when the order is
 * completed. Rendered by the (server) payment-success page.
 *
 * Only PAYMENT_SUCCESS is fired here (→ Meta Purchase + GA4 purchase, deduped
 * by eventId=order_id). We deliberately do NOT also fire JOULES_PURCHASE_COMPLETED
 * on the client — the backend already emits that server-side, so firing both
 * would double-count revenue in GA4/PostHog.
 */
export default function PaymentSuccessTracker({
  orderId,
  status,
  revenue,
  credits,
  paymentMethod,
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
    track(
      'PAYMENT_SUCCESS',
      {
        revenue,
        currency: 'INR',
        purchase_type: 'credits',
        payment_provider: paymentMethod,
        credits_added: credits,
        order_id: orderId,
      },
      { eventId: orderId },
    )
  }, [])

  return null
}
