import * as Dialog from '@radix-ui/react-dialog'
import { useState, useRef, useEffect } from 'react'
import Image from 'next/image'
import { X, ChevronDown, Lock, PencilLine, ArrowRight, ShieldCheck, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { joulesAsUSD } from '@/lib/utils/joulesAsUSD'
import { computeChargeWithCommission, BOUNTY_COMMISSION_RATE } from '@/lib/utils/bountyPhaseAmounts'

interface CustomDialogProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  /** Balance is short — swaps the footer CTA to a top-up instead of a straight publish. */
  onTopUp?: (shortfall: number) => void
  /** True from the top-up click until Razorpay's own checkout is about to open — locks the
   * dialog open (no Cancel/X/outside-click) and disables the CTA so the in-flight order
   * request can't be abandoned mid-air, and there's no blank gap once this closes. */
  isProcessing?: boolean
  isPublish?: boolean
  joules?: number
  phaseAmounts?: number[]
  insufficientBalance?: { required: number; have: number; shortfall: number } | null
}

const JouleIcon = ({ size = 14 }: { size?: number }) => (
  <Image
    src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
    alt="" width={size} height={size} className="-rotate-45 flex-shrink-0"
  />
)

const LOCKED_FIELDS = [
  { title: 'Bounty title', desc: 'Cannot be changed once approved' },
  { title: 'Description', desc: 'Content and requirements are locked' },
  { title: 'Uploaded files', desc: 'Cannot update or replace assets' },
]
const EDITABLE_FIELDS = [
  { title: 'Completion date', desc: 'Can be extended, never brought forward' },
  { title: 'Apply-by date', desc: 'Can be extended, never brought forward' },
  { title: 'Use cases', desc: 'Can be changed at any time' },
  { title: 'Applicant limit', desc: 'Can be raised or lowered, never below applicants already approved' },
  { title: 'Bounty price', desc: 'Can only be increased once a milestone is funded, locked once all are' },
]

