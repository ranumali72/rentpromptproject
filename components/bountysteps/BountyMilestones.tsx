'use client'

import { useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import {
  Calendar,
  CheckCircle2,
  Clock,
  Info,
  Maximize,
  Minimize,
  RefreshCw,
  ShieldCheck,
  Undo2,
  Wallet,
  X,
} from 'lucide-react'
import Image from 'next/image'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { computePhaseAmounts } from '@/lib/utils/bountyPhaseAmounts'
import { isRichTextEmpty } from '@/lib/utils/richText'
import BountyRichText from '@/components/bountysteps/BountyRichText'

type Phase = {
  phaseNumber?: number
  amount?: number
  description?: string
  dueDate?: string
  revisionLimit?: number
  status?: 'pending' | 'escrowed' | 'released' | 'refunded'
}

type MilestoneRow = Phase & { number: number; value: number }

function formatDate(d?: string) {
  if (!d) return null
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

// ── Timeline ────────────────────────────────────────────────────────────────
// Shared by the inline card and the fullscreen view so both always read identically;
// `roomy` just opens up the spacing when there's a whole screen to breathe in.
function MilestoneTimeline({ rows, roomy = false }: { rows: MilestoneRow[]; roomy?: boolean }) {
  // First not-yet-released phase — never skips past a refunded one (matches the backend).
  const blockingNumber = rows.find((p) => p.status !== 'released')?.number
  const blockingRow = rows.find((p) => p.number === blockingNumber)
  const haltedAtNumber = blockingRow?.status === 'refunded' ? blockingNumber : undefined

  return (
    <ol className={roomy ? 'space-y-0' : 'space-y-0'}>
      {rows.map((phase, i) => {
        const isReleased = phase.status === 'released'
        const isFunded = phase.status === 'escrowed'
        const isRefunded = phase.status === 'refunded'
        const isBeyondHalt = haltedAtNumber !== undefined && (phase.number ?? 0) > haltedAtNumber
        const isAwaitingFunding = phase.status === 'pending' && phase.number === blockingNumber && haltedAtNumber === undefined
        const isNotStarted = phase.status === 'pending' && phase.number !== blockingNumber && !isBeyondHalt
        const isLast = i === rows.length - 1

        return (
          <li key={phase.number} className={`relative flex gap-3 sm:gap-4 ${roomy ? 'pb-7 sm:pb-8' : 'pb-5 sm:pb-6'} last:pb-0`}>
            {/* Connector rail — position tracks the marker's responsive size/center below. */}
            {!isLast && (
              <span
                aria-hidden
                className={`absolute left-[13px] sm:left-[15px] top-7 sm:top-9 bottom-0 w-px ${
                  isReleased ? 'bg-status-success/40' : 'bg-border'
                }`}
              />
            )}

            {/* Step marker — smaller on narrow screens so the text column keeps its width
                instead of wrapping far more than the content needs. */}
            <span
              className={`relative z-10 flex-shrink-0 w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-[11px] sm:text-xs font-bold border-2 ${
                isReleased
                  ? 'bg-status-success/15 border-status-success/50 text-status-success'
                  : isFunded
                    ? 'bg-primary/15 border-primary/50 text-primary'
                    : isAwaitingFunding
                      ? 'bg-status-warning/15 border-status-warning/50 text-status-warning'
                      : 'bg-muted border-border text-muted-foreground'
              }`}
            >
              {isReleased ? <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : phase.number}
            </span>

            {/* Bordered card so a long description stays clearly bounded — top padding is tighter to keep "Milestone N" level with the marker outside it. */}
            <div className="min-w-0 flex-1">
            <div className="pt-0.5">
              <div className="flex items-start justify-between gap-3 mb-1 flex-wrap">
                <div className="flex items-center gap-2 flex-wrap min-w-0">
                  <h3 className={`font-semibold text-foreground ${roomy ? 'text-base' : 'text-sm'}`}>
                    Milestone {phase.number}
                  </h3>
                  {/* Every phase always shows exactly one status pill — a pending phase
                      with no badge at all read as broken, not "hasn't started yet". */}
                  {isReleased && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide px-2 py-1 rounded-full bg-status-success text-status-success-fg shadow-sm">
                      <CheckCircle2 className="w-3 h-3 flex-shrink-0" />
                      Paid
                    </span>
                  )}
                  {isFunded && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide px-2 py-1 rounded-full bg-primary text-primary-foreground shadow-sm">
                      <ShieldCheck className="w-3 h-3 flex-shrink-0" />
                      Funded
                    </span>
                  )}
                  {isAwaitingFunding && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide px-2 py-1 rounded-full bg-status-warning text-status-warning-fg shadow-sm">
                      <Clock className="w-3 h-3 flex-shrink-0" />
                      Awaiting funding
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button type="button" className="opacity-70 hover:opacity-100 transition-opacity" aria-label="Why is this milestone awaiting funding?">
                            <Info className="w-3 h-3 flex-shrink-0" />
                          </button>
                        </TooltipTrigger>
                        {/* z-[210]: above the fullscreen milestone dialog's z-[200] — both
                            portal to document.body, so without this the tooltip rendered
                            correctly but sat visually behind the dialog's own background. */}
                        <TooltipContent side="top" className="z-[210] max-w-[220px] text-xs">
                          The creator needs to add joules to their balance to fund this milestone before work can be submitted against it.
                        </TooltipContent>
                      </Tooltip>
                    </span>
                  )}
                  {isNotStarted && (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button type="button" className="text-muted-foreground/60 hover:text-muted-foreground transition-colors" aria-label="This milestone hasn't started yet">
                          <Info className="w-3.5 h-3.5" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent side="top" className="z-[210] max-w-[220px] text-xs">
                        This milestone is queued — it&apos;s funded and unlocked automatically once every milestone before it is released. No action needed yet.
                      </TooltipContent>
                    </Tooltip>
                  )}
                  {isRefunded && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide px-2 py-1 rounded-full bg-muted text-muted-foreground border border-border">
                      <Undo2 className="w-3 h-3 flex-shrink-0" />
                      Closed
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button type="button" className="opacity-70 hover:opacity-100 transition-opacity" aria-label="Why is this milestone closed?">
                            <Info className="w-3 h-3 flex-shrink-0" />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent side="top" className="z-[210] max-w-[220px] text-xs">
                          This milestone was closed and won&apos;t be worked on.
                        </TooltipContent>
                      </Tooltip>
                    </span>
                  )}
                  {isBeyondHalt && (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button type="button" className="text-muted-foreground/60 hover:text-muted-foreground transition-colors" aria-label="This milestone will not be funded">
                          <Info className="w-3.5 h-3.5" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent side="top" className="z-[210] max-w-[220px] text-xs">
                        This bounty was closed before this milestone started.
                      </TooltipContent>
                    </Tooltip>
                  )}
                </div>
                <span
                  className={`flex items-center gap-1.5 font-bold text-foreground tabular-nums flex-shrink-0 ${
                    roomy ? 'text-base' : 'text-sm'
                  }`}
                >
                  <Image
                    src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                    alt="Joules"
                    width={16}
                    height={16}
                    className={roomy ? 'w-4 h-4 flex-shrink-0' : 'w-3.5 h-3.5 flex-shrink-0'}
                    loading="lazy"
                  />
                  {phase.value.toLocaleString()}
                </span>
              </div>

              {!isRichTextEmpty(phase.description) ? (
                // No compact override — matches the main Bounty Description's text size.
                <BountyRichText
                  content={phase.description}
                  className="text-muted-foreground"
                />
              ) : (
                <p className="text-muted-foreground/60 italic text-sm">
                  The creator hasn&apos;t detailed this milestone yet.
                </p>
              )}

              {(phase.dueDate || phase.revisionLimit) && (
                <div className="flex items-center gap-3 flex-wrap mt-1.5">
                  {phase.dueDate && (
                    <span className={`inline-flex items-center gap-1 text-muted-foreground ${roomy ? 'text-xs' : 'text-[11px]'}`}>
                      <Calendar className="w-3 h-3 flex-shrink-0" />
                      Due {formatDate(phase.dueDate)}
                    </span>
                  )}
                  {phase.revisionLimit ? (
                    <span className={`inline-flex items-center gap-1 text-muted-foreground ${roomy ? 'text-xs' : 'text-[11px]'}`}>
                      <RefreshCw className="w-3 h-3 flex-shrink-0" />
                      Up to {phase.revisionLimit} revision{phase.revisionLimit !== 1 ? 's' : ''}
                    </span>
                  ) : null}
                </div>
              )}
            </div>
            </div>
          </li>
        )
      })}
    </ol>
  )
}

