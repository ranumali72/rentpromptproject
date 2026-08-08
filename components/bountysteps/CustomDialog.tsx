import * as Dialog from '@radix-ui/react-dialog'
import Image from 'next/image'
import { X, AlertCircle, CheckCircle2, Coins, Info, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { joulesAsUSD } from '@/lib/utils/joulesAsUSD'
import { computeChargeWithCommission, BOUNTY_COMMISSION_RATE } from '@/lib/utils/bountyPhaseAmounts'

interface CustomDialogProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  isPublish?: boolean
  joules?: number
  phaseAmounts?: number[]
}

export const CustomDialogWithDash = ({
  isOpen,
  onClose,
  onConfirm,
  isPublish = false,
  joules = 0,
  phaseAmounts = [],
}: CustomDialogProps) => {
  // Progressive escrow: publishing only charges milestone 1. A single-milestone bounty
  // charges its full price. Either way, the platform commission is added on top — the
  // applicant still receives the full milestone amount shown below.
  const isMultiMilestone = phaseAmounts.length > 1
  const milestone1 = isMultiMilestone ? phaseAmounts[0] : joules
  const { commission, total: chargedNow } = computeChargeWithCommission(milestone1)
  const usd = joulesAsUSD(chargedNow)

  return (
    <Dialog.Root open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50" />
        <Dialog.Content className="fixed z-50 left-1/2 top-1/2 w-[520px] max-w-[calc(100vw-32px)] -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-card border border-border shadow-2xl focus:outline-none overflow-hidden">

          {/* Header */}
          <div className="flex justify-between items-start px-3 py-5 border-b border-border">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-primary/10 border border-primary/20 mt-0.5">
                <AlertCircle className="w-5 h-5 text-primary" />
              </div>
              <div>
                <Dialog.Title className="text-base font-semibold text-foreground">
                  Submission Confirmation
                </Dialog.Title>
                <Dialog.Description className="text-xs text-muted-foreground mt-0.5">
                  Please review before submitting
                </Dialog.Description>
              </div>
            </div>
            <Dialog.Close asChild>
              <button className="text-muted-foreground hover:text-foreground p-1 rounded-md hover:bg-accent transition-colors">
                <X className="w-4 h-4" />
              </button>
            </Dialog.Close>
          </div>

          <div className="px-3 py-5 space-y-5 max-h-[calc(100vh-200px)] overflow-y-auto">

            {/* ── Joules deduction banner ────────────────────────────────── */}
            {isPublish ? (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 overflow-hidden">
                <div className="flex items-center gap-2 px-4 py-2.5 bg-amber-500/10 border-b border-amber-500/20">
                  <Zap className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                  <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider">Joules Deduction</span>
                </div>
                <div className="px-4 py-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-lg bg-amber-500/15 border border-amber-500/25 flex-shrink-0">
                      <Coins className="w-4 h-4 text-amber-400" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-foreground flex items-baseline gap-1.5">
                        {chargedNow > 0 ? (
                          <>
                            <span className="text-amber-400">{chargedNow.toLocaleString()}</span>
                            <span className="text-xs font-medium text-muted-foreground">Joules</span>
                          </>
                        ) : (
                          <span className="text-muted-foreground text-xs">No reward set</span>
                        )}
                      </p>
                      {usd && (
                        <p className="text-xs text-muted-foreground">≈ {usd}</p>
                      )}
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-400 bg-amber-400/10 border border-amber-400/20 rounded-full px-2.5 py-1">
                      {isMultiMilestone ? 'Milestone 1 only' : 'Deducted on confirm'}
                    </span>
                  </div>
                </div>

                <div className="px-4 pb-3 space-y-1">
                  {isMultiMilestone && phaseAmounts.map((amount, i) => (
                    i === 0 ? null : (
                      <div key={i} className="flex items-center justify-between gap-2 text-xs">
                        <span className="text-muted-foreground">
                          Milestone {i + 1}
                          <span className="text-muted-foreground font-normal"> · funded later</span>
                        </span>
                        <span className="inline-flex items-center gap-1 tabular-nums flex-shrink-0 text-muted-foreground">
                          <Image
                            src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                            alt="Joules"
                            width={12}
                            height={12}
                            className="w-3 h-3 flex-shrink-0"
                            loading="lazy"
                          />
                          {amount.toLocaleString()}
                        </span>
                      </div>
                    )
                  ))}
                  <div className="flex items-center justify-between gap-2 text-xs pt-1 border-t border-amber-500/10 mt-1">
                    <span className="text-foreground font-medium">
                      {isMultiMilestone ? 'Milestone 1' : 'Reward'}
                      <span className="text-muted-foreground font-normal"> · to applicant</span>
                    </span>
                    <span className="tabular-nums flex-shrink-0 text-foreground">{milestone1.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-muted-foreground">
                      Platform commission ({Math.round(BOUNTY_COMMISSION_RATE * 100)}%)
                    </span>
                    <span className="tabular-nums flex-shrink-0 text-muted-foreground">{commission.toLocaleString()}</span>
                  </div>
                </div>

                <div className="px-4 pb-3">
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {isMultiMilestone
                      ? `Milestone 1 plus platform commission is charged today. Each later milestone (plus its own commission) is funded automatically when you release the one before it — so you don't need the full amount upfront. If your balance is short when a milestone comes up, we'll let you know and the bounty stays live until you top up.`
                      : `The applicant receives the full ${milestone1.toLocaleString()} Joules reward. The platform commission is charged to you on top, locked upon publishing.`}
                  </p>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-border bg-muted/30 overflow-hidden">
                <div className="flex items-center gap-2 px-4 py-2.5 bg-muted/40 border-b border-border">
                  <Info className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Joules Deduction</span>
                </div>
                <div className="px-4 py-3.5 flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-muted border border-border flex-shrink-0">
                    <Coins className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">No Joules deducted</p>
                    <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                      Your wallet stays untouched. Joules are only charged when you publish the bounty.
                    </p>
                  </div>
                  <div className="ml-auto flex-shrink-0">
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-green-400 bg-green-400/10 border border-green-400/20 rounded-full px-2.5 py-1">
                      Safe to save
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* ── Locked after approval ─────────────────────────────────── */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-full bg-destructive/10">
                  <X className="w-3 h-3 text-destructive" />
                </div>
                <h3 className="text-xs font-semibold text-foreground uppercase tracking-wider">Locked After Approval</h3>
              </div>
              <div className="space-y-1.5">
                {[
                  { title: 'Bounty Title', desc: 'Cannot be changed once approved' },
                  { title: 'Description', desc: 'Content and requirements are locked' },
                  { title: 'Uploaded Files', desc: 'Cannot update or replace assets' },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3 px-3 py-2.5 rounded-lg bg-muted/60 border border-border">
                    <div className="w-1.5 h-1.5 rounded-full bg-destructive mt-1.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs font-medium text-foreground">{item.title}</p>
                      <p className="text-[11px] text-muted-foreground mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* ── Editable after approval ───────────────────────────────── */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-full bg-green-500/10">
                  <CheckCircle2 className="w-3 h-3 text-green-400" />
                </div>
                <h3 className="text-xs font-semibold text-foreground uppercase tracking-wider">Editable After Approval</h3>
              </div>
              <div className="space-y-1.5">
                {[
                  { title: 'Completion Date', desc: 'You can extend the completion date' },
                  { title: 'Expiry Date', desc: 'You can extend the expiry date' },
                  { title: 'Bounty UseCases', desc: 'You can change the usecases' },
                  { title: 'Applicant Limit', desc: 'Can be raised or lowered — never below how many applicants are already approved' },
                  { title: 'Bounty Price', desc: 'Can only be increased — never lowered — once a milestone is funded, and locked entirely once every milestone is' },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3 px-3 py-2.5 rounded-lg bg-muted/60 border border-border">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-400 mt-1.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs font-medium text-foreground">{item.title}</p>
                      <p className="text-[11px] text-muted-foreground mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 p-4 border-t border-border bg-muted/20">
            <Button
              variant="outline"
              onClick={onClose}
              className="px-4 h-9 text-sm font-medium"
            >
              Cancel & Review
            </Button>
            <Button
              onClick={() => {
                onClose()
                onConfirm()
              }}
              className="px-5 h-9 text-sm font-semibold"
            >
              {isPublish ? (
                <span className="flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5" />
                  Publish & Deduct
                </span>
              ) : (
                'Save Draft'
              )}
            </Button>
          </div>

        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
