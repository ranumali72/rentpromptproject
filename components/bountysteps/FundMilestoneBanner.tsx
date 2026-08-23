'use client'

import { useState } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { ShieldAlert, Loader2, Sparkles, Wallet } from 'lucide-react'
import { computeChargeWithCommission } from '@/lib/utils/bountyPhaseAmounts'
import { useJouleTopup } from '@/hooks/useJouleTopup'
import { useWithdrawableBalance, useBalanceLoaded } from '@/lib/userStore'

// Same joule icon asset/treatment used across the create-bounty flow.
const JouleIcon = ({ size = 13 }: { size?: number }) => (
  <Image
    src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
    alt=""
    width={size}
    height={size}
    className="-rotate-45 inline-block flex-shrink-0"
  />
)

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
  const { topUp, isProcessing: isToppingUp } = useJouleTopup()
  // Discounted joules can't fund a bounty — the backend enforces this atomically; this reads
  // the same withdrawable figure so the UI never offers "Fund" when the real balance can't
  // actually cover it.
  const coinBalance = useWithdrawableBalance()
  const balanceLoaded = useBalanceLoaded()
  // `amount` is the net milestone payout — what actually leaves the creator's balance is
  // that plus platform commission, same math already shown at bounty-creation time.
  const { total, commission } = computeChargeWithCommission(amount)
  const shortfall = Math.max(0, Math.ceil(total - coinBalance))
  // Decide UP FRONT which of the two paths to offer, from the live balance — not only after
  // a failed attempt. Gated on balanceLoaded so the app-wide balance store hydrating a tick
  // after mount can never flash a false "you're short" before the real number is in; the
  // plain Fund button (optimistic default) is safe either way since the backend's own atomic
  // balance check is still the real guard regardless of what this banner shows.
  const needsTopUp = balanceLoaded && shortfall > 0

  const handleFund = async () => {
    if (isFunding) return
    setIsFunding(true)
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
        toast.error(data?.message || 'Could not fund this milestone.')
      }
    } catch {
      toast.error('Could not fund this milestone.')
    } finally {
      setIsFunding(false)
    }
  }

  // Top up exactly the shortfall, then immediately retry the same fund action — the creator
  // never has to leave this page or click twice.
  const handleTopUpAndFund = async () => {
    if (shortfall <= 0) return
    const credited = await topUp(shortfall)
    if (credited) await handleFund()
  }

  return (
    <div className="mb-5 rounded-2xl border-2 border-status-warning/40 bg-status-warning/10 px-4 sm:px-5 py-3.5 sm:py-4 flex flex-col sm:flex-row sm:items-center gap-3">
      <ShieldAlert className="w-5 h-5 text-status-warning flex-shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold text-foreground flex items-center flex-wrap gap-x-1.5">
          Milestone {phaseNumber} needs
          <span className="inline-flex items-center gap-1 text-status-warning">
            <JouleIcon size={13} />
            {amount.toLocaleString()}
          </span>
          joules to start
        </p>
        <p className="text-xs sm:text-sm text-foreground/85 mt-0.5 leading-relaxed">
          <span className="inline-flex items-center gap-1 font-bold text-status-warning">
            <JouleIcon size={12} />
            {total.toLocaleString()}
          </span>{' '}
          joules will be charged from your balance (
          <span className="font-bold text-status-warning">{amount.toLocaleString()}</span> milestone{' '}
          + <span className="font-bold text-status-warning">{commission.toLocaleString()}</span> platform
          commission). Your approved applicant can&apos;t submit work for this milestone until it&apos;s funded.
          {needsTopUp && (
            <>
              {' '}Your balance is short by{' '}
              <span className="font-bold text-status-warning">{shortfall.toLocaleString()} joules</span>.
            </>
          )}
        </p>
      </div>
      {needsTopUp ? (
        <button
          type="button"
          onClick={handleTopUpAndFund}
          disabled={isToppingUp || isFunding}
          className="flex-shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-status-warning text-status-warning-fg font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          {isToppingUp || isFunding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wallet className="h-4 w-4" />}
          {isToppingUp ? 'Opening payment…' : isFunding ? 'Funding…' : `Add ${shortfall.toLocaleString()} joules & fund`}
        </button>
      ) : (
        <button
          type="button"
          onClick={handleFund}
          disabled={isFunding}
          className="flex-shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-status-warning text-status-warning-fg font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          {isFunding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          {isFunding ? 'Funding…' : `Fund Milestone ${phaseNumber}`}
        </button>
      )}
    </div>
  )
}
