'use client'

import { useCallback, useRef, useState } from 'react'
import { toast } from 'sonner'
import { useUser } from '@/app/context/UserContext'
import { useFetchCoinBalance } from '@/lib/userStore'

/**
 * Opens Razorpay for EXACTLY the joule amount passed in, then resolves once the purchase is
 * verified and the cached balance is refreshed — so a caller blocked on "insufficient
 * balance" (funding a bounty milestone, publishing a bounty) can top up inline and
 * immediately retry the same action, instead of being sent off to a separate pricing page.
 *
 * Reuses the platform's existing, already-verified purchase pipeline end to end: the new
 * buy-coins-custom endpoint (the only new backend code — buy-coins.ts has no arbitrary-
 * amount path) for order creation, and the unmodified /api/verify-razorpay for verification
 * and crediting. Nothing about the general package-purchase flow is touched.
 */
export function useJouleTopup() {
  const { user } = useUser()
  const fetchCoinBalance = useFetchCoinBalance()
  const [isProcessing, setIsProcessing] = useState(false)
  const scriptLoadedRef = useRef(false)

  const loadRazorpayScript = useCallback(() => {
    if (scriptLoadedRef.current || (window as any).Razorpay) {
      scriptLoadedRef.current = true
      return Promise.resolve(true)
    }
    return new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = 'https://checkout.razorpay.com/v1/checkout.js'
      script.onload = () => { scriptLoadedRef.current = true; resolve(true) }
      script.onerror = () => reject(new Error('Failed to load Razorpay script'))
      document.body.appendChild(script)
    })
  }, [])

  /**
   * Resolves true once the joules are confirmed credited, false on cancel/failure.
   * `onCheckoutOpening` fires right before Razorpay's own UI takes over the screen — the
   * caller's own "processing" state (a modal, a disabled button) should hold through the
   * script-load + order-creation network gap before that point, then hand off cleanly
   * instead of leaving a blank moment between the caller's UI closing and Razorpay opening.
   */
  const topUp = useCallback(async (coins: number, onCheckoutOpening?: () => void): Promise<boolean> => {
    if (!coins || coins <= 0) return false
    setIsProcessing(true)
    try {
      await loadRazorpayScript()

      const orderRes = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/orders/buy-coins-custom`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ coins }),
        },
      )
      const orderBody = await orderRes.json()
      if (!orderBody?.success) {
        toast.error(orderBody?.message || 'Could not start the top-up. Please try again.')
        return false
      }

      const { id, receipt, amount, currency } = orderBody.data

      return await new Promise<boolean>((resolve) => {
        const options = {
          key: process.env.NEXT_PUBLIC_RAZORPAY_KEY,
          amount: String(amount),
          currency: currency || 'INR',
          name: 'RentPrompts',
          description: `Top up ${coins.toLocaleString()} joules`,
          order_id: id,
          prefill: {
            name: (user as any)?.user_name || '',
            email: (user as any)?.email || '',
          },
          theme: { color: '#3399cc' },
          modal: {
            // The user closed the checkout without paying — resolve false rather than
            // leaving the caller's own loading state hanging forever.
            ondismiss: () => resolve(false),
          },
          handler: async (response: any) => {
            try {
              const verifyRes = await fetch(
                `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/verify-razorpay`,
                {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  credentials: 'include',
                  body: JSON.stringify({
                    orderCreationId: receipt,
                    razorpayPaymentId: response.razorpay_payment_id,
                    razorpayOrderId: response.razorpay_order_id,
                    razorpaySignature: response.razorpay_signature,
                  }),
                },
              )
              const verifyBody = await verifyRes.json()
              if (verifyRes.ok && verifyBody?.data?.status === 'completed' && verifyBody?.data?.isPaid === true) {
                await fetchCoinBalance()
                toast.success(`${coins.toLocaleString()} joules added.`)
                resolve(true)
              } else if (verifyBody?.data?.status === 'pending') {
                toast.loading('Your payment is pending — it will be credited once confirmed.')
                resolve(false)
              } else {
                toast.error('Payment could not be verified. Please try again.')
                resolve(false)
              }
            } catch (err) {
              console.error('[useJouleTopup] Verification failed:', err)
              toast.error('Payment could not be verified. Please try again.')
              resolve(false)
            }
          },
        } as any
        const paymentObject = new (window as any).Razorpay(options)
        onCheckoutOpening?.()
        paymentObject.open()
      })
    } catch (err) {
      console.error('[useJouleTopup] Top-up failed:', err)
      toast.error('Could not open the payment window. Please try again.')
      return false
    } finally {
      setIsProcessing(false)
    }
  }, [loadRazorpayScript, user, fetchCoinBalance])

  return { topUp, isProcessing }
}
