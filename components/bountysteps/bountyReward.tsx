import React, { useEffect, useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import { SpaceModal } from '@/components/SpaceModal'
import { Button } from '../ui/button'
import { toast } from 'sonner'
import { motion } from 'framer-motion'
import { CheckCircle, Award, AlertCircle, ArrowRight, Sparkles, Loader2, ShieldAlert, ChevronDown } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useBountyTracking } from '@/hooks/useBountyTracking'
import { computeChargeWithCommission } from '@/lib/utils/bountyPhaseAmounts'
import { useJouleTopup } from '@/hooks/useJouleTopup'
import { useWithdrawableBalance, useBalanceLoaded } from '@/lib/userStore'

// Same joule icon asset/treatment used across the create-bounty flow.
const JouleIcon = ({ size = 14 }: { size?: number }) => (
  <Image
    src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
    alt="J"
    width={size}
    height={size}
    className="-rotate-45 inline-block align-[-2px] flex-shrink-0"
  />
)

interface BountyRewardProps {
  bounty: any
  isAdmin?: boolean
}

interface Applicant {
  id: string
  userId: string
  userName: string
  approach: string
  applicantStatus: 'pending' | 'approved' | 'rejected'
  finalSubmissions?: Array<{
    file: string
    submittedAt: string
    notes?: string
    status?: string
    // Which milestone the work was delivered against — stamped by submitFinalWork.
    // Omitting it here made every payee lookup phase-blind.
    phaseNumber?: number
    filename?: string
    url?: string
  }>
  rewardJoules: number
  relatedFile?: string[]
}

interface Phase {
  phaseNumber: number
  amount: number
  description?: string
  status: 'pending' | 'escrowed' | 'released' | 'refunded'
}