export const CustomDialogWithDash = ({
  isOpen,
  onClose,
  onConfirm,
  onTopUp,
  isProcessing = false,
  isPublish = false,
  joules = 0,
  phaseAmounts = [],
  insufficientBalance = null,
}: CustomDialogProps) => {
  const [showDetails, setShowDetails] = useState(false)

  const hasConfirmedRef = useRef(false)
  useEffect(() => { if (isOpen) hasConfirmedRef.current = false }, [isOpen])

  // Progressive escrow: publishing only charges milestone 1. A single-milestone bounty
  // charges its full price. Either way, the platform commission is added on top — the
  // applicant still receives the full milestone amount shown below.
  const isMultiMilestone = phaseAmounts.length > 1
  const milestone1 = isMultiMilestone ? phaseAmounts[0] : joules
  const { commission, total: chargedNow } = computeChargeWithCommission(milestone1)
  const usd = joulesAsUSD(chargedNow)
  const laterTotal = isMultiMilestone ? phaseAmounts.slice(1).reduce((s, a) => s + a, 0) : 0
  // Same charge breakdown either way — balance shortfall is additional context bolted onto
  // it, not a reason to swap out to a second dialog. Only meaningful while publishing.
  const isShort = isPublish && !!insufficientBalance


  const topUpBase = insufficientBalance?.shortfall ?? 0
  const topUpFee = topUpBase * 0.02
  // GST rate must match CUSTOM_TOPUP_TAX_RATE in payload-backend buy-coins-custom.ts.
  const topUpGst = topUpBase * 0.18
  const topUpTotal = topUpBase + topUpGst + topUpFee

  return (
    <Dialog.Root open={isOpen} onOpenChange={(open) => !open && !isProcessing && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50" />
        <Dialog.Content
          onEscapeKeyDown={(e) => isProcessing && e.preventDefault()}
          onPointerDownOutside={(e) => isProcessing && e.preventDefault()}
          onInteractOutside={(e) => isProcessing && e.preventDefault()}
          className="fixed z-50 left-1/2 top-1/2 w-[480px] max-w-[calc(100vw-24px)] sm:max-w-[calc(100vw-32px)] max-h-[85vh] -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-card border border-border shadow-2xl focus:outline-none overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200"
        >

          {/* Header */}
          <div className="flex justify-between items-start gap-3 px-4 py-3 sm:px-6 sm:py-5 border-b border-border flex-shrink-0">
            <div className="min-w-0">
              <Dialog.Title className="text-sm sm:text-lg font-semibold text-foreground">
                {isProcessing ? 'Opening secure checkout…' : isShort ? 'Add joules to publish' : isPublish ? 'Publish this bounty?' : 'Save as draft?'}
              </Dialog.Title>
              <Dialog.Description className="text-[11px] sm:text-sm text-muted-foreground mt-0.5 leading-tight">
                {isProcessing
                  ? "Hang on — Razorpay's payment window is loading."
                  : isShort
                    ? 'Your balance is short — top up to continue.'
                    : isPublish
                      ? 'Review the charge before it goes live.'
                      : 'Nothing is charged until you publish.'}
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button
                disabled={isProcessing}
                className="flex-shrink-0 text-muted-foreground hover:text-foreground p-1 sm:p-1.5 rounded-lg hover:bg-accent transition-colors disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent"
              >
                <X className="w-4 h-4" />
              </button>
            </Dialog.Close>
          </div>

          <div className="overflow-y-auto flex-1">
            {isPublish ? (
              isShort && insufficientBalance ? (
                // Short on balance: the ONE number that matters here is what actually
                // leaves the card/UPI on payment — that leads, in the same big/bold spot
                // the joule total normally occupies. Everything else is one supporting
                // breakdown, not a second competing block bolted underneath the first.
                <div className="px-4 py-4 sm:px-6 sm:py-5">
                  <div className="flex items-baseline justify-between mb-1.5">
                    <span className="text-sm text-muted-foreground">You&apos;ll pay now</span>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      for {insufficientBalance.shortfall.toLocaleString()}
                      <JouleIcon size={11} />
                      joules
                    </span>
                  </div>
                  <div className="flex items-baseline gap-1 mb-1">
                    <span className="text-2xl sm:text-3xl font-bold text-foreground tabular-nums">
                      ₹{topUpTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                    <span className="text-sm text-muted-foreground">incl. gateway fee</span>
                  </div>
                  {/* Makes the exchange explicit: this rupee amount IS this many joules,
                      arriving in your balance the moment payment clears. */}
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-4 sm:mb-5">
                    <ArrowRight className="w-3 h-3 flex-shrink-0" />
                    <span className="flex items-center gap-1">
                      <JouleIcon size={12} />
                      <span className="font-medium text-foreground">{insufficientBalance.shortfall.toLocaleString()}</span>
                      joules will be added to your balance
                    </span>
                  </div>

                  <div className="rounded-xl border border-border divide-y divide-border overflow-hidden">
                    <div className="flex items-center justify-between px-3 py-2.5 sm:px-4 sm:py-3 text-sm">
                      <span className="text-muted-foreground">Required for Milestone 1</span>
                      <span className="flex items-center gap-1.5 tabular-nums text-foreground font-medium">
                        <JouleIcon size={12} />
                        {insufficientBalance.required.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between px-3 py-2.5 sm:px-4 sm:py-3 text-sm">
                      <span className="text-muted-foreground">Your withdrawable balance</span>
                      <span className="flex items-center gap-1.5 tabular-nums text-foreground font-medium">
                        −<JouleIcon size={12} />
                        {insufficientBalance.have.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between px-3 py-2.5 sm:px-4 sm:py-3 text-sm bg-muted/40">
                      <span className="text-foreground font-semibold">Joules to purchase</span>
                      <span className="flex items-center gap-1.5 tabular-nums text-foreground font-semibold">
                        <JouleIcon size={12} />
                        {insufficientBalance.shortfall.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <div className="rounded-xl border border-border divide-y divide-border overflow-hidden mt-3">
                    <div className="flex items-center justify-between px-3 py-2.5 sm:px-4 sm:py-3 text-sm">
                      <span className="text-muted-foreground">Amount</span>
                      <span className="tabular-nums text-foreground font-medium">
                        ₹{topUpBase.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                    <div className="flex items-center justify-between px-3 py-2.5 sm:px-4 sm:py-3 text-sm">
                      <span className="text-muted-foreground">GST (18%)</span>
                      <span className="tabular-nums text-foreground font-medium">
                        ₹{topUpGst.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                    <div className="flex items-center justify-between px-3 py-2.5 sm:px-4 sm:py-3 text-sm">
                      <span className="text-muted-foreground">Payment-gateway fee</span>
                      <span className="tabular-nums text-foreground font-medium">
                        ₹{topUpFee.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                    <div className="flex items-center justify-between px-3 py-2.5 sm:px-4 sm:py-3 text-sm bg-muted/40">
                      <span className="text-foreground font-semibold">Total charged</span>
                      <span className="tabular-nums text-foreground font-semibold">
                        ₹{topUpTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-muted-foreground leading-relaxed mt-3">
                    Once added, Milestone 1{' '}
                    {isMultiMilestone && `(of ${phaseAmounts.length})`} publishes immediately — no extra step.
                  </p>
                </div>
              ) : (
                <div className="px-4 py-4 sm:px-6 sm:py-5">
                  {/* The one number that matters, stated plainly before the breakdown. */}
                  <div className="flex items-baseline justify-between mb-1.5">
                    <span className="text-sm text-muted-foreground">Charged today</span>
                    {usd && <span className="text-xs text-muted-foreground">≈ {usd}</span>}
                  </div>
                  <div className="flex items-center gap-2 mb-4 sm:mb-5">
                    <JouleIcon size={22} />
                    <span className="text-2xl sm:text-3xl font-bold text-foreground tabular-nums">{chargedNow.toLocaleString()}</span>
                    <span className="text-sm text-muted-foreground">Joules</span>
                  </div>

                  <div className="rounded-xl border border-border divide-y divide-border overflow-hidden">
                    <div className="flex items-center justify-between px-3 py-2.5 sm:px-4 sm:py-3 text-sm">
                      <span className="text-muted-foreground">
                        {isMultiMilestone ? 'Milestone 1 · to applicant' : 'Reward · to applicant'}
                      </span>
                      <span className="tabular-nums text-foreground font-medium">{milestone1.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between px-3 py-2.5 sm:px-4 sm:py-3 text-sm">
                      <span className="text-muted-foreground">
                        Platform commission ({Math.round(BOUNTY_COMMISSION_RATE * 100)}%)
                      </span>
                      <span className="tabular-nums text-foreground font-medium">{commission.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between px-3 py-2.5 sm:px-4 sm:py-3 text-sm bg-muted/40">
                      <span className="text-foreground font-semibold">Total charged now</span>
                      <span className="tabular-nums text-foreground font-semibold">{chargedNow.toLocaleString()}</span>
                    </div>
                  </div>

                  {isMultiMilestone && (
                    <p className="text-xs text-muted-foreground leading-relaxed mt-3">
                      Milestones 2–{phaseAmounts.length} ({laterTotal.toLocaleString()} joules total) fund
                      automatically as you release each prior one — no need to cover the full amount upfront.
                      If your balance is short when one comes due, we&apos;ll let you know and the bounty stays
                      live until you top up.
                    </p>
                  )}
                </div>
              )
            ) : (
              <div className="px-4 py-4 sm:px-6 sm:py-5">
                <div className="flex items-center gap-3 rounded-xl border border-border bg-muted/30 px-4 py-3.5">
                  <JouleIcon size={18} />
                  <div>
                    <p className="text-sm font-medium text-foreground">No joules deducted</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Charged only when you publish.</p>
                  </div>
                </div>
              </div>
            )}

            {/* Secondary info, collapsed by default — a repeat creator doesn't need to
                re-read this every time, but it stays one click away. */}
            <div className="border-t border-border">
              <button
                type="button"
                onClick={() => setShowDetails((v) => !v)}
                className="w-full flex items-center justify-between px-4 py-3 sm:px-6 sm:py-3.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <span>What changes once this is approved</span>
                <ChevronDown className={`w-4 h-4 flex-shrink-0 transition-transform ${showDetails ? 'rotate-180' : ''}`} />
              </button>
              {showDetails && (
                <div className="px-4 pb-4 sm:px-6 sm:pb-5 space-y-4">
                  <div>
                    <div className="flex items-center gap-1.5 mb-2">
                      <Lock className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                      <h4 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Locked</h4>
                    </div>
                    <ul className="space-y-1.5">
                      {LOCKED_FIELDS.map((item) => (
                        <li key={item.title} className="text-xs text-muted-foreground leading-relaxed">
                          <span className="text-foreground font-medium">{item.title}</span> — {item.desc}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 mb-2">
                      <PencilLine className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                      <h4 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Still editable</h4>
                    </div>
                    <ul className="space-y-1.5">
                      {EDITABLE_FIELDS.map((item) => (
                        <li key={item.title} className="text-xs text-muted-foreground leading-relaxed">
                          <span className="text-foreground font-medium">{item.title}</span> — {item.desc}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="px-4 py-2.5 sm:px-6 sm:py-4 border-t border-border bg-muted/10 flex-shrink-0">
            {isShort && insufficientBalance && (
              <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] text-muted-foreground mb-2 sm:mb-3">
                <ShieldCheck className="w-3 h-3 sm:w-3.5 sm:h-3.5 flex-shrink-0 text-status-success" />
                Secured checkout via Razorpay
              </div>
            )}
            <div className="flex justify-end gap-2 sm:gap-3">
              <Button
                variant="outline"
                onClick={onClose}
                disabled={isProcessing}
                className="px-3 sm:px-4 h-9 sm:h-10 text-xs sm:text-sm font-medium"
              >
                Cancel
              </Button>
              {isShort && insufficientBalance ? (
                <Button
                  onClick={() => onTopUp?.(insufficientBalance.shortfall)}
                  disabled={isProcessing}
                  className="px-3 sm:px-5 h-9 sm:h-10 text-xs sm:text-sm font-semibold sm:min-w-[13rem] flex items-center justify-center gap-1.5 sm:gap-2"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Processing…
                    </>
                  ) : (
                    <>
                      <span className="sm:hidden">Pay & Publish</span>
                      <span className="hidden sm:inline">
                        Pay ₹{topUpTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} & Publish
                      </span>
                    </>
                  )}
                </Button>
              ) : (
                <Button
                  onClick={() => {
                    if (hasConfirmedRef.current) return
                    hasConfirmedRef.current = true
                    onClose(); onConfirm()
                  }}
                  className="px-3 sm:px-5 h-9 sm:h-10 text-xs sm:text-sm font-semibold"
                >
                  {isPublish ? 'Publish Bounty' : 'Save Draft'}
                </Button>
              )}
            </div>
          </div>

        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