function EscrowNote({ roomy = false }: { roomy?: boolean }) {
  return (
    <div className="flex items-start gap-2">
      <ShieldCheck className="w-3.5 h-3.5 text-primary flex-shrink-0 mt-0.5" />
      <p className={`text-muted-foreground leading-relaxed ${roomy ? 'text-xs' : 'text-[11px]'}`}>
        Each milestone&apos;s joules are held in escrow by RentPrompts before work starts, and
        released to you once the creator accepts that milestone&apos;s delivery.
      </p>
    </div>
  )
}

/**
 * Payment schedule for a multi-milestone bounty, as an applicant needs to read it:
 * what's delivered, what it pays, when it's due, and whether the money is already held.
 */
export default function BountyMilestones({
  phases,
  estimatedPrice,
  bountyTitle,
  bare = false,
  maximized = false,
  onToggleMaximize,
}: {
  /** When the parent owns fullscreen (the bounty panel), the button toggles it instead of opening the dialog. */
  maximized?: boolean
  onToggleMaximize?: () => void
  phases: Phase[]
  estimatedPrice?: number
  bountyTitle?: string
  /** Drop the top divider/padding when the section is the first thing in its container (e.g. its own tab). */
  bare?: boolean
}) {
  const [expanded, setExpanded] = useState(false)

  if (!Array.isArray(phases) || phases.length < 2) return null

  // A draft hasn't been through approval yet, so the server hasn't stamped phaseNumber or
  // amount — fall back to the same split the backend will compute so the plan still reads
  // correctly before it goes live.
  const fallbackAmounts = computePhaseAmounts(Number(estimatedPrice) || 0)
  const rows: MilestoneRow[] = phases.map((phase, i) => ({
    ...phase,
    number: phase.phaseNumber ?? i + 1,
    value: Number(phase.amount) || fallbackAmounts[i] || 0,
  }))

  const releasedCount = rows.filter((p) => p.status === 'released').length
  const totalPaid = rows.filter((p) => p.status === 'released').reduce((s, p) => s + p.value, 0)

  const summaryPill = releasedCount > 0 && (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-status-success/10 text-status-success border border-status-success/25 flex-shrink-0">
      <CheckCircle2 className="w-3 h-3" />
      {releasedCount} of {rows.length} paid · {totalPaid.toLocaleString()}
      <Image
        src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
        alt="Joules"
        width={12}
        height={12}
        className="w-3 h-3 flex-shrink-0"
        loading="lazy"
      />
    </span>
  )

  return (
    <>
      {/* Flat section — no outer card; it reads as the next part of the page under the description. */}
      <section className={bare ? '' : 'border-t border-border pt-6'}>
        <div className="pb-4 flex items-start justify-between gap-3 flex-wrap">
          <div className="min-w-0">
            {/* role="heading" rather than <h2>: a global mobile rule forces h2 to 1.5rem !important. */}
            <div role="heading" aria-level={2} className="text-base font-semibold text-foreground flex items-center gap-2">
              <Wallet className="w-4 h-4 text-primary flex-shrink-0" />
              Payment Milestones
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              This bounty pays out in {rows.length} stages as work is accepted.
            </p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {summaryPill}
            <button
              type="button"
              onClick={() => (onToggleMaximize ? onToggleMaximize() : setExpanded(true))}
              aria-label={maximized ? 'Exit full screen' : 'View milestones full screen'}
              title={maximized ? 'Exit full screen' : 'View full screen'}
              className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-accent rounded-md transition-colors"
            >
              {maximized ? <Minimize size={18} /> : <Maximize size={16} />}
            </button>
          </div>
        </div>

        <div className="py-2">
          <MilestoneTimeline rows={rows} />
        </div>

        <div className="pt-4">
          <EscrowNote />
        </div>
      </section>

      {/* Fullscreen view — Radix handles focus trapping, Escape, and scroll lock. */}
      <Dialog.Root open={expanded} onOpenChange={setExpanded}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[199] bg-black/60 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in-0" />
          <Dialog.Content className="fixed z-[200] left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(920px,calc(100vw-2rem))] max-h-[90vh] flex flex-col rounded-2xl bg-card border border-border shadow-2xl focus:outline-none overflow-hidden data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95">
            {/* Header */}
            <div className="flex items-start justify-between gap-3 px-4 sm:px-6 py-3.5 sm:py-4 border-b border-border bg-secondary/20 flex-shrink-0">
              <div className="min-w-0">
                <Dialog.Title className="text-base font-bold text-foreground flex items-center gap-2">
                  <Wallet className="w-4 h-4 text-primary flex-shrink-0" />
                  Payment Milestones
                </Dialog.Title>
                <Dialog.Description className="text-xs text-muted-foreground mt-0.5 break-words">
                  {bountyTitle ? `${bountyTitle} · ` : ''}
                  Paid across {rows.length} stages as work is accepted.
                </Dialog.Description>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                {summaryPill}
                <Dialog.Close asChild>
                  <button
                    aria-label="Close full screen"
                    className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-accent rounded-md transition-colors"
                  >
                    <X size={18} />
                  </button>
                </Dialog.Close>
              </div>
            </div>

            {/* Scrollable timeline — overscroll-contain stops scroll from chaining to the
                page behind the dialog once you hit the top/bottom of this list. */}
            <div className="flex-1 overflow-y-auto overscroll-contain px-4 sm:px-6 py-4 sm:py-6 min-h-0">
              <MilestoneTimeline rows={rows} roomy />
            </div>

            {/* Footer */}
            <div className="px-4 sm:px-6 py-3 sm:py-3.5 border-t border-border bg-secondary/10 flex-shrink-0">
              <EscrowNote roomy />
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  )
}