const BountyReward = ({ bounty, isAdmin = false }: BountyRewardProps) => {
  const router = useRouter()
  const { rewardDistributed } = useBountyTracking()
  const [isLoading, setIsLoading] = useState(false)
  const [payableApplicants, setPayableApplicants] = useState<Applicant[]>([])
  const [selected, setSelected] = useState<string | null>(null)
  const [selectedAmounts, setSelectedAmounts] = useState<{ id: string; amount: number }[]>([])
  const [totalAmount, setTotalAmount] = useState(0)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const phases: Phase[] = Array.isArray(bounty.phases) ? bounty.phases : []
  const hasPhases = phases.length > 0
  const sortedPhases = hasPhases ? [...phases].sort((a, b) => a.phaseNumber - b.phaseNumber) : []
  // First not-yet-released phase — never skips past a refunded one (matches the backend and
  // BountyMilestones.tsx). Skipping it here previously let this modal try to fund/release
  // whatever phase came after the halted one, contradicting the backend's rejection of that
  // exact request.
  const nextPhase = hasPhases ? sortedPhases.find((p) => p.status !== 'released') || null : null
  const halted = Boolean(nextPhase && nextPhase.status === 'refunded')
  const allPhasesReleased = hasPhases && !nextPhase
  const targetAmount = hasPhases ? nextPhase?.amount ?? 0 : bounty.estimatedPrice
  // targetAmount is the net payout owed to whoever wins this milestone — funding it actually
  // charges that plus platform commission, same math already shown at bounty-creation time.
  const targetCharge = computeChargeWithCommission(targetAmount)
  // Progressive escrow funds each milestone when its turn comes; 'pending' on the
  // next-up milestone means that auto-funding came up short and it's waiting on the creator.
  const awaitingFunding = Boolean(nextPhase && nextPhase.status === 'pending')
  const [isFunding, setIsFunding] = useState(false)
  const { topUp, isProcessing: isToppingUp } = useJouleTopup()
  // Discounted joules can't fund a bounty — the backend enforces this atomically; this reads
  // the same withdrawable figure so the UI never offers "Fund" when the real balance can't
  // actually cover it.
  const coinBalance = useWithdrawableBalance()
  const balanceLoaded = useBalanceLoaded()
  const shortfall = Math.max(0, Math.ceil(targetCharge.total - coinBalance))
  // Decide up front which of the two paths to offer, from the live balance — not only after
  // a failed attempt. Gated on balanceLoaded so the app-wide balance store hydrating a tick
  // after mount can never flash a false "you're short" before the real number is in.
  const needsTopUp = balanceLoaded && shortfall > 0

  // Release pays out the whole milestone pot in one shot — anyone still pending on this
  // milestone becomes permanently unpayable from it once that happens. Warn before, not
  // after (the 409 "already released" error on Accept is the after).
  const pendingOtherApplicants = hasPhases
    ? (bounty.applicants || []).filter((applicant: Applicant) => {
        const subs = applicant.finalSubmissions || []
        const forThisPhase = (s: { phaseNumber?: number }) => (s.phaseNumber ?? 1) === nextPhase?.phaseNumber
        return (
          subs.some((s) => (s.status === 'pending' || !s.status) && forThisPhase(s)) &&
          !subs.some((s) => s.status === 'accepted' && forThisPhase(s))
        )
      })
    : []

  const handleRetryFunding = async () => {
    if (!nextPhase || isFunding || halted) return
    setIsFunding(true)
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties/retry-phase-funding/${bounty.id}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ phaseNumber: nextPhase.phaseNumber }),
        },
      )
      const data = await res.json().catch(() => null)
      if (res.ok) {
        toast.success(data?.message || `Milestone ${nextPhase.phaseNumber} funded.`)
        router.refresh()
      } else if (data?.code === 'phase_refunded') {
        toast.error(data?.message || 'This milestone was refunded — progress halted there.')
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

  // Top up exactly the shortfall, then immediately retry funding — no separate trip to a
  // pricing page and no second click needed once the payment is confirmed.
  const handleTopUpAndFund = async () => {
    if (shortfall <= 0) return
    const credited = await topUp(shortfall)
    if (credited) await handleRetryFunding()
  }

  useEffect(() => {
    const total = selectedAmounts.reduce((sum, entry) => sum + (entry.amount || 0), 0)
    setTotalAmount(total)
  }, [selectedAmounts])

  // Reset between milestones. The component stays mounted and router.refresh() is soft, so
  // stale amounts survived — and since phases are equal-sized they summed to the next target
  // and arrived pre-validated, one click from paying the wrong milestone's winners.
  const autoSelectedRef = useRef(false)
  useEffect(() => {
    setSelected(null)
    setSelectedAmounts([])
    setTotalAmount(0)
    autoSelectedRef.current = false
  }, [nextPhase?.phaseNumber, isModalOpen])

  // The overwhelmingly common case is one accepted submission getting the whole milestone —
  // skip the expand→type→Max dance and land with it already filled in, still one explicit
  // click away from Release. Gated on a ref (not `selected === null`) so it fires exactly
  // once per open — keying off `selected` instead would re-trigger the instant the creator
  // collapses the card manually, since that also sets `selected` back to null, making the
  // card spring back open and the collapse button appear broken.
  useEffect(() => {
    if (isModalOpen && !autoSelectedRef.current && payableApplicants.length === 1 && targetAmount > 0) {
      autoSelectedRef.current = true
      const onlyWinner = payableApplicants[0]
      setSelected(onlyWinner.userId)
      setSelectedAmounts([{ id: onlyWinner.userId, amount: targetAmount }])
    }
  }, [isModalOpen, payableApplicants, targetAmount])

  // Whether this applicant has accepted work for the milestone being released. Scoped to that
  // milestone — without this, milestone 2's escrow could look earned by someone whose only
  // accepted work was milestone 1. Untagged submissions predate phased delivery and belong to phase 1.
  const hasAcceptedWork = (applicant: Applicant) => {
    const releasingPhase = hasPhases ? nextPhase?.phaseNumber : undefined
    return Boolean(
      applicant.finalSubmissions?.some(
        (submission) =>
          submission.status === 'accepted' &&
          (releasingPhase === undefined || (submission.phaseNumber ?? 1) === releasingPhase),
      ),
    )
  }

  // Release is available the moment an applicant is approved — the creator doesn't have to wait
  // for a submission to be accepted first. Anyone approved can be paid (the server only requires
  // an approved applicant); those with accepted work for this milestone are listed first.
  const approvedApplicants: Applicant[] = (bounty.applicants || []).filter(
    (applicant: Applicant) => applicant.applicantStatus === 'approved',
  )

  const getSubmissionUsers = () => {
    try {
      setIsLoading(true)
      const payable = [...approvedApplicants].sort(
        (a, b) => Number(hasAcceptedWork(b)) - Number(hasAcceptedWork(a)),
      )
      setPayableApplicants(payable)
    } catch (err) {
      console.error('Error getting submission applicants:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleAmountChange = (id: string, amount: number) => {
    // parseFloat('') is NaN, and NaN < 0 is false — so a cleared field used to slip through
    // and render back as the literal string "NaN".
    if (!Number.isFinite(amount) || amount < 0) {
      setSelectedAmounts((prev) => prev.map((e) => (e.id === id ? { ...e, amount: 0 } : e)))
      return
    }
    setSelectedAmounts((prev) => {
      const existing = prev.find((entry) => entry.id === id)
      if (existing) {
        return prev.map((entry) => (entry.id === id ? { ...entry, amount } : entry))
      } else {
        return [...prev, { id, amount }]
      }
    })
  }

  const handleSplitEvenly = () => {
    const n = payableApplicants.length
    if (n === 0 || targetAmount <= 0) return
    const base = Math.floor(targetAmount / n)
    setSelectedAmounts(
      payableApplicants.map((applicant, i) => ({
        id: applicant.userId,
        amount: i === n - 1 ? targetAmount - base * (n - 1) : base,
      })),
    )
  }

  const isValidTotal = targetAmount > 0 && totalAmount === targetAmount

  const handleReleaseJoules = () => {
    if (!isValidTotal || (hasPhases && !nextPhase)) return
    setIsLoading(true)

    const releaseJoules = async () => {
      try {
        const body: Record<string, unknown> = { winners: selectedAmounts }
        if (hasPhases && nextPhase) body.phaseNumber = nextPhase.phaseNumber

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties/bounty-reward/${bounty.id}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(body),
          },
        )

        if (response.ok) {
          const result = await response.json().catch(() => null)
          rewardDistributed({
            bountyId: bounty.id,
            bountyTitle: bounty.title,
            winnerCount: selectedAmounts.filter((a) => a.amount > 0).length,
            totalJoules: totalAmount,
            releasedBy: isAdmin ? 'admin' : 'owner',
            phaseNumber: nextPhase?.phaseNumber,
            totalPhases: hasPhases ? sortedPhases.length : undefined,
            isFinalPhase: hasPhases
              ? nextPhase?.phaseNumber === sortedPhases.length
              : undefined,
          })
          toast.success(
            hasPhases && nextPhase
              ? `Milestone ${nextPhase.phaseNumber} of ${sortedPhases.length} released successfully.`
              : 'Released rewards successfully.',
          )
          // Progressive escrow funds the next milestone automatically — surface it when
          // the creator's balance couldn't cover it, since the bounty now waits on them.
          if (result?.nextPhaseFunding && result.nextPhaseFunding.funded === false) {
            const needed = result.nextPhaseFunding.total ?? result.nextPhaseFunding.amount
            toast.warning(
              `Milestone ${result.nextPhaseFunding.phaseNumber} needs ${Number(needed).toLocaleString()} J to start (incl. platform commission). Add joules, then fund it below.`,
              { duration: 8000 },
            )
          }
          setIsModalOpen(false)
          router.refresh()
        } else {
          const data = await response.json().catch(() => null)
          toast.error(data?.message || 'Failed to release joules.')
        }
      } catch {
        toast.error('Error releasing joules.')
      } finally {
        // Previously only cleared inside the response.ok branch, so any routine 409/400/network
        // failure left the Release button permanently disabled until a full page reload.
        setIsLoading(false)
      }
    }

    releaseJoules()
  }

  // The button appears as soon as an applicant is APPROVED — no accepted submission and no waiting for the
  // completion date (the server allows a release while the bounty is approved/expired/completed). An unfunded
  // milestone offers "Fund" instead, even with nobody approved yet. Never shown when halted, frozen by an admin,
  // or when nothing is left to pay.
  const canRelease = hasPhases ? Boolean(nextPhase) : !bounty.rewardReleased
  const releaseGateOpen = hasPhases
    ? approvedApplicants.length > 0 || awaitingFunding
    : approvedApplicants.length > 0
  const showReleaseButton =
    ['approved', 'expired', 'completed'].includes(String(bounty.status)) && !halted && canRelease && releaseGateOpen

  return (
    <div>
      {/* The status notice, the Release/Fund button and the "x/y milestones released" badge used to be three siblings,
          each absolutely positioned at the SAME corner — so the badge sat on top of the button and swallowed the click
          (Release Milestone 2 was unclickable once Milestone 1 had paid out). One anchored stack lays them out in a column. */}
      <div className="absolute bottom-2 right-2 z-10 flex flex-col items-end gap-2">
        {halted && nextPhase && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-muted border border-border text-muted-foreground text-xs font-semibold">
            <ShieldAlert className="h-3.5 w-3.5" />
            Halted at Milestone {nextPhase.phaseNumber} (refunded) — no later milestone will be funded
          </div>
        )}
        {showReleaseButton && (
          <Button
            onClick={() => {
              getSubmissionUsers()
              setIsModalOpen(true)
            }}
            className="rounded-lg px-4 py-2 bg-primary text-primary-foreground shadow-lg flex items-center gap-2 hover:bg-primary/90 transition-all duration-300 hover:shadow-xl"
          >
            {awaitingFunding ? (
              <>
                <ShieldAlert className="h-5 w-5" />
                {isAdmin ? 'Fund Milestone (Admin)' : `Fund Milestone ${nextPhase?.phaseNumber}`}
              </>
            ) : (
              <>
                <Award className="h-5 w-5" />
                {hasPhases && nextPhase
                  ? `Release Milestone ${nextPhase.phaseNumber}${isAdmin ? ' (Admin)' : ''}`
                  : isAdmin ? 'Release Rewards (Admin)' : 'Release Rewards'}
              </>
            )}
          </Button>
        )}
        {bounty.rewardReleased && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-status-success/15 border border-status-success/30 text-status-success text-xs font-semibold">
            <CheckCircle className="h-3.5 w-3.5" />
            Rewards Released{bounty.rewardReleasedBy === 'admin' ? ' by Admin' : ''}
          </div>
        )}
        {!bounty.rewardReleased && hasPhases && sortedPhases.some((p) => p.status === 'released') && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 border border-primary/30 text-primary text-xs font-semibold">
            <CheckCircle className="h-3.5 w-3.5" />
            {sortedPhases.filter((p) => p.status === 'released').length}/{sortedPhases.length} Milestones Released
          </div>
        )}
      </div>

      <SpaceModal
        title={awaitingFunding ? 'Fund Next Milestone' : 'Release Bounty Rewards'}
        description={
          awaitingFunding && nextPhase
            ? `Milestone ${nextPhase.phaseNumber} of ${sortedPhases.length} needs to be funded before applicants can submit work`
            : hasPhases && nextPhase
              ? `Distribute Milestone ${nextPhase.phaseNumber} of ${sortedPhases.length}`
              : 'Distribute joules to your approved applicants'
        }
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      >
        <div className="flex flex-col max-h-[75vh]">
          {/* Scrolls independently of the footer below, which now stays a normal flex
              sibling instead of `sticky` inside this area — sticky-in-scroll made the
              Release button feel cramped right against whatever card was last in view. */}
          <div className="space-y-6 pt-4 pb-3 overflow-y-auto no-scrollbar flex-1 min-h-0">
          <div className="bg-primary/8 p-3 sm:p-4 rounded-xl mb-6 border border-primary/20">
            <h3 className="text-xl font-semibold mb-2 text-foreground flex items-center flex-wrap gap-2">
              <span className="flex items-center gap-2">
                <span className="flex items-center justify-center h-8 w-8 rounded-full bg-primary/15 flex-shrink-0">
                  <Sparkles className="h-4 w-4 text-primary" />
                </span>
                Reward Distribution
              </span>
              {isAdmin && <span className="text-xs font-normal px-2 py-0.5 rounded-full bg-status-warning/15 text-status-warning border border-status-warning/30">Admin Release</span>}
            </h3>

            {/* Lead with the number, not a sentence — matches the "big amount up top" pattern
                used at bounty-publish time, and sidesteps styling a number mid-sentence
                (a bold/colored digit immediately followed by "'s" reads badly). */}
            <span className="text-xs text-muted-foreground">
              {hasPhases && nextPhase ? `Milestone ${nextPhase.phaseNumber} payout` : 'Total payout'}
            </span>
            <div className="flex items-center gap-2 mt-0.5">
              <JouleIcon size={20} />
              <span className="text-2xl font-bold text-foreground tabular-nums">{targetAmount.toLocaleString()}</span>
              <span className="text-sm text-muted-foreground">Joules</span>
            </div>
            <p className="text-sm text-muted-foreground mt-1">Allocate this amount among your approved applicants below.</p>

            {hasPhases && (
              <div className="mt-3 pt-3 border-t border-primary/10 space-y-1">
                {sortedPhases.map((phase) => {
                  const isNext = phase.phaseNumber === nextPhase?.phaseNumber
                  const needsFunding = isNext && phase.status === 'pending'
                  const pillCls =
                    phase.status === 'released'
                      ? 'bg-status-success/15 text-status-success border-status-success/30'
                      : needsFunding
                        ? 'bg-status-warning/15 text-status-warning border-status-warning/30'
                        : isNext
                          ? 'bg-primary/15 text-primary border-primary/30'
                          : 'bg-muted text-muted-foreground border-border'
                  return (
                    <div
                      key={phase.phaseNumber}
                      className={`flex items-center justify-between gap-2 text-xs rounded-lg px-2.5 py-1.5 ${isNext ? 'bg-primary/5' : ''}`}
                    >
                      <span className={`font-medium ${isNext ? 'text-foreground' : 'text-muted-foreground'}`}>
                        Milestone {phase.phaseNumber}
                      </span>
                      <span className="flex items-center gap-2">
                        <span className="flex items-center gap-1 tabular-nums font-bold text-foreground">
                          {phase.amount.toLocaleString()} <JouleIcon size={11} />
                        </span>
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border flex-shrink-0 ${pillCls}`}>
                          {phase.status === 'released' && <CheckCircle className="h-2.5 w-2.5" />}
                          {needsFunding && <ShieldAlert className="h-2.5 w-2.5" />}
                          {phase.status === 'released' ? 'Released' : needsFunding ? 'Needs funding' : isNext ? 'Current' : 'Pending'}
                        </span>
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Releasing pays out this milestone's ENTIRE pot in one shot — anyone still pending here becomes unpayable from it afterward. */}
          {!allPhasesReleased && !awaitingFunding && pendingOtherApplicants.length > 0 && (
            <div className="mb-5 flex items-start gap-2.5 p-3 rounded-xl bg-status-warning/10 border border-status-warning/30">
              <AlertCircle className="h-4 w-4 text-status-warning flex-shrink-0 mt-0.5" />
              <p className="text-xs text-status-warning">
                <span className="font-semibold">
                  {pendingOtherApplicants.length} other applicant{pendingOtherApplicants.length > 1 ? 's' : ''}
                </span>{' '}
                {pendingOtherApplicants.length > 1 ? 'have' : 'has'} an undecided submission for Milestone {nextPhase?.phaseNumber}
                {' '}({pendingOtherApplicants.map((a) => a.userName).join(', ')}). Releasing now pays out the full milestone
                amount — review and accept/reject them first if you want them included.
              </p>
            </div>
          )}

          {allPhasesReleased ? (
            <div className="flex flex-col items-center justify-center p-12 text-center bg-muted rounded-xl border border-border">
              <CheckCircle className="h-12 w-12 text-status-success mb-4" />
              <p className="text-muted-foreground">All milestones have been released.</p>
            </div>
          ) : awaitingFunding ? (
            <div className="flex flex-col items-center justify-center p-8 text-center bg-status-warning/5 rounded-xl border border-status-warning/30">
              <ShieldAlert className="h-10 w-10 text-status-warning mb-3" />
              <p className="text-sm font-semibold text-foreground mb-1">
                Milestone {nextPhase?.phaseNumber} isn&apos;t funded yet
              </p>
              <p className="text-sm text-muted-foreground mb-4 max-w-sm">
                It needs {targetAmount.toLocaleString()} joules held in escrow before applicants
                can submit work for it —{' '}
                <span className="font-semibold text-foreground">
                  {targetCharge.total.toLocaleString()} joules
                </span>{' '}
                will be charged from your balance ({targetAmount.toLocaleString()} milestone +{' '}
                {targetCharge.commission.toLocaleString()} platform commission).
                {needsTopUp && (
                  <> Your balance is short by{' '}
                    <span className="font-semibold text-foreground">{shortfall.toLocaleString()} joules</span>.
                  </>
                )}
              </p>
              {needsTopUp ? (
                <Button onClick={handleTopUpAndFund} disabled={isToppingUp || isFunding} className="gap-2">
                  {isToppingUp || isFunding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                  {isToppingUp ? 'Opening payment…' : isFunding ? 'Funding…' : `Add ${shortfall.toLocaleString()} joules & fund`}
                </Button>
              ) : (
                <Button onClick={handleRetryFunding} disabled={isFunding} className="gap-2">
                  {isFunding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                  {isFunding ? 'Funding…' : `Fund Milestone ${nextPhase?.phaseNumber}`}
                </Button>
              )}
            </div>
          ) : payableApplicants.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 text-center bg-muted rounded-xl border border-border">
              <AlertCircle className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No approved applicants found</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {payableApplicants.length > 1 && (
                <div className="flex items-center justify-between gap-3 -mb-1">
                  <p className="text-xs text-muted-foreground">
                    {payableApplicants.length} approved applicants.
                  </p>
                  <button
                    type="button"
                    onClick={handleSplitEvenly}
                    className="text-xs font-medium text-primary hover:underline flex-shrink-0"
                  >
                    Split evenly
                  </button>
                </div>
              )}
              {payableApplicants.map((user) => {
                const allocated = selectedAmounts.find((entry) => entry.id === user.userId)?.amount || 0
                return (
                <motion.div
                  key={user.userId}
                  className={`border bg-card p-5 rounded-xl shadow-sm overflow-hidden relative transition-colors ${
                    allocated > 0 ? 'border-status-success/30' : 'border-border'
                  }`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <div
                    className="cursor-pointer flex items-center gap-4"
                    onClick={() => setSelected(selected === user.userId ? null : user.userId)}
                  >
                    <div className="h-11 w-11 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-lg shadow-md flex-shrink-0">
                      {user?.userName?.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-base font-semibold text-foreground truncate">{user?.userName}</h3>
                      <p className="text-xs text-muted-foreground flex items-center gap-1.5 flex-wrap">
                        {hasAcceptedWork(user) ? 'Work accepted' : 'Approved · no accepted work yet'}
                        {allocated > 0 && selected !== user.userId && (
                          <span className="inline-flex items-center gap-1 text-status-success font-medium">
                            <CheckCircle className="h-3 w-3 flex-shrink-0" />
                            {allocated.toLocaleString()} joules allocated
                          </span>
                        )}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label={selected === user.userId ? 'Collapse' : 'Expand'}
                      onClick={(e) => {
                        e.stopPropagation()
                        setSelected(selected === user.userId ? null : user.userId)
                      }}
                      className="ml-auto flex-shrink-0 p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                    >
                      <ChevronDown
                        className={`h-5 w-5 transition-transform duration-200 ${selected === user.userId ? 'rotate-180' : ''}`}
                      />
                    </button>
                  </div>

                  {selected === user.userId && (
                    <motion.div
                      className="mt-4 border-t border-border pt-4"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      transition={{ duration: 0.3 }}
                    >
                      <label className="block text-sm font-medium mb-2 text-muted-foreground">
                        Reward Amount (in joules)
                      </label>
                      <div className="flex gap-3">
                        <div className="relative flex-1">
                          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none flex items-center">
                            <JouleIcon size={15} />
                          </span>
                          <input
                            type="number"
                            className="border border-border bg-background pl-9 pr-4 py-2 rounded-lg w-full text-foreground focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                            placeholder="Enter amount"
                            value={selectedAmounts.find((entry) => entry.id === user.userId)?.amount?.toString() || ''}
                            onChange={(e) => handleAmountChange(user.userId, parseFloat(e.target.value))}
                          />
                        </div>
                        <Button
                          variant="outline"
                          onClick={() => handleAmountChange(user.userId, targetAmount)}
                        >
                          Max
                        </Button>
                      </div>
                    </motion.div>
                  )}
                </motion.div>
                )
              })}
            </div>
          )}

          </div>

          <div className="flex-shrink-0 backdrop-blur-md p-4 sm:p-5 rounded-xl border border-border mt-4 shadow-lg bg-card">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-muted-foreground">Total Allocation</span>
              <div className="flex items-center gap-1.5">
                <JouleIcon size={15} />
                <span className={`text-lg font-bold tabular-nums ${isValidTotal ? 'text-status-success' : totalAmount > 0 ? 'text-status-warning' : 'text-foreground'}`}>
                  {totalAmount.toLocaleString()}
                </span>
                <span className="text-muted-foreground tabular-nums">/ {targetAmount.toLocaleString()}</span>
                {isValidTotal && <CheckCircle className="h-5 w-5 text-status-success" />}
              </div>
            </div>

            {/* Fill progress — turns "allocate exactly the milestone total" into something visual. */}
            <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden mb-3">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  isValidTotal ? 'bg-status-success' : totalAmount > targetAmount ? 'bg-status-danger' : 'bg-primary'
                }`}
                style={{ width: `${targetAmount > 0 ? Math.min(100, (totalAmount / targetAmount) * 100) : 0}%` }}
              />
            </div>

            {!isValidTotal && (
              <p
                className={`text-sm mb-4 flex items-center gap-2 p-2 rounded-lg ${
                  totalAmount > 0 ? 'text-status-warning bg-status-warning/10' : 'text-muted-foreground bg-muted/60'
                }`}
              >
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                <span>
                  {totalAmount === 0
                    ? `Allocate exactly ${targetAmount.toLocaleString()} joules to release this milestone`
                    : totalAmount > targetAmount
                      ? `Over by ${(totalAmount - targetAmount).toLocaleString()} joules`
                      : `${(targetAmount - totalAmount).toLocaleString()} joules left to allocate`}
                </span>
              </p>
            )}

            <Button
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground shadow-md hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-2 py-3 rounded-xl"
              onClick={handleReleaseJoules}
              disabled={!isValidTotal || isLoading || allPhasesReleased}
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-5 w-5 animate-spin" /> Releasing
                </span>
              ) : (
                <>
                  {hasPhases && nextPhase ? `Release Milestone ${nextPhase.phaseNumber}` : 'Release Rewards'}{' '}
                  <ArrowRight className="h-5 w-5 ml-1" />
                </>
              )}
            </Button>
          </div>
        </div>
      </SpaceModal>
    </div>
  )
}

export default BountyReward
