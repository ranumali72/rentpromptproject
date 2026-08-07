'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import Link from 'next/link'
import { ShieldAlert, Loader2, Sparkles } from 'lucide-react'
import { computeChargeWithCommission } from '@/lib/utils/bountyPhaseAmounts'

// One-click "fund this milestone" landing spot for every funding-shortfall email/notification.
export default function FundMilestoneBanner({
  bountyId,
  phaseNumber,
  amount,
}: {
  bountyId: string
  phaseNumber: number
  amount: number
}) {
  const router = useRouter()
  const [isFunding, setIsFunding] = useState(false)
  const [insufficientBalance, setInsufficientBalance] = useState(false)
  // `amount` is the net milestone payout — what actually leaves the creator's balance is
  // that plus platform commission, same math already shown at bounty-creation time.
  const { total, commission } = computeChargeWithCommission(amount)

  const handleFund = async () => {
    if (isFunding) return
    setIsFunding(true)
    setInsufficientBalance(false)
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties/retry-phase-funding/${bountyId}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ phaseNumber }),
        },
      )
      const data = await res.json().catch(() => null)
      if (res.ok) {
        toast.success(data?.message || `Milestone ${phaseNumber} funded.`)
        router.refresh()
      } else {
        if (data?.code === 'insufficient_balance') setInsufficientBalance(true)
        toast.error(data?.message || 'Could not fund this milestone.')
      }
    } catch {
      toast.error('Could not fund this milestone.')
    } finally {
      setIsFunding(false)
    }
  }

  return (
    <div className="mb-5 rounded-2xl border-2 border-status-warning/40 bg-status-warning/10 px-4 sm:px-5 py-3.5 sm:py-4 flex flex-col sm:flex-row sm:items-center gap-3">
      <ShieldAlert className="w-5 h-5 text-status-warning flex-shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold text-status-warning">
          Milestone {phaseNumber} needs {amount.toLocaleString()} joules to start
        </p>
        <p className="text-xs sm:text-sm text-status-warning/90 mt-0.5 leading-relaxed">
          <span className="font-semibold">
            {total.toLocaleString()} joules will be charged from your balance
          </span>{' '}
          ({amount.toLocaleString()} milestone + {commission.toLocaleString()} platform commission).{' '}
          Your approved applicant can&apos;t submit work for this milestone until it&apos;s funded.
          {insufficientBalance && (
            <>
              {' '}Your balance is short —{' '}
              <Link href="/pricing" className="underline font-semibold hover:text-status-warning">
                recharge
              </Link>
              {' '}first, then fund it below.
            </>
          )}
        </p>
      </div>
      <button
        type="button"
        onClick={handleFund}
        disabled={isFunding}
        className="flex-shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-status-warning text-status-warning-fg font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-50"
      >
        {isFunding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
        {isFunding ? 'Funding…' : `Fund Milestone ${phaseNumber}`}
      </button>
    </div>
  )
}
