'use client'

import React, { useEffect, useRef, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { toast } from 'sonner'
import Link from 'next/link'
import Image from 'next/image'
import {
  Loader2, FileText, Tag, Users, Calendar, Clock,
  CalendarCheck, CheckCircle2, AlertCircle, ChevronDown, X, UploadCloud,
  Info, RefreshCw,
} from 'lucide-react'
import { Input } from '../ui/input'
import { Popover, PopoverTrigger, PopoverContent } from '../ui/popover'
import { track } from '@/lib/analytics'
import { Textarea } from '../ui/textarea'
import TooltipWrapper from '@/components/bountysteps/tooltipWrapper'
import { handleUploadFile, handleRemoveFile } from '@/app/utils/fileuploadhelper'
import ConfirmationModal from '@/components/ui/dashboard/confirmdelete'
import { CustomDialogWithDash } from '@/components/bountysteps/CustomDialog'
import { useUser } from '@/app/context/UserContext'
import { joulesAsUSD } from '@/lib/utils/joulesAsUSD'
import {
  computePhaseCount, computePhaseAmounts, phaseAmountBounds, maxRaisableTotal,
  supportsCustomPhaseAmounts, validatePhaseAmounts, redistributePendingAmounts,
  computeChargeWithCommission, BOUNTY_COMMISSION_RATE, grossToNet, netToGross,
  sanitizePhasesForSubmit, type PhaseDraft,
} from '@/lib/utils/bountyPhaseAmounts'
import { isRichTextEmpty } from '@/lib/utils/richText'
import BountyRichEditor from '@/components/bountysteps/BountyRichEditor'
import BountyRichText from '@/components/bountysteps/BountyRichText'
import MilestoneTopUp, { type TopUpResult } from '@/components/bountysteps/MilestoneTopUp'
import { useAuthModal } from '@/components/Auth/AuthModal'
import { useJouleTopup } from '@/hooks/useJouleTopup'

// ── Helpers ───────────────────────────────────────────────────────────────────
function formatDate(dateStr: string) {
  if (!dateStr) return null
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}


function calcDaysLeft(dateStr: string) {
  if (!dateStr) return null
  return Math.ceil((new Date(dateStr).getTime() - Date.now()) / 86400000)
}

// `status` is server-owned — held locally only so the form knows which milestones are
// already funded and must be locked. It is never sent back.

/** Milestones already holding joules can't be resized or rescoped — see guardReleasedPhases.ts. */
const isPhaseLocked = (p?: PhaseDraft) => Boolean(p?.status) && p?.status !== 'pending'

// Title is only required server-side at actual submission — a draft can autosave with
// any single field filled in. Gates autosave on real engagement, not specifically on title.
function hasMeaningfulInput(fd: {
  title: string; content: string; completionDate: string; applyExpireDate: string
  applicantsLimit: string | number; estimatedPrice: string | number
  bountyType: string; useCases: any[]; product_files: any
}) {
  return (
    !!fd.title?.trim() ||
    !isRichTextEmpty(fd.content) ||
    !!fd.completionDate ||
    !!fd.applyExpireDate ||
    !!String(fd.applicantsLimit ?? '').trim() ||
    !!String(fd.estimatedPrice ?? '').trim() ||
    !!fd.bountyType ||
    (Array.isArray(fd.useCases) && fd.useCases.length > 0) ||
    !!fd.product_files
  )
}

// ── Live Preview ──────────────────────────────────────────────────────────────
function BountyPreview({ formData }: { formData: any }) {
  // formData.estimatedPrice is the creator's raw "total bounty amount" (gross) input.
  // Everything shown here — the reward figure, the milestone split — is the NET amount:
  // the only figure ever actually escrowed, split into milestones, or paid to an
  // applicant, and the only one the bounty itself should ever display.
  const netReward = grossToNet(Number(formData.estimatedPrice) || 0)
  const usd = joulesAsUSD(netReward)
  const dl = calcDaysLeft(formData.completionDate)
  const isEmpty = !formData.title && isRichTextEmpty(formData.content) && !formData.estimatedPrice
  const hasPrice = formData.estimatedPrice && Number(formData.estimatedPrice) > 0
  const phases: PhaseDraft[] = formData.phases || []
  // Creator's own split once phases exist — the preview must show what will actually be
  // published, not a recomputed even split.
  const phaseAmounts = phases.length
    ? phases.map((p) => Number(p.amount) || 0)
    : computePhaseAmounts(netReward)

  if (isEmpty) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[260px] gap-4 rounded-2xl border border-dashed border-border bg-secondary/10 p-8 text-center">
        <div className="rounded-2xl border border-border bg-secondary/60 p-4">
          <FileText className="w-8 h-8 text-muted-foreground" />
        </div>
        <div>
          <p className="text-sm font-semibold text-foreground mb-1">Preview will appear here</p>
          <p className="text-xs text-muted-foreground">Start filling the form to see your bounty card</p>
        </div>
      </div>
    )
  }

  const checks = [
    Boolean(formData.title?.trim()),
    !isRichTextEmpty(formData.content),
    Boolean(formData.bountyType),
    Boolean(formData.estimatedPrice),
    Boolean(formData.applicantsLimit),
    Boolean(formData.completionDate),
    Boolean(formData.applyExpireDate),
    Boolean(formData.termsAccepted),
  ]
  const done = checks.filter(Boolean).length
  const pct = Math.round((done / checks.length) * 100)

  return (
    <div className="space-y-4 mb-10 md:mb-0">
      <div className="flex items-center gap-2">
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Live Preview</span>
        <div className="flex-1 h-px bg-border/60" />
        <span className="text-[10px] text-muted-foreground/60 font-medium">Draft</span>
      </div>

      {/* Progress bar */}
      <div className="rounded-xl border border-border bg-secondary/10 px-4 py-3 space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Completeness</p>
          <span className={`text-xs font-bold tabular-nums ${pct === 100 ? 'text-primary' : 'text-muted-foreground'}`}>{pct}%</span>
        </div>
        <div className="h-1.5 rounded-full bg-border overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${pct}%`, background: pct === 100 ? 'var(--gradient-primary, hsl(var(--primary)))' : 'hsl(var(--primary) / 0.7)' }}
          />
        </div>
        {pct === 100 && (
          <p className="text-[11px] text-primary flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 flex-shrink-0" />
            All fields complete — ready to publish!
          </p>
        )}
      </div>

      {/* Card */}
      <div className="relative rounded-2xl border border-border bg-card overflow-hidden shadow-md min-w-0">
        <div className="absolute left-0 top-0 bottom-0 w-[3px] rounded-l-2xl bg-muted-foreground/25" />

        <div className="pl-5 pr-5 pt-4 pb-0 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border bg-muted/80 text-muted-foreground border-border">
                <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/30 flex-shrink-0" />
                Draft
              </span>
              {formData.bountyType && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-secondary text-secondary-foreground border border-border">
                  <Tag className="w-3 h-3 flex-shrink-0" />
                  {formData.bountyType}
                </span>
              )}
            </div>
            <div className="flex items-center gap-3 text-xs text-muted-foreground flex-shrink-0">
              {formData.applicantsLimit && (
                <span className="flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 flex-shrink-0" />
                  {formData.applicantsLimit} slots
                </span>
              )}
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 flex-shrink-0" />
                Just now
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 mb-3">
            {hasPrice ? (
              <>
                <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-xl px-3.5 py-2 flex-shrink-0">
                  <Image
                    src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                    alt="Joules" width={18} height={18} className="w-4 h-4 flex-shrink-0"
                  />
                  <span className="text-xl font-extrabold text-white tabular-nums leading-none">
                    {netReward.toLocaleString()}
                  </span>
                </div>
                {usd && <span className="text-sm text-muted-foreground">≈ {usd}</span>}
              </>
            ) : (
              <div className="h-9 w-36 bg-muted/40 rounded-xl border border-dashed border-border flex items-center justify-center">
                <span className="text-xs text-muted-foreground">Set reward</span>
              </div>
            )}
          </div>

          {formData.title ? (
            <h3 
              className="text-base font-bold text-foreground leading-snug mb-2 capitalize"
              style={{ wordBreak: 'break-all', whiteSpace: 'normal', overflowWrap: 'anywhere' }}
            >
              {formData.title}
            </h3>
          ) : (
            <div className="h-5 w-4/5 bg-muted/40 rounded-lg mb-2 animate-pulse" />
          )}

          {!isRichTextEmpty(formData.content) ? (
            // Same renderer the detail page uses, so the preview is a true preview.
            <BountyRichText content={formData.content} className="text-muted-foreground pb-4" />
          ) : (
            <div className="space-y-1.5 pb-4">
              <div className="h-3.5 w-full bg-muted/30 rounded animate-pulse" />
              <div className="h-3.5 w-5/6 bg-muted/30 rounded animate-pulse" />
            </div>
          )}
        </div>

        {formData.completionDate && dl !== null && dl > 0 && (
          <>
            <div className="mx-5 border-t border-border/50" />
            <div className="px-5 py-2.5 text-xs">
              {dl <= 3
                ? <span className="text-destructive font-semibold">{dl}d left — closing soon</span>
                : <span className="text-muted-foreground">{dl} days left</span>
              }
            </div>
          </>
        )}
      </div>

      {/* Key details */}
      {(hasPrice || formData.applicantsLimit || formData.completionDate || formData.applyExpireDate) && (
        <div className="rounded-xl border border-border bg-secondary/10 overflow-hidden">
          <div className="px-4 pt-3 pb-2 border-b border-border/50">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Key Details</p>
          </div>
          <div className="grid grid-cols-2 divide-x divide-border/50">
            <div className="divide-y divide-border/50">
              <div className="px-4 py-3">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Reward</p>
                {hasPrice ? (
                  <div className="flex items-center gap-1.5">
                    <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="J" width={14} height={14} className="w-3.5 h-3.5 flex-shrink-0" />
                    <span className="text-sm font-bold text-white tabular-nums">{netReward.toLocaleString()} Joules</span>
                  </div>
                ) : <span className="text-xs text-muted-foreground/60 italic">Not set</span>}
              </div>
              <div className="px-4 py-3">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Deadline</p>
                {formData.completionDate ? (
                  <div className="flex items-center gap-1 text-xs font-medium text-foreground">
                    <Calendar className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                    {formatDate(formData.completionDate)}
                  </div>
                ) : <span className="text-xs text-muted-foreground/60 italic">Not set</span>}
              </div>
            </div>
            <div className="divide-y divide-border/50">
              <div className="px-4 py-3">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Applicants</p>
                {formData.applicantsLimit ? (
                  <div className="flex items-center gap-1 text-xs font-medium text-foreground">
                    <Users className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                    {formData.applicantsLimit} slots
                  </div>
                ) : <span className="text-xs text-muted-foreground/60 italic">Not set</span>}
              </div>
              <div className="px-4 py-3">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Apply by</p>
                {formData.applyExpireDate ? (
                  <div className="flex items-center gap-1 text-xs font-medium text-foreground">
                    <CalendarCheck className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                    {formatDate(formData.applyExpireDate)}
                  </div>
                ) : <span className="text-xs text-muted-foreground/60 italic">Not set</span>}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Milestones */}
      {phases.length > 1 ? (
        <div className="rounded-xl border border-border bg-secondary/10 overflow-hidden">
          <div className="px-4 pt-3 pb-2 border-b border-border/50">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Milestones · Paid in {phases.length}
            </p>
          </div>
          <div className="divide-y divide-border/50">
            {phases.map((phase, i) => {
              const locked = isPhaseLocked(phase)
              return (
              <div key={i} className="px-4 py-3 space-y-1 min-w-0">
                <div className="flex items-center justify-between gap-2 min-w-0">
                  <span className="flex items-center gap-2 min-w-0 flex-wrap">
                    <span className="text-sm font-semibold text-foreground min-w-0">Milestone {i + 1}</span>
                    {/* Mirrors the editable list above — the preview must never claim a
                        milestone's paid/funded state differs from what's actually stored. */}
                    {locked && (
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wide flex-shrink-0 ${
                          phase.status === 'refunded'
                            ? 'bg-muted text-muted-foreground'
                            : 'bg-status-success text-status-success-fg'
                        }`}
                      >
                        {phase.status === 'released' ? 'Paid' : phase.status === 'refunded' ? 'Refunded' : 'Funded'}
                      </span>
                    )}
                  </span>
                  <span className="flex items-center gap-1 text-sm font-bold text-foreground tabular-nums flex-shrink-0">
                    <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="J" width={14} height={14} className="w-3.5 h-3.5 flex-shrink-0" />
                    {(phaseAmounts[i] ?? 0).toLocaleString()}
                  </span>
                </div>
                {!isRichTextEmpty(phase.description) ? (
                  <BountyRichText content={phase.description} compact className="text-muted-foreground" />
                ) : (
                  <p className="text-xs text-muted-foreground/60 italic">No description yet</p>
                )}
                <div className="flex items-center gap-3 flex-wrap pt-0.5">
                  <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                    <Calendar className="w-3 h-3 flex-shrink-0" />
                    {phase.dueDate ? formatDate(phase.dueDate) : 'No due date set'}
                  </span>
                  <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                    <RefreshCw className="w-3 h-3 flex-shrink-0" />
                    {phase.revisionLimit || 3} revision{(phase.revisionLimit || 3) !== 1 ? 's' : ''}
                  </span>
                </div>
              </div>
              )
            })}
          </div>
        </div>
      ) : phases[0] ? (
        <div className="rounded-xl border border-border bg-secondary/10 px-4 py-3 flex items-center justify-between">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Revisions Allowed</p>
          <span className="flex items-center gap-1 text-xs font-medium text-foreground">
            <RefreshCw className="w-3 h-3 text-muted-foreground flex-shrink-0" />
            {phases[0].revisionLimit || 3}
          </span>
        </div>
      ) : null}

    </div>
  )
}

// ── Field wrapper ─────────────────────────────────────────────────────────────
// `overflow-wrap: anywhere` rather than Tailwind's `break-words` (break-word): only
// `anywhere` counts toward an element's intrinsic minimum width, so it also stops long
// label/hint text from widening the column on a narrow screen instead of just wrapping
// inside an already-too-wide one.
const WRAP_ANYWHERE: React.CSSProperties = {
  overflowWrap: 'anywhere',
  wordBreak: 'break-word',
  whiteSpace: 'normal', // explicit reset — otherwise an inherited nowrap would silently defeat the two properties above
}

const Field = ({ label, required, hint, hintMode = 'inline', error, children }: {
  label: string; required?: boolean; hint?: string; hintMode?: 'inline' | 'tooltip'; error?: string; children: React.ReactNode
}) => (
  <div className="flex flex-col gap-1 w-full min-w-0 max-w-full">
    <label className="text-sm font-medium text-foreground min-w-0 max-w-full flex items-center gap-1.5" style={WRAP_ANYWHERE}>
      {label} {required && <span className="text-destructive">*</span>}
      {/* Long, situational explanations go behind an icon instead of always sitting under the
          field — short hints (the common case) stay inline below, unchanged. */}
      {hint && hintMode === 'tooltip' && (
        <Popover>
          <PopoverTrigger asChild>
            <button
              type="button"
              className="inline-flex text-muted-foreground hover:text-foreground transition-colors flex-shrink-0"
              aria-label={`More info about ${label}`}
            >
              <Info className="w-3.5 h-3.5" />
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-72 text-xs font-normal text-muted-foreground" style={WRAP_ANYWHERE}>
            {hint}
          </PopoverContent>
        </Popover>
      )}
    </label>
    {children}
    {hint && hintMode === 'inline' && !error && (
      <p className="text-xs text-muted-foreground min-w-0 max-w-full" style={WRAP_ANYWHERE}>{hint}</p>
    )}
    {error && (
      <p className="text-xs text-destructive flex items-start gap-1 min-w-0 max-w-full" style={WRAP_ANYWHERE}>
        <AlertCircle className="w-3 h-3 flex-shrink-0 mt-0.5" />
        <span className="min-w-0" style={WRAP_ANYWHERE}>{error}</span>
      </p>
    )}
  </div>
)

// ── Section header — breaks the long field list into scannable groups ──────────
const SectionHeader = ({ children }: { children: React.ReactNode }) => (
  <div className="flex items-center gap-2 pt-1">
    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{children}</span>
    <div className="flex-1 h-px bg-border/60" />
  </div>
)

// bg-muted resolves to the exact same color as the page background in dark mode (see
// globals.css --muted/--background), so it's invisible here — bg-secondary actually
// has contrast against the page in both themes.
const Bar = ({ className = '' }: { className?: string }) => (
  <div className={`animate-pulse rounded-md bg-secondary ${className}`} />
)
const SkeletonSectionHeader = ({ width }: { width: string }) => (
  <div className="flex items-center gap-2 pt-1">
    <Bar className={`h-3 ${width}`} />
    <div className="flex-1 h-px bg-border/60" />
  </div>
)
const SkeletonField = ({ labelWidth, controlHeight = 'h-10', hintWidth }: {
  labelWidth: string; controlHeight?: string; hintWidth?: string
}) => (
  <div className="flex flex-col gap-1.5 w-full">
    <Bar className={`h-3.5 ${labelWidth}`} />
    <Bar className={`${controlHeight} w-full`} />
    {hintWidth && <Bar className={`h-2.5 ${hintWidth}`} />}
  </div>
)
// Mirrors the real form's layout/breakpoints so the swap-in doesn't jump (phase cards aren't known yet, so unrepresented).
const BountyFormSkeleton = () => (
  <div className="w-full overflow-x-hidden">
    <div className="grid grid-cols-1 lg:grid-cols-2 lg:divide-x lg:divide-border/40 lg:h-[calc(100vh-160px)]">
      <div className="lg:overflow-y-auto lg:no-scrollbar px-4 md:px-8 py-6 pb-24 lg:pb-6 min-w-0">
        <div className="w-full min-w-0 space-y-5">
          <SkeletonSectionHeader width="w-16" />
          <SkeletonField labelWidth="w-24" hintWidth="w-3/5" />
          <div className="flex flex-col gap-1.5 w-full">
            <Bar className="h-3.5 w-32" />
            <div className="flex gap-1.5">
              {Array.from({ length: 6 }).map((_, i) => <Bar key={i} className="h-7 w-7" />)}
            </div>
            <Bar className="h-28 w-full" />
          </div>
          <SkeletonField labelWidth="w-44" />

          <SkeletonSectionHeader width="w-32" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <SkeletonField labelWidth="w-40" hintWidth="w-4/5" />
            <SkeletonField labelWidth="w-28" hintWidth="w-2/3" />
          </div>

          <SkeletonSectionHeader width="w-20" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <SkeletonField labelWidth="w-28" />
            <SkeletonField labelWidth="w-32" />
          </div>

          <SkeletonSectionHeader width="w-36" />
          <Bar className="h-20 w-full" />
          <Bar className="h-4 w-2/5" />
        </div>
      </div>
      <div className="hidden lg:block lg:overflow-y-auto lg:no-scrollbar px-4 md:px-8 py-6 lg:pb-6 border-t border-border/30 lg:border-t-0 bg-secondary/5 min-w-0">
        <div className="w-full min-w-0 space-y-4">
          <Bar className="h-3 w-24" />
          <Bar className="h-14 w-full rounded-xl" />
          <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <Bar className="h-6 w-20 rounded-full" />
              <Bar className="h-4 w-16" />
            </div>
            <Bar className="h-9 w-32 rounded-xl" />
            <Bar className="h-5 w-4/5" />
            <div className="space-y-1.5">
              <Bar className="h-3.5 w-full" />
              <Bar className="h-3.5 w-5/6" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
)

// Shown when the edit-flow fetch fails — a blank form here would let a stray keystroke autosave empty fields over the real bounty.
const BountyFormLoadError = ({ onRetry }: { onRetry: () => void }) => (
  <div className="flex flex-col items-center justify-center gap-3 py-24 px-4 text-center">
    <AlertCircle className="w-8 h-8 text-destructive" />
    <p className="text-sm font-semibold text-foreground">Couldn't load this bounty</p>
    <p className="text-xs text-muted-foreground max-w-xs">Check your connection and try again.</p>
    <button
      onClick={onRetry}
      className="h-9 px-4 rounded-lg text-sm font-semibold bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
    >
      Try again
    </button>
  </div>
)

// ── Date input with calendar icon ─────────────────────────────────────────────
const DateInput = ({ className = '', ...props }: React.InputHTMLAttributes<HTMLInputElement>) => (
  <div className="relative">
    <input
      type="date"
      {...props}
      className={`w-full h-10 rounded-md border border-border bg-background px-3 pr-9 text-sm text-foreground
        focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all
        [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute
        [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:w-full
        [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:cursor-pointer
        ${className}`}
    />
    <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
  </div>
)

const AUTOSAVE_ELIGIBLE_STATUSES = new Set(['', 'pending', 'denied'])


const AUTOSAVE_BACKSTOP_MS = 25000

// ── Main Component ────────────────────────────────────────────────────────────
export default function CreateBountyForm() {
  const userContext = useUser()
  // Hoist with safe defaults so every hook below has stable references on every render
  // The actual guard (return null) comes AFTER all hooks to satisfy React's rules of hooks
  const user = userContext?.user ?? null
  const isLoadingUser = userContext?.isLoadingUser ?? true // true = still loading → prevents premature openModal
  const { topUp: topUpJoules, isProcessing: isTopUpProcessing } = useJouleTopup()
  // Discounted joules can't fund a bounty (they exist for generation/listings/etc.) — the
  // backend enforces this atomically; every affordability check here must use this, not raw
  // coinBalance, so the UI never promises a publish the backend will then reject.
  const withdrawableBalance = Math.max(0, (user?.coinBalance || 0) - ((user as any)?.nonWithdrawableBalance || 0))

  const router = useRouter()
  const searchParams = useSearchParams()
  const id = searchParams?.get('Id')
  const { openModal } = useAuthModal()

  // Bounty creation funnel — top: creator opened the create form (not editing).
  useEffect(() => {
    if (!id) track('BOUNTY_CREATE_STARTED', { source_page: '/bounties/create' })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [submitConfirmModal, setSubmitConfirmModal] = useState(false)
  // A real Razorpay payment belongs in its own modal, not a toast action button — too
  // easy to dismiss/miss, and too vague a click target for "this charges your card."
  const [insufficientBalance, setInsufficientBalance] = useState<{ required: number; have: number; shortfall: number } | null>(null)
  const [clickedButton, setClickedButton] = useState<string | null>(null)

  const [publishedViaTopUp, setPublishedViaTopUp] = useState(false)
  const [tagOptions, setTagOptions] = useState<any[]>([])
  const [isUseCasesLoading, setIsUseCasesLoading] = useState(false)
  const [lowBalanceWarning, setLowBalanceWarning] = useState('')
  const draftIdRef = useRef<string | null>(id || null)
  const hasHydratedRef = useRef(false)
  // Edit flow only — a fresh "Start from Scratch" form has nothing to wait on.
  const [isHydrating, setIsHydrating] = useState(Boolean(id))
  const [hydrationError, setHydrationError] = useState(false)
  const autosaveAbortRef = useRef<AbortController | null>(null)
  // Set only while the *first* save for this bounty (the create POST) is in flight.
  // Publish awaits this so it never races the create call into making a duplicate row.
  const creatingPromiseRef = useRef<Promise<void> | null>(null)
  const lastSavedSnapshotRef = useRef<string | null>(null)
  const saveDraftRef = useRef<() => void>(() => {})
  const [saveStatus, setSaveStatus] = useState<'idle' | 'dirty' | 'saving' | 'saved' | 'error'>('idle')
  const [saveErrorMessage, setSaveErrorMessage] = useState<string | null>(null)
  const [fileLoading, setFileLoading] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [initialCompletionDate, setInitialCompletionDate] = useState('')
  const [initialApplyExpireDate, setInitialApplyExpireDate] = useState('')
  // Baseline for the "can only be increased" rule on a live bounty's reward.
  const [initialPrice, setInitialPrice] = useState(0)
  // The plan as persisted. Lock state must never be derived from the live, half-typed form
  // array — a transient value flipping the milestone count would disable the very field the
  // creator is typing in, with no way back.
  const [initialPhases, setInitialPhases] = useState<PhaseDraft[]>([])
  // Mirrors the backend's own floor (beforeChange.ts) — see why a lower limit is rejected.
  const [approvedApplicantsCount, setApprovedApplicantsCount] = useState(0)
  // Phase cards collapse to a summary by default — a 5-phase bounty otherwise stacks 15+
  // inputs on one screen. Phase 1 starts open since it's the first thing to fill in.
  const [expandedPhases, setExpandedPhases] = useState<Set<number>>(new Set([0]))

  const [catOpen, setCatOpen] = useState(false)
  const catDropdownRef = useRef<HTMLDivElement>(null)

  const [formData, setFormData] = useState({
    title: '', content: '', user: '',
    completionDate: '', applyExpireDate: '',
    applicantsLimit: '', estimatedPrice: '', updatedEstimatedPrice: '',
    product_files: null as any, termsAccepted: false as any,
    needsApproval: '', tags: [] as any[], slug: '',
    useCases: [] as any[], bountyType: '', status: '',
    phases: [] as PhaseDraft[],
  })

  const [errors, setErrors] = useState<Record<string, string>>({
    title: '', content: '', bountyType: '', estimatedPrice: '',
    updatedEstimatedPrice: '', completionDate: '', applyExpireDate: '',
    applicantsLimit: '', useCases: '', product_files: '', phases: '', phaseDueDates: '',
    phaseAmounts: '',
  })

  const today = new Date().toISOString().split('T')[0]

  // formData.estimatedPrice is the creator's raw "Total Bounty Amount" input — GROSS, what
  // they're actually charged. The platform carves BOUNTY_COMMISSION_RATE off the top; only
  // the remaining NET amount is ever split into milestones, shown as the reward, or sent to
  // the backend for anything except the submission payload itself (which sends gross — the
  // backend's own convertGrossPriceToNet.ts hook is the one authoritative conversion point).
  const priceNum = Number(formData.estimatedPrice) || 0
  const netReward = grossToNet(priceNum)
  // Live milestone split — the creator's own amounts once they've set any, falling back to
  // the even split before the phases array exists. Drives the publish modal and price hint.
  const phaseAmounts = formData.phases.length
    ? formData.phases.map(p => Number(p.amount) || 0)
    : computePhaseAmounts(netReward)
  // Scoped to the plan this bounty actually has: the milestone count freezes at approval
  // while the reward can still rise, so a price-derived band would be one its own
  // milestones could never satisfy.
  const amountBounds = phaseAmountBounds(netReward, formData.phases.length || undefined)
  const canSetAmounts = supportsCustomPhaseAmounts(formData.phases.length)
  // Ceiling on a live raise — beyond it no split of the remaining milestones is valid.
  // Also from the persisted plan, so it stays stable while the creator edits. Already a NET
  // figure (phase amounts are always net) — no conversion needed.
  const raiseCeiling = maxRaisableTotal(initialPhases)
  const allocated = phaseAmounts.reduce((s, a) => s + a, 0)
  const unallocated = netReward - allocated

  // The bounty can't be "complete" before its own last milestone is even due — the
  // Completion Deadline picker must never offer a date earlier than that.
  const latestPhaseDueDate = formData.phases.reduce(
    (max: string, p: { dueDate?: string }) => (p.dueDate && p.dueDate > max ? p.dueDate : max),
    '',
  )
  // Applicants need to be selected and working before the first milestone's own
  // deadline — Last Date to Apply must fall on or before it, not just before the
  // overall Completion Deadline (which can sit weeks past milestone 1).
  const firstPhaseDueDate = formData.phases[0]?.dueDate || ''

  // Hide dashboard footer while this form is mounted (only if a separate
  // footer element actually exists as a sibling — otherwise lastElementChild
  // is the page content itself and hiding it blanks the whole form)
  useEffect(() => {
    const container = document.getElementById('dashboard-scroll-container')
    const footer = container && container.children.length > 1
      ? (container.lastElementChild as HTMLElement | null)
      : null
    if (footer) footer.style.display = 'none'
    return () => { if (footer) footer.style.display = '' }
  }, [])

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (catDropdownRef.current && !catDropdownRef.current.contains(e.target as Node)) setCatOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  useEffect(() => {
    if (isLoadingUser) return
    if (!user?.id) { openModal() }
  }, [user, isLoadingUser])

  useEffect(() => {
    const fetchUseCases = async () => {
      setIsUseCasesLoading(true)
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/useCases?depth=0`)
        const data = await res.json()
        if (data?.docs) {
          setTagOptions(data.docs.map((item: any) => ({
            id: item.id, value: item.value || item.id,
            label: item.label, description: item.description || '',
            price: item.price || 0,
          })))
        }
      } catch { /* noop */ } finally { setIsUseCasesLoading(false) }
    }
    fetchUseCases()
  }, [])

  useEffect(() => {
    // Hydrate from the server at most once per mount. Without this guard, the autosave's
    // own router.replace(...?Id=<newId>) after creating a fresh draft (below) changes `id`
    // and re-fires this effect — refetching the bounty and overwriting formData with
    // whatever was typed BEFORE that first autosave snapshot, silently discarding every
    // keystroke typed while the create request was in flight.
    if (hasHydratedRef.current) return
    if (id) {
      fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties/bounty-detail/${id}`, {
        method: 'GET', credentials: 'include',
        // Bounded so a stalled connection can't leave the skeleton spinning forever.
        signal: AbortSignal.timeout(15000),
      }).then(r => {
        if (!r.ok) throw new Error(`bounty-detail ${r.status}`)
        return r.json()
      }).then(({ data: b }) => {
        if (!b) throw new Error('bounty-detail returned no data')
        draftIdRef.current = id
        // Baseline for the "can only extend, not shorten" restriction below — captured
        // once at load, before any edits, so it reflects what was actually approved.
        setInitialCompletionDate(b.completionDate ? new Date(b.completionDate).toISOString().split('T')[0] : '')
        setInitialApplyExpireDate(b.applyExpireDate ? new Date(b.applyExpireDate).toISOString().split('T')[0] : '')
        setInitialPrice(Number(b.estimatedPrice) || 0)
        setApprovedApplicantsCount(
          Array.isArray(b.applicants)
            ? b.applicants.filter((a: any) => a.applicantStatus === 'approved').length
            : 0,
        )
        setInitialPhases(
          (b.phases || []).map((p: any) => ({
            description: p.description || '',
            dueDate: p.dueDate ? p.dueDate.slice(0, 10) : '',
            revisionLimit: p.revisionLimit || 3,
            amount: Number(p.amount) || 0,
            status: p.status || 'pending',
          })),
        )
        setFormData({
          title: b.title || '', content: b.content || '', user: b.product_files?.user || '',
          completionDate: b.completionDate ? new Date(b.completionDate).toISOString().split('T')[0] : '',
          applyExpireDate: b.applyExpireDate ? new Date(b.applyExpireDate).toISOString().split('T')[0] : '',
          applicantsLimit: b.applicantsLimit ?? '',
          // b.estimatedPrice is the stored NET reward — reverse it to the gross "Total
          // Bounty Amount" figure so reopening the form shows back what the creator
          // originally intended to pay, not the smaller post-commission reward.
          estimatedPrice: b.estimatedPrice ? String(netToGross(b.estimatedPrice)) : '',
          updatedEstimatedPrice: b.updatedEstimatedPrice ?? '', product_files: b.product_files || '',
          termsAccepted: b.termsAccepted || false, slug: b.slug || '',
          needsApproval: b.needsApproval || '', tags: b.tags || [],
          status: b.status || '', bountyType: b.bountyType || '',
          useCases: b.useCases?.map((u: any) => u.id) || [],
          phases: b.phases?.map((p: any) => ({
            description: p.description || '',
            dueDate: p.dueDate ? p.dueDate.slice(0, 10) : '',
            revisionLimit: p.revisionLimit || 3,
            amount: Number(p.amount) || 0,
            status: p.status || 'pending',
          })) || [],
        })
      }).catch((err) => { console.error(err); setHydrationError(true) })
        .finally(() => { hasHydratedRef.current = true; setIsHydrating(false) })
    } else {
      hasHydratedRef.current = true
    }
  }, [id])

  // Resize formData.phases to match the price-derived count — preserving already-typed
  // descriptions at their existing index, only adding/removing slots at the end — and
  // re-split the reward across them.
  useEffect(() => {
    // The creator's typed value is gross; every milestone-count/split computation below
    // needs the net (payable) figure — exactly what the backend will actually store.
    const price = grossToNet(Number(formData.estimatedPrice) || 0)
    const count = computePhaseCount(price)
    setFormData(p => {
      // A bounty that's past approval with zero persisted phases predates this feature —
      // it was approved under the old lump-sum model. The server now deliberately refuses
      // to attach a phase plan to it (computeBountyPhases.ts), so building one here would
      // just show milestone cards that vanish again on reload. Leave it exactly as-is.
      const isLegacyPhaseless =
        Boolean(id) && p.phases.length === 0 && ['approved', 'expired', 'completed', 'suspended'].includes(p.status)
      if (isLegacyPhaseless) return p

      // Once any milestone holds joules the count is frozen — the server enforces the same
      // rule (see computeBountyPhases.ts), and re-slicing here would drop funded milestones
      // out of the array entirely while the creator is mid-keystroke.
      const hasLivePlan = p.phases.some(ph => isPhaseLocked(ph))
      const targetCount = hasLivePlan ? p.phases.length : count

      const countChanged = p.phases.length !== targetCount
      const currentTotal = p.phases.reduce((s, ph) => s + (Number(ph.amount) || 0), 0)
      // Already consistent — bail before redistributing, or proportional rounding would
      // nudge a settled split by a joule or two on every hydration.
      if (!countChanged && currentTotal === price) return p
      // Only genuinely invalid when the price can't even cover what's already LOCKED —
      // never against currentTotal, which includes the pending amounts this effect is
      // about to recompute. Comparing against currentTotal was the bug: raise the price
      // too high even briefly (an extra typed digit) and the pending milestones inflate
      // to match; reducing the price back down then always read as "still below total"
      // and this guard froze the plan permanently, with no way to recover except the
      // "Split evenly" button.
      const frozenTotal = hasLivePlan
        ? p.phases.reduce((s, ph) => s + (isPhaseLocked(ph) ? Number(ph.amount) || 0 : 0), 0)
        : 0
      if (hasLivePlan && price < frozenTotal) return p

      const sized: PhaseDraft[] = Array.from(
        { length: targetCount },
        (_, i) => p.phases[i] || { description: '', dueDate: '', revisionLimit: 3, amount: 0, status: 'pending' },
      )
      // A changed milestone count invalidates any custom split; otherwise keep the
      // creator's proportions and let funded milestones hold their exact amounts.
      const amounts = countChanged ? computePhaseAmounts(price) : redistributePendingAmounts(sized, price)
      return { ...p, phases: sized.map((ph, i) => ({ ...ph, amount: Math.max(0, amounts[i] ?? 0) })) }
    })
  }, [formData.estimatedPrice])

  const handleInput = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    // Clamp applicantsLimit to 1–100 on every keystroke so the user can never
    // commit a value outside the allowed range, even via direct keyboard input.
    // Matches the backend's actual cap (Bounties.ts field max + beforeChange.ts).
    let sanitized = value
    if (name === 'applicantsLimit' && value !== '') {
      const n = Math.min(100, Math.max(1, Number(value)))
      sanitized = String(n)
    }
    setFormData(p => ({ ...p, [name]: sanitized }))
    if (sanitized) setErrors(p => ({ ...p, [name]: '' }))
  }

  const handleUseCaseSelect = (useCase: any) => {
    if (formData.useCases[0] === useCase.id) {
      setFormData(p => ({ ...p, useCases: [], bountyType: '', estimatedPrice: id ? p.estimatedPrice : '' }))
    } else {
      setFormData(p => ({
        ...p, bountyType: useCase.value, useCases: [useCase.id],
        estimatedPrice: id ? p.estimatedPrice : useCase.price.toString(),
      }))
    }
    setErrors(p => ({ ...p, useCases: '', bountyType: '' }))
    setCatOpen(false)
  }

  const handlePriceChange = (value: string) => {
    if (value === '') {
      setFormData(p => ({ ...p, estimatedPrice: '' }))
      setErrors(p => ({ ...p, estimatedPrice: 'Please enter bounty price.' }))
      setLowBalanceWarning(''); return
    }
    const newPrice = parseFloat(value)
    if (isNaN(newPrice)) return

    // A live bounty's reward can be raised but never lowered — the increase lands on the
    // milestones that haven't started yet. Terminal bounties are fixed outright.
    if (['completed', 'expired'].includes(formData.status)) {
      setFormData(p => ({ ...p, estimatedPrice: value }))
      setErrors(p => ({ ...p, estimatedPrice: `The reward can't be changed once a bounty is ${formData.status}.` }))
      return
    }
    if (formData.status === 'approved') {
      setFormData(p => ({ ...p, estimatedPrice: value }))
      // initialPrice is net (the current, actually-escrowed reward); newPrice is the
      // creator's raw gross input — compare net-to-net via the same conversion the backend
      // will apply, not the two mismatched scales directly.
      if (grossToNet(newPrice) < initialPrice) {
        // Naming the floor matters: mid-edit the value is often transiently low (a digit
        // deleted before typing a bigger number), and "can only be increased" alone reads
        // like the field is stuck rather than simply not there yet. Floor is shown in the
        // same gross scale the creator is typing in.
        setErrors(p => ({
          ...p,
          estimatedPrice: `Keep typing — the total amount can't go below ${netToGross(initialPrice).toLocaleString()} Joules (reward: ${initialPrice.toLocaleString()}).`,
        }))
        return
      }
      if (!formData.phases.some(ph => !isPhaseLocked(ph))) {
        setErrors(p => ({ ...p, estimatedPrice: 'Every milestone is already funded, so the reward can no longer be changed.' }))
        return
      }
      setErrors(p => ({ ...p, estimatedPrice: '' }))
      // Nothing is charged now — the extra joules are only drawn when each raised
      // milestone reaches its turn, so this is a heads-up rather than a blocker.
      setLowBalanceWarning('')
      return
    }

    // Only milestone 1 is charged at publish; the rest are funded as each one releases.
    // newPrice is gross — split the NET equivalent into milestones, then gross up just
    // milestone 1's share to get what's actually charged (includes its slice of commission).
    const netPrice = grossToNet(newPrice)
    const milestone1 = computePhaseAmounts(netPrice)[0] ?? netPrice
    const dueNow = computeChargeWithCommission(milestone1).total
    setFormData(p => ({ ...p, estimatedPrice: value }))
    setErrors(p => ({ ...p, estimatedPrice: '' }))
    setLowBalanceWarning(
      dueNow > withdrawableBalance
        ? `Short ${Math.ceil(dueNow - withdrawableBalance).toLocaleString()} Joules to publish — top up & pay instantly at publish, or save as draft.`
        : '',
    )
  }

  const validate = () => {
    const e: Record<string, string> = {}
    if (!formData.title?.trim())    e.title = 'Bounty Title is required'
    if (isRichTextEmpty(formData.content))  e.content = 'Bounty Description is required'
    if (!formData.estimatedPrice)   e.estimatedPrice = 'Estimated Price is required'
    if (!formData.completionDate)   e.completionDate = 'Completion date is required'
    if (!formData.applyExpireDate)  e.applyExpireDate = 'Apply-by date is required'
    // Cross-field: apply-by date must not be after the completion deadline
    if (formData.completionDate && formData.applyExpireDate) {
      if (new Date(formData.applyExpireDate) > new Date(formData.completionDate)) {
        e.applyExpireDate = 'Apply-by date cannot be after the completion deadline.'
        e.completionDate  = 'Completion deadline must be on or after the apply-by date.'
      }
    }
    if (!formData.applicantsLimit)        e.applicantsLimit = 'Applicants limit is required'
    else if (Number(formData.applicantsLimit) < 1)   e.applicantsLimit = 'Minimum 1 applicant required'
    else if (Number(formData.applicantsLimit) > 100) e.applicantsLimit = 'Applicants limit cannot exceed 100'
    else if (Number(formData.applicantsLimit) < approvedApplicantsCount) {
      e.applicantsLimit = `Cannot go below ${approvedApplicantsCount} — that many applicants are already approved`
    }
    if (formData.phases.length > 1 && formData.phases.some(p => isRichTextEmpty(p.description))) {
      e.phases = 'Every milestone needs a description'
    }
    // Mirrors the server's band + exact-sum rules so the creator sees the problem here
    // rather than as a rejected submit.
    if (formData.phases.length > 1) {
      const amountError = validatePhaseAmounts(
        grossToNet(Number(formData.estimatedPrice) || 0),
        formData.phases.map(p => Number(p.amount) || 0),
        // Judge the plan this bounty actually has — its count froze at approval and a
        // later price raise can legitimately outgrow its original tier.
        formData.phases.length,
        formData.phases.map(p => isPhaseLocked(p)),
      )
      if (amountError) e.phaseAmounts = amountError
    }
    // A live bounty's reward may be raised but never cut. initialPrice/raiseCeiling are net
    // (the actual, currently-escrowed/max-raisable reward) — compare against the creator's
    // gross input converted to its net equivalent, not the raw gross figure.
    if (formData.status === 'approved' && initialPrice > 0 && netReward < initialPrice) {
      e.estimatedPrice = 'The reward on a live bounty can only be increased, not reduced.'
    } else if (
      formData.status === 'approved' && raiseCeiling !== null &&
      netReward > raiseCeiling
    ) {
      // Past this, the not-yet-started milestones would each have to exceed the 40% cap —
      // no manual split can satisfy it, so say the real number (in the same gross scale the
      // creator is typing in) rather than let them submit.
      e.estimatedPrice = `On a live bounty the total amount can be raised to at most ${netToGross(raiseCeiling).toLocaleString()} Joules (reward: ${raiseCeiling.toLocaleString()}). Release the milestone in progress first, or post the extra work as a separate bounty.`
    }
    if (formData.phases.length > 1) {
      const missingDueDate = formData.phases.some(p => !p.dueDate)
      if (missingDueDate) {
        e.phaseDueDates = 'Every milestone needs a due date'
      } else {
        // Each phase must fall strictly after the previous one (and after Last Date to
        // Apply for phase 1), and the final phase can't run past the overall deadline.
        const bounds = [formData.applyExpireDate, ...formData.phases.map(p => p.dueDate)]
        let ordered = true
        for (let i = 1; i < bounds.length; i++) {
          if (bounds[i - 1] && bounds[i] && new Date(bounds[i]!) <= new Date(bounds[i - 1]!)) ordered = false
        }
        const lastDue = formData.phases[formData.phases.length - 1]?.dueDate
        const pastDeadline =
          formData.completionDate && lastDue && new Date(lastDue) > new Date(formData.completionDate)
        if (!ordered) {
          e.phaseDueDates = 'Each milestone due date must be after the previous milestone (and after Last Date to Apply).'
        } else if (pastDeadline) {
          e.phaseDueDates = "The final milestone's due date can't be after the Completion Deadline."
        }
      }
    }
    setErrors(p => ({ ...p, ...e }))
    return Object.keys(e).length === 0
  }

  const handleFormSubmit = async (needsApproval: boolean) => {
    setIsLoading(true)
    try {
      // Autosave may already be creating this bounty's first row — wait for it so this
      // submit PATCHes that row instead of racing it into a duplicate POST.
      if (creatingPromiseRef.current) await creatingPromiseRef.current
      // A stale in-flight autosave PATCH could otherwise resolve after this submit and
      // overwrite it — this request is always the freshest, user-confirmed data.
      autosaveAbortRef.current?.abort()
      const targetId = draftIdRef.current
      const bountyData = {
        title: formData.title, content: formData.content,
        completionDate: new Date(formData.completionDate).toISOString(),
        applyExpireDate: new Date(formData.applyExpireDate).toISOString(),
        applicantsLimit: Number(formData.applicantsLimit),
        estimatedPrice: Number(formData.estimatedPrice),
        updatedEstimatedPrice: Number(formData.updatedEstimatedPrice) || 0,
        bountyType: formData.bountyType, useCases: formData.useCases,
        user: user?.id, status: formData.status === 'denied' ? 'pending' : formData.status || 'pending',
        termsAccepted: Boolean(formData.termsAccepted), needsApproval,
        product_files: (() => {
          const pf = formData.product_files as any
          if (typeof pf === 'string' && pf) return pf
          if (Array.isArray(pf) && pf.length > 0) { const f = pf[0]; return typeof f === 'string' ? f : f?.id || null }
          if (pf?.id) return pf.id
          return null
        })(),
        tags: formData.tags,
        phases: sanitizePhasesForSubmit(formData.phases),
      }
      // Title, description and files are frozen once a bounty is live (the server rejects any change), and
      // the editors re-serialise the stored text on load, so re-sending them reads as an edit. Send only
      // what a live bounty can actually change.
      if (targetId && ['approved', 'expired', 'completed', 'suspended'].includes(formData.status)) {
        delete (bountyData as any).title
        delete (bountyData as any).content
        delete (bountyData as any).product_files
      }
      const url = targetId
        ? `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties/${targetId}?depth=0`
        : `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties?depth=0`
      const res = await fetch(url, {
        method: targetId ? 'PATCH' : 'POST', credentials: 'include',
        headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(bountyData),
      })
      if (res.ok) {
        const result = await res.json()
        track(needsApproval ? 'BOUNTY_PUBLISHED' : 'BOUNTY_DRAFT_SAVED', {
          bounty_id: result?.doc?.id,
          is_update: !!targetId,
          estimated_price: Number(formData.estimatedPrice) || 0,
        })
        toast.success(id ? 'Bounty Updated!' : 'Bounty Created!')
        router.push(`/dashboard/bounty/result?slug=${result?.doc?.slug}`)
      } else {
        const err = await res.json()
        toast.error(err.message || 'Failed. Please try again.')
      }
      // Balance refresh is a nice-to-have for whatever screen the user lands on next —
      // it must not hold the "Publishing…" spinner (or the redirect) waiting on a second
      // round trip after the bounty write already succeeded or failed.
      // (fresh /meapi through the shared UserContext query; never rejects)
      userContext?.refreshUser()
    } catch { toast.error('An error occurred. Please try again.') } finally { setIsLoading(false) }
  }

  // Shared by both publish entry points below (the confirm-dialog path and the direct
  // republish-while-already-approved path) — one place computes "can we afford milestone 1
  // right now," so the two paths can never independently disagree about it.
  const computePublishShortfall = (): { required: number; have: number; shortfall: number } | null => {
    // An already-approved bounty was already charged milestone 1 at its original approval —
    // resubmitting it (a plain edit, no status change) moves no money, mirroring
    // updateCoinBalance.ts's approved→approved branch. Without this, republishing an edited,
    // already-live bounty demanded milestone 1's full charge all over again.
    if (formData.status === 'approved') return null
    // Publishing only charges milestone 1 (plus the platform commission on it) — later
    // milestones are funded as each prior one is released, so the full price is not
    // required upfront.
    const milestone1 = phaseAmounts[0] ?? netReward
    const required = computeChargeWithCommission(milestone1).total
    const have = withdrawableBalance
    if (have >= required) return null
    return { required, have, shortfall: Math.ceil(required - have) }
  }

  const handleSubmitWrapper = (buttonType: string | null) => {
    setClickedButton(buttonType)
    if (!buttonType || !validate()) {
      if (!validate()) toast.error('Please fill all required fields.')
      return
    }
    if (buttonType === 'publish') {
      const info = computePublishShortfall()
      if (info) {
        setInsufficientBalance(info)
        setClickedButton(null); return
      }
    }
    setIsLoading(true)
    handleFormSubmit(buttonType === 'publish').finally(() => { setIsLoading(false); setClickedButton(null) })
  }

  // Top up exactly the milestone-1 shortfall, then publish immediately — no separate trip to
  // a pricing page and no need to re-click Publish once the payment is confirmed. If the
  // balance somehow still comes up short (a concurrent spend elsewhere), the backend's own
  // atomic check in updateCoinBalance.ts is the real guard and will reject the publish then.
  const handleTopUpAndPublish = async (shortfall: number) => {
    // Confirm dialog stays open (buttons disabled via isTopUpProcessing) through the
    // script-load + order-creation gap, and only closes once Razorpay's own UI is actually
    // about to take over — no blank moment between "our modal vanished" and "Razorpay appeared."
    const credited = await topUpJoules(shortfall, () => setSubmitConfirmModal(false))
    if (!credited) return
    setClickedButton('publish')
    setIsLoading(true)
    setPublishedViaTopUp(true)
    handleFormSubmit(true).finally(() => {
      setIsLoading(false); setClickedButton(null); setPublishedViaTopUp(false)
    })
  }

  const saveDraft = async () => {
    if (!user?.id) return
    if (!hasHydratedRef.current) return
    if (!AUTOSAVE_ELIGIBLE_STATUSES.has(formData.status)) return
    // Title used to be required server-side on every write, so a content-only (or
    // price/date-only) fill-in would autosave, then silently fail. Title is now only
    // required at actual submission (Bounties.ts), so any real signal of engagement
    // is enough to persist a draft — nothing typed is ever lost on exit.
    if (!hasMeaningfulInput(formData)) return
    // A create for this bounty is already in flight — don't fire a second POST (that
    // would produce two rows). The next trigger PATCHes correctly once draftIdRef is set.
    if (!draftIdRef.current && creatingPromiseRef.current) return
    const bountyData = {
      title: formData.title,
      content: formData.content,
      completionDate: formData.completionDate ? new Date(formData.completionDate).toISOString() : undefined,
      applyExpireDate: formData.applyExpireDate ? new Date(formData.applyExpireDate).toISOString() : undefined,
      applicantsLimit: formData.applicantsLimit ? Number(formData.applicantsLimit) : undefined,
      estimatedPrice: formData.estimatedPrice ? Number(formData.estimatedPrice) : undefined,
      updatedEstimatedPrice: Number(formData.updatedEstimatedPrice) || 0,
      bountyType: formData.bountyType, useCases: formData.useCases,
      user: user.id, termsAccepted: Boolean(formData.termsAccepted), needsApproval: false,
      product_files: (() => {
        const pf = formData.product_files as any
        if (typeof pf === 'string' && pf) return pf
        if (Array.isArray(pf) && pf.length > 0) { const f = pf[0]; return typeof f === 'string' ? f : f?.id || null }
        if (pf?.id) return pf.id
        return null
      })(),
      tags: formData.tags,
      phases: sanitizePhasesForSubmit(formData.phases),
    }

    // Skip the network call if nothing changed since the last successful save.
    const snapshot = JSON.stringify(bountyData)
    if (snapshot === lastSavedSnapshotRef.current) return

    autosaveAbortRef.current?.abort()
    const ctrl = new AbortController()
    autosaveAbortRef.current = ctrl
    setSaveStatus('saving')
    setSaveErrorMessage(null)
    // Recorded only on success (below) — a failed attempt must not be remembered as
    // "already saved," or the next trigger's unchanged-snapshot guard would silently
    // skip retrying it forever.
    const isCreating = !draftIdRef.current
    let markCreateDone: (() => void) | undefined
    if (isCreating) creatingPromiseRef.current = new Promise(resolve => { markCreateDone = resolve })
    try {
      const draftId = draftIdRef.current
      const url = draftId
        ? `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties/${draftId}?depth=0`
        : `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties?depth=0`
      const res = await fetch(url, {
        // keepalive lets this survive a beforeunload/pagehide save as the page tears down.
        method: draftId ? 'PATCH' : 'POST', credentials: 'include', keepalive: true,
        headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(bountyData),
        signal: ctrl.signal,
      })
      if (!res.ok) {
        const err = await res.json().catch(() => null)
        setSaveErrorMessage(err?.message || 'Save failed.')
        setSaveStatus('error')
        return
      }
      const result = await res.json()
      if (!draftId && result?.doc?.id) {
        draftIdRef.current = result.doc.id
        track('BOUNTY_DRAFT_SAVED', { bounty_id: result.doc.id, is_update: false })
        const params = new URLSearchParams(searchParams?.toString())
        params.set('Id', result.doc.id)
        router.replace(`/dashboard/bounty/create?${params.toString()}`)
      }
      lastSavedSnapshotRef.current = snapshot
      setSaveStatus('saved')
    } catch (err: any) {
      if (err?.name === 'AbortError') return // superseded by a newer autosave tick
      setSaveErrorMessage('Network error — check your connection.')
      setSaveStatus('error')
    } finally {
      if (isCreating) { markCreateDone?.(); creatingPromiseRef.current = null }
    }
  }

  // Keeps the mount-once listeners below calling the latest saveDraft without needing
  // formData in their dependency array.
  saveDraftRef.current = saveDraft

  // Marks dirty immediately on edit; the actual save still waits for blur/visibility/backstop.
  useEffect(() => {
    if (!hasHydratedRef.current) return
    if (!AUTOSAVE_ELIGIBLE_STATUSES.has(formData.status)) return
    if (!hasMeaningfulInput(formData)) return
    setSaveStatus(s => (s === 'saving' ? s : 'dirty'))
    setSaveErrorMessage(null)
  }, [formData])

  const handleFormBlur = () => { saveDraftRef.current() }

  useEffect(() => {
    const onVisibilityChange = () => { if (document.visibilityState === 'hidden') saveDraftRef.current() }
    const onPageHide = () => { saveDraftRef.current() }
    document.addEventListener('visibilitychange', onVisibilityChange)
    window.addEventListener('pagehide', onPageHide)
    window.addEventListener('beforeunload', onPageHide)
    const backstop = setInterval(() => { saveDraftRef.current() }, AUTOSAVE_BACKSTOP_MS)
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange)
      window.removeEventListener('pagehide', onPageHide)
      window.removeEventListener('beforeunload', onPageHide)
      clearInterval(backstop)
    }
  }, [])

  // Must stay after the last hook — an earlier return changes the hook count between renders.
  if (isHydrating) return <BountyFormSkeleton />
  // A full reload is the simplest reliable retry — re-runs the hydration effect from scratch.
  if (hydrationError) return <BountyFormLoadError onRetry={() => window.location.reload()} />

  const isFormIncomplete = !formData.termsAccepted || !formData.estimatedPrice || !formData.applicantsLimit || !formData.completionDate || !formData.applyExpireDate || !formData.title?.trim() || isRichTextEmpty(formData.content)
  const isDisabledField = Boolean(id) && ['approved','expired','completed','suspended'].includes(formData.status)
  // The reward is the one "locked" field that isn't fully locked: on a live bounty it can
  // still be raised, with the delta landing on milestones that haven't started. It only
  // hard-locks when the bounty is terminal or every milestone is already funded.
  // Derived from the PERSISTED plan, never the live form array — otherwise a half-typed
  // price that transiently changes the milestone count disables the field mid-keystroke.
  const isPriceRaiseOnly =
    Boolean(id) && formData.status === 'approved' && initialPhases.some(ph => !isPhaseLocked(ph))
  const isPriceLocked = isDisabledField && !isPriceRaiseOnly
  // Unlike title/content/files, the backend (beforeChange.ts) never froze this once live —
  // it always allowed raising or lowering it, down to however many applicants are already
  // approved. The UI used to lock it anyway; matching the backend's real capability lets a
  // creator open up more slots (or tighten unused ones) on a live bounty. Still locked once
  // the bounty is terminal/suspended, where changing it serves no purpose.
  const isApplicantsLimitLocked = Boolean(id) && ['completed', 'expired', 'suspended'].includes(formData.status)
  const isDraftLike = AUTOSAVE_ELIGIBLE_STATUSES.has(formData.status)
  const selectedCategory = tagOptions.find(t => t.value === formData.bountyType)

  // ── Action buttons (shared between bar and mobile inline) ──────────────────
  const ActionButtons = () => (
    <>
      <button
        onClick={() => setIsModalOpen(true)}
        className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors px-3 py-2 rounded-lg hover:bg-secondary/60 flex-shrink-0"
      >
        Cancel
      </button>
      {/* min-w-0 (not flex-shrink-0) so the status text below can actually shrink to
          whatever's left after Cancel + Publish — otherwise, on a narrow phone, an
          autosave-error message pushes Publish outside the visible/clickable area. */}
      <div className="flex items-center gap-2 min-w-0">
        {isDraftLike ? (
          <span className="text-xs text-muted-foreground px-2 flex items-center gap-1.5 whitespace-nowrap overflow-hidden text-ellipsis min-w-0">
            {saveStatus === 'dirty' && <span className="text-muted-foreground/70">Unsaved changes</span>}
            {saveStatus === 'saving' && <><Loader2 className="w-3 h-3 animate-spin flex-shrink-0" /> Saving…</>}
            {saveStatus === 'saved' && <><CheckCircle2 className="w-3 h-3 text-primary flex-shrink-0" /> Saved</>}
            {saveStatus === 'error' && (
              <span className="text-destructive truncate" title={saveErrorMessage ?? undefined}>
                {saveErrorMessage || 'Save failed — retrying'}
              </span>
            )}
          </span>
        ) : (
          <button
            onClick={() => {
              if (formData.status === 'approved') handleSubmitWrapper('submit')
              else { setClickedButton('submit'); setSubmitConfirmModal(true) }
            }}
            disabled={isFormIncomplete || clickedButton === 'publish'}
            className="h-9 px-3 sm:px-5 rounded-lg text-xs sm:text-sm font-semibold bg-secondary text-foreground border border-border hover:bg-secondary/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 whitespace-nowrap flex-shrink-0"
          >
            {isLoading && clickedButton === 'submit'
              ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /><span className="hidden sm:inline"> Saving…</span></>
              : 'Update'}
          </button>
        )}
        <button
          onClick={() => {
            if (formData.status === 'approved') handleSubmitWrapper('publish')
            else {
              // Computed up front so the confirm dialog opens already knowing whether
              // balance is short — no second modal chained after the first closes.
              setClickedButton('publish')
              setInsufficientBalance(computePublishShortfall())
              setSubmitConfirmModal(true)
            }
          }}
          disabled={isFormIncomplete || clickedButton === 'submit'}
          className="h-9 px-4 sm:px-6 rounded-lg text-xs sm:text-sm font-semibold bg-primary text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 whitespace-nowrap shadow-sm shadow-primary/20 flex-shrink-0"
        >
          {isLoading && clickedButton === 'publish'
            ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /><span className="hidden sm:inline"> Publishing…</span></>
            : 'Publish'}
        </button>
      </div>
    </>
  )

  return (
    <>
      {/*
        Layout strategy (desktop):
        ┌─ TopHeader (sticky, from page.tsx) ───────────────────────┐
        │  LEFT panel (h-[calc(100vh-160px)], overflow-y-auto)      │  RIGHT panel (same height)  │
        ├───────────────────────────────────────────────────────────┤
        │  Sticky bottom action bar                                  │
        └───────────────────────────────────────────────────────────┘
        The two panels fill the viewport minus the header (~96px) and
        action bar (~64px), so the outer scroll container never needs
        to scroll on desktop. Sidebar and header remain untouched.
      */}
      <div className="w-full overflow-x-hidden">

        {/* ── Split panels ───────────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 lg:divide-x lg:divide-border/40 lg:h-[calc(100vh-160px)]">

          {/* ═══ LEFT: form fields ═══ */}
          <div className="lg:overflow-y-auto lg:no-scrollbar px-4 md:px-8 py-6 pb-24 lg:pb-6 min-w-0">
            {/* onBlur bubbles from every field below — one handler covers the whole form. */}
            <div className="w-full min-w-0 space-y-5" onBlur={handleFormBlur}>

              <SectionHeader>Basics</SectionHeader>

              {/* Title */}
              <Field label="Bounty Title" required hint="Keep it short and descriptive. Only needed when you submit for approval — everything else saves as you go." error={errors.title}>
                <TooltipWrapper isDisabled={isDisabledField} status={formData.status}>
                  <Input
                    name="title" value={formData.title} onChange={handleInput}
                    placeholder="e.g. Build an AI-powered chatbot widget"
                    disabled={isDisabledField}
                    className="h-10 bg-background border-border focus:ring-2 focus:ring-primary/30 focus:border-primary/50"
                  />
                </TooltipWrapper>
              </Field>

              {/* Description */}
              <Field label="Bounty Description" required hint="Use headings and bullets so applicants can scan the requirements quickly." error={errors.content}>
                <TooltipWrapper isDisabled={isDisabledField} status={formData.status}>
                  <BountyRichEditor
                    ariaLabel="Bounty description"
                    value={formData.content}
                    onChange={(html) => {
                      setFormData(p => ({ ...p, content: html }))
                      if (!isRichTextEmpty(html)) setErrors(p => ({ ...p, content: '' }))
                    }}
                    placeholder="Describe what needs to be built, the tech stack, any constraints, and what a successful submission looks like…"
                    disabled={isDisabledField}
                  />
                </TooltipWrapper>
              </Field>

              {/* Category dropdown */}
              <Field label="Category (for budget reference)" hint="Select the category that best fits your bounty." error={errors.useCases || errors.bountyType}>
                <div ref={catDropdownRef} className="relative">
                  <button
                    type="button"
                    onClick={() => !isUseCasesLoading && setCatOpen(o => !o)}
                    className={`w-full h-10 flex items-center justify-between gap-2 rounded-md border px-3 text-sm transition-all ${
                      catOpen ? 'bg-background border-primary/50 ring-2 ring-muted-foreground' : 'bg-background border-border hover:border-primary/40'
                    } ${isUseCasesLoading ? 'opacity-60 cursor-wait' : 'cursor-pointer'}`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      {isUseCasesLoading ? (
                        <><Loader2 className="w-3.5 h-3.5 animate-spin text-muted-foreground flex-shrink-0" /><span className="text-muted-foreground">Loading…</span></>
                      ) : selectedCategory ? (
                        <>
                          <Tag className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                          <span className="text-foreground font-medium truncate">{selectedCategory.label}</span>
                          <span className="text-xs text-muted-foreground flex-shrink-0">· {selectedCategory.price} Joules</span>
                        </>
                      ) : (
                        <span className="text-muted-foreground">Select a category…</span>
                      )}
                    </span>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      {selectedCategory && (
                        <span
                          role="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            setFormData(p => ({ ...p, useCases: [], bountyType: '', estimatedPrice: id ? p.estimatedPrice : '' }))
                          }}
                          className="p-0.5 rounded text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </span>
                      )}
                      <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${catOpen ? 'rotate-180' : ''}`} />
                    </div>
                  </button>

                  {catOpen && tagOptions.length > 0 && (
                    <div className="absolute left-0 right-0 top-full mt-1.5 z-[60] rounded-xl border border-border bg-card shadow-lg shadow-black/20 overflow-hidden py-1 max-h-60 overflow-y-auto no-scrollbar">
                      {tagOptions.map((uc) => {
                        const active = formData.bountyType === uc.value
                        return (
                          <button
                            key={uc.id} type="button"
                            onClick={() => handleUseCaseSelect(uc)}
                            className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors ${
                              active ? 'bg-primary/10 text-primary' : 'text-foreground hover:bg-secondary/60'
                            }`}
                          >
                            <div className="min-w-0">
                              <p className={`text-sm font-medium truncate ${active ? 'text-primary' : 'text-foreground'}`}>{uc.label}</p>
                              {uc.description && <p className="text-xs text-muted-foreground truncate mt-0.5">{uc.description}</p>}
                            </div>
                            <div className="flex items-center gap-1 flex-shrink-0">
                              <span className={`text-xs font-bold ${active ? 'text-primary' : 'text-muted-foreground'}`}>{uc.price}</span>
                              <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} width={13} height={13} alt="J" className="-rotate-45" />
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>
              </Field>

              <SectionHeader>Reward &amp; Payout</SectionHeader>

              {/* Price + Applicants */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field
                  label="Total Bounty Amount (Joules)"
                  required
                  hint={
                    isPriceRaiseOnly
                      ? raiseCeiling !== null
                        ? `Can only be increased, up to a total of ${netToGross(raiseCeiling).toLocaleString()} Joules (reward: ${raiseCeiling.toLocaleString()}). The extra goes to the milestones that haven't started — nothing is charged now.`
                        : `Can only be increased. The extra joules go to the milestones that haven't started — nothing is charged now.`
                      : !isDisabledField && priceNum > 0
                        ? (() => {
                            const commissionNote = `15% platform commission: ${(priceNum - netReward).toLocaleString()} Joules`
                            const milestone1 = phaseAmounts[0] ?? 0
                            const { total: chargedNow } = computeChargeWithCommission(milestone1)
                            return phaseAmounts.length > 1
                              ? `Reward to applicant: ${netReward.toLocaleString()} Joules, split into ${phaseAmounts.length} milestones (${commissionNote}). Milestone 1 charges ${chargedNow.toLocaleString()} Joules when you publish.`
                              : `Reward to applicant: ${netReward.toLocaleString()} Joules (${commissionNote}). Charged in full when you publish.`
                          })()
                        : undefined
                  }
                  error={errors.estimatedPrice || (!errors.estimatedPrice ? lowBalanceWarning : '')}
                >
                  <TooltipWrapper isDisabled={isPriceLocked} status={formData.status}>
                    <div className="relative">
                      <Input
                        name="estimatedPrice" type="number"
                        min={isPriceRaiseOnly ? netToGross(initialPrice) : 0}
                        value={formData.estimatedPrice || ''} autoComplete="off"
                        onChange={(e) => handlePriceChange(e.target.value)}
                        disabled={isPriceLocked}
                        placeholder="e.g. 5000"
                        className="h-10 pl-8 bg-background border-border focus:ring-2 focus:ring-primary/30 focus:border-primary/50"
                      />
                      <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="J" width={14} height={14}
                        className="absolute left-2.5 top-1/2 -translate-y-1/2 -rotate-45 pointer-events-none" />
                    </div>
                  </TooltipWrapper>
                </Field>

                <Field
                  label="Applicants Limit" required
                  hint={approvedApplicantsCount > 0 ? `Max 100. Can't go below ${approvedApplicantsCount} already-approved.` : 'Max 100.'}
                  error={errors.applicantsLimit}
                >
                  <TooltipWrapper isDisabled={isApplicantsLimitLocked} status={formData.status}>
                    <Input
                      name="applicantsLimit" type="number" min={Math.max(1, approvedApplicantsCount)} max={100} autoComplete="off"
                      value={formData.applicantsLimit || ''} onChange={handleInput}
                      disabled={isApplicantsLimitLocked} placeholder="e.g. 5"
                      className="h-10 bg-background border-border focus:ring-2 focus:ring-primary/30 focus:border-primary/50"
                    />
                  </TooltipWrapper>
                </Field>
              </div>

              {/* A funded milestone's amount is frozen, so the price field can't change it — this adds joules to it directly. */}
              {Boolean(id) && formData.status === 'approved' && (
                <MilestoneTopUp
                  bountyId={String(id)}
                  phases={formData.phases}
                  withdrawableBalance={withdrawableBalance}
                  onFunded={(r: TopUpResult) => {
                    // The server already moved the money and changed the stored amounts — mirror that locally so the form
                    // (price, milestone card, "can only increase" baseline) matches without a reload.
                    setInitialPrice(r.totalReward)
                    setInitialPhases(prev => prev.map((ph, i) => (i === r.phaseNumber - 1 ? { ...ph, amount: r.milestoneAmount } : ph)))
                    setFormData(p => ({
                      ...p,
                      estimatedPrice: String(netToGross(r.totalReward)),
                      updatedEstimatedPrice: String((Number(p.updatedEstimatedPrice) || 0) + r.added),
                      phases: p.phases.map((ph, i) => (i === r.phaseNumber - 1 ? { ...ph, amount: r.milestoneAmount } : ph)),
                    }))
                    userContext?.refreshUser()
                  }}
                />
              )}

              {/* Single-phase bounty: no phase cards are shown below, so Revision Limit
                  (stored on phases[0]) needs its own home here instead. A bounty approved
                  before the phased-escrow feature existed has no phases[0] at all — for
                  that legacy case fall back to the bounty-level lock, since the server
                  now deliberately refuses to attach a phase plan to it (see
                  computeBountyPhases.ts) and any edit here would silently not persist. */}
              {formData.phases.length <= 1 && (() => {
                // Single-phase bounties escrow their only milestone the instant they're
                // approved (i === 0 always escrows first), so this is locked from approval
                // onward — same outcome as before, just keyed on the phase's own status
                // rather than the bounty's, for consistency with the multi-phase cards below.
                const singlePhaseLocked = formData.phases[0] ? isPhaseLocked(formData.phases[0]) : isDisabledField
                return (
                  <Field label="Revision Limit" required hint="Changes you'll accept before the submission is final (1-3).">
                    <TooltipWrapper isDisabled={singlePhaseLocked} status={singlePhaseLocked ? 'funded' : formData.status}>
                      <Input
                        type="number" min={1} max={3} autoComplete="off"
                        value={formData.phases[0]?.revisionLimit || 3}
                        onChange={(e) => {
                          const v = Math.min(3, Math.max(1, Number(e.target.value) || 1))
                          setFormData(p => {
                            const phases = [...p.phases]
                            phases[0] = {
                              ...(phases[0] || { description: '', dueDate: '', amount: grossToNet(Number(p.estimatedPrice) || 0) }),
                              revisionLimit: v,
                            }
                            return { ...p, phases }
                          })
                        }}
                        disabled={singlePhaseLocked}
                        className="h-10 bg-background border-border focus:ring-2 focus:ring-primary/30 focus:border-primary/50"
                      />
                    </TooltipWrapper>
                  </Field>
                )
              })()}

              {/* Phase breakdown — amounts are platform-computed; description, due date, and
                  revision limit are the creator's to set, one per computed phase. */}
              {formData.phases.length > 1 && (
                <div className="flex flex-col gap-4">
                  <div className="flex items-start gap-2.5 px-4 py-3 rounded-xl bg-primary/5 border border-primary/15 min-w-0 max-w-full">
                    <Info className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-foreground/80 leading-relaxed min-w-0 max-w-full" style={WRAP_ANYWHERE}>
                      Paid in <strong>{formData.phases.length} milestones</strong>, one at a time. Tap a milestone
                      below to add what&apos;s delivered and by when.
                      {canSetAmounts && amountBounds && (
                        <> You can size each one yourself — anywhere between{' '}
                          <strong>{amountBounds.min.toLocaleString()}</strong> and{' '}
                          <strong>{amountBounds.max.toLocaleString()} Joules</strong>.</>
                      )}
                    </p>
                  </div>

                  {/* Allocation tracker — creator-typed amounts must land on the total exactly. */}
                  {canSetAmounts && (
                    <div className={`flex items-center justify-between gap-3 flex-wrap px-4 py-2.5 rounded-xl border min-w-0 ${
                      unallocated === 0 ? 'border-status-success/30 bg-status-success/5' : 'border-status-warning/30 bg-status-warning/5'
                    }`}>
                      <div className="flex items-center gap-2 min-w-0">
                        {unallocated === 0
                          ? <CheckCircle2 className="w-3.5 h-3.5 text-status-success flex-shrink-0" />
                          : <AlertCircle className="w-3.5 h-3.5 text-status-warning flex-shrink-0" />}
                        <p className="text-xs text-foreground/80 min-w-0" style={WRAP_ANYWHERE}>
                          {unallocated === 0 ? (
                            <>All <strong>{netReward.toLocaleString()} Joules</strong> allocated across {formData.phases.length} milestones.</>
                          ) : unallocated > 0 ? (
                            <><strong>{unallocated.toLocaleString()} Joules</strong> still to allocate.</>
                          ) : (
                            <><strong>{Math.abs(unallocated).toLocaleString()} Joules</strong> over the total reward.</>
                          )}
                        </p>
                      </div>
                      {formData.phases.some(ph => !isPhaseLocked(ph)) && (
                        <button
                          type="button"
                          onClick={() => setFormData(p => {
                            // Split evenly among PENDING phases only — a locked phase already
                            // holds a fixed (possibly uneven) amount, so the plain global even
                            // split would no longer sum to the total once any phase is funded.
                            const total = grossToNet(Number(p.estimatedPrice) || 0)
                            const frozen = p.phases.reduce((s, ph) => s + (isPhaseLocked(ph) ? Number(ph.amount) || 0 : 0), 0)
                            const pendingIdx = p.phases.map((ph, i) => (isPhaseLocked(ph) ? -1 : i)).filter(i => i !== -1)
                            if (pendingIdx.length === 0) return p
                            const pot = Math.max(0, total - frozen)
                            const base = Math.floor(pot / pendingIdx.length)
                            const phases = p.phases.map(ph => ({ ...ph }))
                            pendingIdx.forEach((idx, k) => {
                              phases[idx].amount = k === pendingIdx.length - 1 ? pot - base * (pendingIdx.length - 1) : base
                            })
                            return { ...p, phases }
                          })}
                          className="text-xs font-medium text-primary hover:underline flex-shrink-0"
                        >
                          Split evenly
                        </button>
                      )}
                    </div>
                  )}

                  {phaseAmounts.map((amount, i) => {
                    const phaseMissingDescription = errors.phases && !formData.phases[i]?.description?.trim()
                    const phaseMissingDueDate = errors.phaseDueDates && !formData.phases[i]?.dueDate
                    const isComplete = Boolean(formData.phases[i]?.description?.trim() && formData.phases[i]?.dueDate)
                    // A phase with a validation error stays open regardless of collapse state.
                    const isOpen = expandedPhases.has(i) || phaseMissingDescription || phaseMissingDueDate
                    // A milestone holding joules is settled work — scope and amount are fixed.
                    // Pending ones stay editable even while an earlier milestone is running —
                    // deliberately NOT gated on isDisabledField, which is bounty-wide and would
                    // freeze milestone 2/3 the instant the bounty is approved, before either
                    // has ever held a joule.
                    const locked = isPhaseLocked(formData.phases[i])
                    const lockPhaseField = locked
                    const outOfBand = Boolean(
                      canSetAmounts && amountBounds && !locked &&
                      (amount < amountBounds.min || amount > amountBounds.max),
                    )

                    return (
                      <div key={i} className="rounded-xl border border-border bg-muted/20 overflow-hidden">
                        <button
                          type="button"
                          onClick={() => setExpandedPhases(prev => {
                            const next = new Set(prev)
                            if (next.has(i)) next.delete(i); else next.add(i)
                            return next
                          })}
                          className="w-full flex items-center justify-between gap-2 p-4 text-left"
                        >
                          <div className="flex items-center gap-2 min-w-0 flex-wrap">
                            {/* Solid fill, not primary/10 + text-primary — that combo reads as
                                low-contrast murky purple on this dark background (indigo text
                                barely separates from a near-black, 10%-tinted indigo bg). */}
                            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-primary text-primary-foreground flex-shrink-0">
                              Milestone {i + 1}
                            </span>
                            {locked && (
                              <span
                                className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wide flex-shrink-0 ${
                                  formData.phases[i]?.status === 'refunded'
                                    ? 'bg-muted text-muted-foreground'
                                    : 'bg-status-success text-status-success-fg'
                                }`}
                              >
                                {formData.phases[i]?.status === 'released'
                                  ? 'Paid'
                                  : formData.phases[i]?.status === 'refunded'
                                    ? 'Refunded'
                                    : 'Funded'}
                              </span>
                            )}
                            {isComplete ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                            ) : (
                              <span className="text-xs text-muted-foreground truncate">Add details</span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <span className={`inline-flex items-center gap-1 text-sm font-bold tabular-nums ${outOfBand ? 'text-destructive' : 'text-foreground'}`}>
                              <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} width={14} height={14} alt="J" className="-rotate-45" />
                              {amount.toLocaleString()}
                            </span>
                            <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                          </div>
                        </button>

                        {isOpen && (
                          <div className="flex flex-col gap-3 px-4 pb-4">
                            {canSetAmounts && amountBounds && (
                              <Field
                                label="Milestone Amount"
                                required
                                hint={
                                  locked
                                    ? formData.phases[i]?.status === 'released'
                                      ? 'Locked — these joules have already been paid out.'
                                      : formData.phases[i]?.status === 'refunded'
                                        ? 'Locked — these joules were refunded back to your balance, not paid out.'
                                        : 'Locked — these joules are already held in escrow.'
                                    : `Between ${amountBounds.min.toLocaleString()} and ${amountBounds.max.toLocaleString()} Joules.`
                                }
                                error={outOfBand ? `Must be between ${amountBounds.min.toLocaleString()} and ${amountBounds.max.toLocaleString()} Joules.` : ''}
                              >
                                <TooltipWrapper isDisabled={lockPhaseField} status={locked ? 'funded' : formData.status}>
                                  <div className="relative">
                                    <Input
                                      type="number" min={amountBounds.min} max={amountBounds.max} autoComplete="off"
                                      value={formData.phases[i]?.amount || ''}
                                      onChange={(e) => {
                                        const v = Math.max(0, Math.round(Number(e.target.value) || 0))
                                        setFormData(p => {
                                          const phases = [...p.phases]
                                          phases[i] = { ...phases[i], amount: v }
                                          return { ...p, phases }
                                        })
                                        setErrors(p => ({ ...p, phaseAmounts: '' }))
                                      }}
                                      disabled={lockPhaseField}
                                      className="h-10 pl-8 bg-background border-border focus:ring-2 focus:ring-primary/30 focus:border-primary/50"
                                    />
                                    <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="J" width={14} height={14}
                                      className="absolute left-2.5 top-1/2 -translate-y-1/2 -rotate-45 pointer-events-none" />
                                  </div>
                                </TooltipWrapper>
                              </Field>
                            )}

                            <Field
                              label="What needs to be delivered"
                              required
                              hint="Keep it short and specific — 1-2 sentences on what's delivered and reviewed at this milestone, not a full task list."
                              error={phaseMissingDescription ? 'This milestone needs a description' : ''}
                            >
                              <TooltipWrapper isDisabled={lockPhaseField} status={locked ? 'funded' : formData.status}>
                                <BountyRichEditor
                                  compact
                                  ariaLabel={`Milestone ${i + 1} deliverables`}
                                  value={formData.phases[i]?.description || ''}
                                  onChange={(html) => {
                                    setFormData(p => {
                                      const phases = [...p.phases]
                                      phases[i] = { ...phases[i], description: html }
                                      return { ...p, phases }
                                    })
                                    if (!isRichTextEmpty(html)) setErrors(p => ({ ...p, phases: '' }))
                                  }}
                                  placeholder="e.g. Build and deliver the core chat interface, with conversation history and mobile-responsive layout, ready for review."
                                  disabled={lockPhaseField}
                                />
                              </TooltipWrapper>
                            </Field>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <Field
                                label="Due Date"
                                required
                                hint="When this milestone's work is due."
                                error={phaseMissingDueDate ? 'This milestone needs a due date' : ''}
                              >
                                <TooltipWrapper isDisabled={lockPhaseField} status={locked ? 'funded' : formData.status}>
                                  <DateInput
                                    min={i === 0 ? (formData.applyExpireDate || today) : (formData.phases[i - 1]?.dueDate || today)}
                                    max={formData.completionDate || undefined}
                                    value={formData.phases[i]?.dueDate || ''}
                                    onChange={(e) => {
                                      const value = (e.target as HTMLInputElement).value
                                      setFormData(p => {
                                        const phases = [...p.phases]
                                        phases[i] = { ...phases[i], dueDate: value }
                                        return { ...p, phases }
                                      })
                                      if (value) setErrors(p => ({ ...p, phaseDueDates: '' }))
                                    }}
                                    disabled={lockPhaseField}
                                  />
                                </TooltipWrapper>
                              </Field>

                              <Field label="Revision Limit" required hint="Changes you'll accept for this milestone (1-3).">
                                <TooltipWrapper isDisabled={lockPhaseField} status={locked ? 'funded' : formData.status}>
                                  <Input
                                    type="number" min={1} max={3} autoComplete="off"
                                    value={formData.phases[i]?.revisionLimit || 3}
                                    onChange={(e) => {
                                      const v = Math.min(3, Math.max(1, Number(e.target.value) || 1))
                                      setFormData(p => {
                                        const phases = [...p.phases]
                                        phases[i] = { ...phases[i], revisionLimit: v }
                                        return { ...p, phases }
                                      })
                                    }}
                                    disabled={lockPhaseField}
                                    className="h-10 bg-background border-border focus:ring-2 focus:ring-primary/30 focus:border-primary/50"
                                  />
                                </TooltipWrapper>
                              </Field>
                            </div>
                          </div>
                        )}
                      </div>
                    )
                  })}

                  {errors.phaseDueDates && !formData.phases.some(p => !p.dueDate) && (
                    <p className="text-xs text-destructive flex items-center gap-1 break-words">
                      <AlertCircle className="w-3 h-3 flex-shrink-0" />{errors.phaseDueDates}
                    </p>
                  )}
                  {errors.phaseAmounts && (
                    <p className="text-xs text-destructive flex items-start gap-1 min-w-0" style={WRAP_ANYWHERE}>
                      <AlertCircle className="w-3 h-3 flex-shrink-0 mt-0.5" />{errors.phaseAmounts}
                    </p>
                  )}
                </div>
              )}

              <SectionHeader>Timeline</SectionHeader>

              {/* Dates */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field
                  label="Completion Deadline"
                  required
                  hintMode="tooltip"
                  hint={
                    `The bounty's final deadline. Passing it closes the bounty — joules only auto-refund if nobody's been approved yet; once you've approved someone, extend this date instead of letting it lapse.` +
                    (latestPhaseDueDate
                      ? ` Pick a date after your last milestone's due date (${formatDate(latestPhaseDueDate)}) so you have time to review and pay first.`
                      : '')
                  }
                  error={errors.completionDate}
                >
                  <DateInput
                    name="completionDate"
                    min={[today, latestPhaseDueDate, isDisabledField ? initialCompletionDate : ''].filter(Boolean).sort().pop() || today}
                    value={formData.completionDate || ''}
                    onChange={(e) => {
                      const v = (e.target as HTMLInputElement).value
                      if (isDisabledField) {
                        if (!initialCompletionDate || new Date(v) >= new Date(initialCompletionDate)) {
                          setFormData(p => ({ ...p, completionDate: v }))
                          setErrors(p => ({ ...p, completionDate: '' }))
                          // If new completion is before existing apply-by, flag apply-by.
                          // This was written as `p => ...`, an arrow function — always
                          // truthy, so the error was set on every single change.
                          if (formData.applyExpireDate && new Date(formData.applyExpireDate) > new Date(v)) {
                            setErrors(p => ({ ...p, applyExpireDate: 'Apply-by date cannot be after the completion deadline.' }))
                          } else {
                            setErrors(p => ({ ...p, applyExpireDate: '' }))
                          }
                        } else {
                          setErrors(p => ({ ...p, completionDate: 'Can only extend from original date.' }))
                        }
                      } else {
                        setFormData(p => {
                          // If new completion date is before the current apply-by date, clear apply-by
                          const applyExpire = p.applyExpireDate
                          if (applyExpire && new Date(applyExpire) > new Date(v)) {
                            setErrors(prev => ({ ...prev, completionDate: '', applyExpireDate: 'Apply-by date cannot be after the completion deadline.' }))
                          } else {
                            setErrors(prev => ({ ...prev, completionDate: '', applyExpireDate: '' }))
                          }
                          return { ...p, completionDate: v }
                        })
                      }
                    }}
                  />
                </Field>

                {Boolean(id) && formData.phases.some(ph => ph?.status === 'refunded') && (
                  <div className="col-span-full flex items-start gap-2 min-w-0 max-w-full rounded-xl border border-status-warning/40 bg-status-warning/10 px-3 py-2.5 text-xs text-foreground">
                    <AlertCircle className="w-4 h-4 text-status-warning flex-shrink-0 mt-0.5" />
                    {/* WRAP_ANYWHERE: this form sits under an inherited white-space:nowrap, so without the explicit reset this
                        notice rendered as one endless line and stretched the whole form wider than the screen. */}
                    <p className="leading-relaxed min-w-0 flex-1" style={WRAP_ANYWHERE}>
                      {formData.status === 'expired'
                        ? "Milestone 1's escrow was refunded when this bounty expired. Extending the dates re-opens it and charges milestone 1 plus the platform commission again, so keep enough withdrawable joules in your balance."
                        : formData.status === 'approved' && !formData.phases.some(ph => ph?.status === 'released')
                          ? "Milestone 1's escrow was returned to you, so this bounty is closed to applications. Saving it now re-opens it and locks milestone 1 plus the platform commission from your balance again (it needs enough withdrawable joules, and your completion date must not have passed). If you have already accepted an applicant on it, contact support instead."
                          : 'A milestone on this bounty was refunded, which closes it for good — changing the dates will not reopen applications. Contact support to close or restart it.'}
                    </p>
                  </div>
                )}

                <Field
                  label="Last Date to Apply"
                  required
                  hintMode="tooltip"
                  hint={
                    `Last day people can apply to this bounty.` +
                    (firstPhaseDueDate
                      ? ` Pick a date on or before Milestone 1's due date (${formatDate(firstPhaseDueDate)}) so applicants have time to start work.`
                      : '')
                  }
                  error={errors.applyExpireDate}
                >
                  <DateInput
                    name="applyExpireDate" min={today}
                    max={[formData.completionDate, firstPhaseDueDate].filter(Boolean).sort()[0] || undefined}
                    value={formData.applyExpireDate || ''}
                    onChange={(e) => {
                      const v = (e.target as HTMLInputElement).value
                      if (isDisabledField) {
                        if (!initialApplyExpireDate || new Date(v) >= new Date(initialApplyExpireDate)) {
                          setFormData(p => ({ ...p, applyExpireDate: v })); setErrors(p => ({ ...p, applyExpireDate: '' }))
                        } else {
                          setErrors(p => ({ ...p, applyExpireDate: 'Can only extend from original date.' }))
                        }
                      } else {
                        setFormData(p => ({ ...p, applyExpireDate: v })); setErrors(p => ({ ...p, applyExpireDate: '' }))
                      }
                    }}
                  />
                </Field>
              </div>

              <SectionHeader>Attachment &amp; Terms</SectionHeader>

              {/* File Upload */}
              <Field label="Attachment (optional)" hint="Upload a PDF or doc with additional specs.">
                <TooltipWrapper isDisabled={isDisabledField} status={formData.status}>
                  {!formData.product_files?.url ? (
                    <div
                      onDragOver={(e) => { e.preventDefault(); if (!isDisabledField) setIsDragging(true) }}
                      onDragLeave={() => setIsDragging(false)}
                      onDrop={(e) => {
                        e.preventDefault(); setIsDragging(false)
                        if (isDisabledField) return
                        handleUploadFile({ event: { target: { files: e.dataTransfer.files } } as any, updateFileState: () => {}, setLoading: setFileLoading, updateFormData: setFormData, updateErrors: setErrors, allowedFileTypes: ['application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document','text/plain','application/vnd.ms-powerpoint','application/vnd.openxmlformats-officedocument.presentationml.presentation','application/vnd.ms-excel','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'], maxFileSize: 50*1024*1024 })
                      }}
                      onClick={() => { if (!isDisabledField) fileInputRef.current?.click() }}
                      className={`relative flex flex-col items-center justify-center w-full h-36 border-2 border-dashed rounded-xl cursor-pointer transition-all duration-200 ${isDragging ? 'border-primary bg-primary/5' : 'border-border bg-background hover:border-muted-foreground  hover:bg-muted/40'} ${isDisabledField ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''}`}
                    >
                      {fileLoading ? (
                        <div className="flex flex-col items-center gap-2">
                          <Loader2 className="w-6 h-6 text-primary animate-spin" />
                          <span className="text-xs text-muted-foreground">Uploading…</span>
                        </div>
                      ) : (
                        <>
                          <div className="p-3 rounded-xl bg-muted border border-border mb-2">
                            <UploadCloud className="w-5 h-5 text-muted-foreground" />
                          </div>
                          <p className="text-sm font-medium text-foreground">
                            <span className="text-primary">Click to upload</span> or drag and drop
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">PDF, DOC, DOCX, TXT, PPT, PPTX, XLS, XLSX — max 50 MB</p>
                        </>
                      )}
                      <input ref={fileInputRef} type="file" accept=".pdf,.doc,.docx,.txt,.ppt,.pptx,.xls,.xlsx"
                        onChange={(e) => handleUploadFile({ event: e, updateFileState: () => {}, setLoading: setFileLoading, updateFormData: setFormData, updateErrors: setErrors, allowedFileTypes: ['application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document','text/plain','application/vnd.ms-powerpoint','application/vnd.openxmlformats-officedocument.presentationml.presentation','application/vnd.ms-excel','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'], maxFileSize: 50*1024*1024 })}
                        disabled={isDisabledField} className="hidden" />
                    </div>
                  ) : (
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/60 border border-border">
                      <span className="text-2xl flex-shrink-0">📄</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{formData.product_files?.filename || 'Attached file'}</p>
                        <p className="text-[10px] text-primary flex items-center gap-1 mt-0.5 font-semibold">
                          <CheckCircle2 className="w-3 h-3" /> Uploaded
                        </p>
                      </div>
                      <a href={formData.product_files?.url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary underline flex-shrink-0" onClick={(e) => e.stopPropagation()}>View</a>
                      {!isDisabledField && (
                        <button onClick={() => handleRemoveFile({ updateFileState: () => {}, updateFormData: setFormData })}
                          className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors">
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  )}
                </TooltipWrapper>
              </Field>

              {/* Terms */}
              <div className="flex items-start gap-3 rounded-xl border border-border bg-secondary/20 p-3.5 min-w-0">
                <input
                  type="checkbox" name="termsAccepted" id="terms"
                  checked={Boolean(formData.termsAccepted)}
                  onChange={(e) => setFormData(p => ({ ...p, termsAccepted: e.target.checked }))}
                  className="mt-0.5 h-4 w-4 cursor-pointer accent-primary"
                />
                <label htmlFor="terms" className="text-sm text-foreground cursor-pointer leading-relaxed">
                  I agree to the{' '}
                  <Link href="/bountytandc" target="_blank" className="text-primary hover:underline font-medium">
                    bounty terms and conditions
                  </Link>
                </label>
              </div>

            </div>
          </div>

          {/* ═══ RIGHT: live preview — desktop only. On mobile this is just extra scroll
              distance to see data already visible in the form above it. ═══ */}
          <div className="hidden lg:block lg:overflow-y-auto lg:no-scrollbar px-4 md:px-8 py-6 lg:pb-6 border-t border-border/30 lg:border-t-0 bg-secondary/5 min-w-0">
            <div className="w-full min-w-0">
              <BountyPreview formData={formData} />
            </div>
          </div>

        </div>

        {/* ── Desktop: sticky bottom action bar ─────────────────────────────── */}
        <div className="hidden lg:flex sticky bottom-0 z-10 items-center justify-between gap-3 border-t border-border bg-card/90 backdrop-blur-sm px-8 py-3">
          <ActionButtons />
        </div>

        {/* ── Mobile: fixed viewport bottom bar ─────────────────────────────── */}
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-[100] flex items-center justify-between gap-2 border-t border-border bg-card/95 backdrop-blur-md px-3 py-3 safe-area-pb min-w-0 overflow-hidden">
          <ActionButtons />
        </div>

      </div>

      <ConfirmationModal
        component="bountyForm" isOpen={isModalOpen}
        onConfirm={() => router.push('/dashboard/bounty')}
        onCancel={() => setIsModalOpen(false)}
        title={isDraftLike ? 'Leave for now?' : 'Discard changes?'}
        message={isDraftLike
          ? 'Your progress is saved automatically — resume this draft anytime from My Bounties.'
          : 'Any unsaved changes will be lost. Are you sure you want to cancel?'}
      />

      <CustomDialogWithDash
        isOpen={submitConfirmModal}
        onClose={() => { setSubmitConfirmModal(false); setClickedButton(''); setInsufficientBalance(null) }}
        onConfirm={() => handleSubmitWrapper(clickedButton)}
        // Deliberately doesn't close the dialog here — handleTopUpAndPublish does that
        // itself, right as Razorpay's checkout is actually about to open, not the instant
        // this is clicked. isProcessing disables Cancel/X in the meantime so the in-flight
        // order-creation request can't be abandoned mid-air.
        onTopUp={(shortfall) => { setClickedButton('publish'); handleTopUpAndPublish(shortfall) }}
        isProcessing={isTopUpProcessing}
        isPublish={clickedButton === 'publish'}
        joules={netReward}
        phaseAmounts={phaseAmounts}
        insufficientBalance={clickedButton === 'publish' ? insufficientBalance : null}
      />

      {/* Insufficient-balance modal — only reachable via the direct republish path (an
          already-approved bounty skips the confirm dialog above entirely), where there's
          no dialog already open to fold this state into. The normal draft-publish flow
          never reaches this — CustomDialogWithDash handles insufficient balance inline. */}
      {clickedButton !== 'publish' && insufficientBalance && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto animate-in fade-in duration-150">
          <div className="w-full max-w-md max-h-[90vh] overflow-y-auto overflow-x-hidden rounded-2xl border border-border bg-card shadow-2xl focus:outline-none flex flex-col animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex justify-between items-start gap-3 px-6 py-5 border-b border-border flex-shrink-0">
              <div className="min-w-0">
                <h2 className="text-lg font-semibold text-foreground">Add joules to publish</h2>
                <p className="text-sm text-muted-foreground mt-0.5">Your balance is short for Milestone 1.</p>
              </div>
              <button
                onClick={() => setInsufficientBalance(null)}
                className="flex-shrink-0 text-muted-foreground hover:text-foreground p-1.5 rounded-lg hover:bg-accent transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <div className="px-6 py-5">
              <div className="rounded-xl border border-border divide-y divide-border overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 text-sm">
                  <span className="text-muted-foreground">Required for Milestone 1</span>
                  <span className="tabular-nums text-foreground font-medium">
                    {insufficientBalance.required.toLocaleString()} J
                  </span>
                </div>
                <div className="flex items-center justify-between px-4 py-3 text-sm">
                  <span className="text-muted-foreground">Your withdrawable balance</span>
                  <span className="tabular-nums text-foreground font-medium">
                    {insufficientBalance.have.toLocaleString()} J
                  </span>
                </div>
                <div className="flex items-center justify-between px-4 py-3 text-sm bg-muted/40">
                  <span className="text-foreground font-semibold">Shortfall</span>
                  <span className="tabular-nums text-foreground font-semibold">
                    {insufficientBalance.shortfall.toLocaleString()} J
                  </span>
                </div>
              </div>

              <p className="text-xs text-muted-foreground leading-relaxed mt-3">
                Required includes the {Math.round(BOUNTY_COMMISSION_RATE * 100)}% platform commission.
                Discounted joules can&apos;t fund a bounty — only purchased/withdrawable joules count.
              </p>

              {/* Razorpay charges base + 18% GST + 2% gateway fee — same formula as
                  buy-coins-custom.ts, itemized here so the checkout total isn't a surprise. */}
              {(() => {
                const base = insufficientBalance.shortfall
                const gst = base * 0.18
                const fee = base * 0.02
                const total = base + gst + fee
                return (
                  <div className="rounded-xl border border-border divide-y divide-border overflow-hidden mt-4">
                    <div className="flex items-center justify-between px-4 py-3 text-sm">
                      <span className="text-muted-foreground">Amount</span>
                      <span className="tabular-nums text-foreground font-medium">
                        ₹{base.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                    <div className="flex items-center justify-between px-4 py-3 text-sm">
                      <span className="text-muted-foreground">GST (18%)</span>
                      <span className="tabular-nums text-foreground font-medium">
                        ₹{gst.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                    <div className="flex items-center justify-between px-4 py-3 text-sm">
                      <span className="text-muted-foreground">Payment-gateway fee</span>
                      <span className="tabular-nums text-foreground font-medium">
                        ₹{fee.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                    <div className="flex items-center justify-between px-4 py-3 text-sm bg-muted/40">
                      <span className="text-foreground font-semibold">You&apos;ll be charged</span>
                      <span className="tabular-nums text-foreground font-semibold">
                        ₹{total.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>
                )
              })()}
            </div>

            {/* Footer */}
            <div className="flex flex-col-reverse sm:flex-row gap-2.5 sm:gap-3 px-6 py-4 border-t border-border bg-muted/10 flex-shrink-0">
              <button
                onClick={() => setInsufficientBalance(null)}
                className="flex-1 h-10 border border-border text-muted-foreground rounded-xl hover:bg-accent transition-all text-sm font-medium"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const shortfall = insufficientBalance.shortfall
                  setInsufficientBalance(null)
                  handleTopUpAndPublish(shortfall)
                }}
                className="flex-1 h-10 px-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                Add {insufficientBalance.shortfall.toLocaleString()} & Publish
              </button>
            </div>
          </div>
        </div>
      )}

      {isLoading && clickedButton === 'publish' && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-2xl border border-border bg-card shadow-2xl p-6 flex flex-col items-center gap-4 text-center">
            {publishedViaTopUp && (
              <div className="w-full flex items-center gap-2.5 text-sm text-status-success">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                Payment confirmed — joules added to your balance
              </div>
            )}
            <div className="w-full flex items-center gap-2.5 text-sm font-medium text-foreground">
              <Loader2 className="w-4 h-4 animate-spin flex-shrink-0 text-primary" />
              Publishing your bounty…
            </div>
            <p className="text-xs text-muted-foreground">This only takes a few seconds — don&apos;t close this tab.</p>
          </div>
        </div>
      )}
    </>
  )
}
