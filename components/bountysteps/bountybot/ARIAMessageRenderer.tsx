'use client'

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'
import Image from 'next/image'
import { ARIAResponse, ActionButton, ProgressStep, BountyField, BountyDraftState, BudgetBreakdownItem, BudgetOption, ScopeItem, ClarificationWidget, AITaskBreakdownItem } from '@/app/types/aria'
import { Check, CheckCircle2, Loader2, AlertCircle, Rocket, Calendar, Edit3, Save, XCircle, Users, Timer, Coins, Paperclip, ExternalLink, Trash2, Bot, UserCheck, Zap, ChevronRight, CheckCircle, ChevronLeft, X, CornerDownLeft, Pencil } from 'lucide-react'
import { useARIAActions } from '@/hooks/useARIAActions'
import { smartUpload } from '@/lib/utils/presignedUpload'
import { renderMarkdown } from './ChatSidebar'
import { joulesAsUSD } from '@/lib/utils/joulesAsUSD'
import { useWithdrawableBalance, useBalanceLoaded } from '@/lib/userStore'
import { grossToNet, computePhaseAmounts, computeChargeWithCommission } from '@/lib/utils/bountyPhaseAmounts'

// ─── Category Normalizer — COMMENTED OUT ──────────────────────────────────────
// The bounty draft category badge is not displayed in the UI. Keeping the export
// as a no-op stub so ChatSidebar's import does not break.
// To restore: uncomment the CATEGORY_NORMALIZATION_MAP and the full function body.
//
// const CATEGORY_NORMALIZATION_MAP: Array<{ pattern: RegExp; clean: string }> = [
//   { pattern: /web\s*app|website|landing\s*page|e.?commerce|shopify|wordpress|woocommerce|front.?end|next\.?js|react|vue|angular/i, clean: 'Web Development' },
//   { pattern: /mobile\s*app|android|ios|flutter|react\s*native|swift|kotlin/i, clean: 'Mobile Development' },
//   { pattern: /logo|brand|graphic|design|figma|ui\s*\/?\s*ux|illustrat|banner|poster|mockup|wireframe|icon|typography|canva/i, clean: 'Design & Creative' },
//   { pattern: /ai\b|machine\s*learn|deep\s*learn|nlp|chatbot|gpt|llm|data\s*scien|neural|tensorflow|pytorch|prediction|classif/i, clean: 'AI & Machine Learning' },
//   { pattern: /smart\s*contract|solidity|blockchain|nft|web3|defi|ethereum|crypto|token|dao|wallet/i, clean: 'Blockchain & Web3' },
//   { pattern: /data\s*entry|scraping|automat|excel|spreadsheet|etl|pipeline|rpa|google\s*sheet/i, clean: 'Data & Automation' },
//   { pattern: /seo|content\s*writ|copywrite|blog|article|social\s*media|marketing|email\s*camp|newsletter|ad\s*copy/i, clean: 'Marketing & Content' },
//   { pattern: /api|microservice|devops|docker|kubernetes|ci.cd|aws|azure|gcp|cloud|infra|deploy|server|database|postgres|mysql|mongodb|redis|back.?end/i, clean: 'Backend & DevOps' },
//   { pattern: /qa\b|quality\s*assur|unit\s*test|e2e|cypress|selenium|jest|bug\s*fix|debugg|test/i, clean: 'QA & Testing' },
//   { pattern: /video|animat|motion\s*graphic|after\s*effects|premiere|youtube|reel|edit|vfx/i, clean: 'Video & Animation' },
//   { pattern: /research|survey|analys|report|study|document|technical\s*writ|proposal/i, clean: 'Research & Writing' },
//   { pattern: /full.?stack/i, clean: 'Full-Stack Development' },
// ]
/** Stub — category display is disabled. Kept for import compatibility. */
export function normalizeCategory(_raw: string | null | undefined): string {
  return ''
}

function compactText(value: string, maxLength = 120): string {
  const normalized = value.replace(/\s+/g, ' ').trim()
  if (normalized.length <= maxLength) return normalized
  return `${normalized.slice(0, maxLength).trim().replace(/[,:;.-]+$/, '')}...`
}

/* --- Infer a brief role description from a task name when full breakdown is unavailable --- */
// Last-resort fallback — only shown when LLM aiCollaboration data is unavailable.
// The LLM generates real per-task descriptions via generateAICollaborationInsights.
function inferTaskRole(_task: string, isAI: boolean): string {
  return isAI
    ? 'AI tools accelerate implementation; human reviews and approves output'
    : 'Requires human judgment, creative direction, or final sign-off'
}

/* --- Tool category badge labels --- */
const TOOL_CATEGORY_LABEL: Record<string, string> = {
  code_gen: 'Code Gen',
  design_gen: 'Design Gen',
  test_gen: 'Test Gen',
  content_gen: 'Content Gen',
  devops: 'DevOps',
  manual: 'Manual',
}

/* --- Per-task collaboration card --- */
const AITaskCard = ({ item }: { item: AITaskBreakdownItem }) => {
  const accel = Math.round(item.aiAcceleration)
  const isHighAI = accel >= 65
  return (
    <div className="rounded-md border border-white/[0.06] bg-white/[0.02] p-3 space-y-2">
      {/* Task name + category badge + acceleration */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold text-foreground/90 leading-tight flex-1 min-w-0 truncate">
          {item.task}
        </span>
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="rounded-full border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 text-[10px] text-muted-foreground">
            {TOOL_CATEGORY_LABEL[item.toolCategory] ?? item.toolCategory}
          </span>
          <span className={`tabular-nums text-[11px] font-semibold ${isHighAI ? 'text-indigo-300' : 'text-amber-300'}`}>
            {accel}%
          </span>
        </div>
      </div>
      {/* Acceleration bar */}
      <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
        <div
          className={`h-full rounded-full transition-all ${isHighAI ? 'bg-gradient-to-r from-indigo-600 to-indigo-400' : 'bg-gradient-to-r from-amber-600 to-amber-400'}`}
          style={{ width: `${accel}%` }}
        />
      </div>
      {/* AI role */}
      <div className="flex items-start gap-1.5">
        <Zap size={10} className="mt-[2px] shrink-0 text-indigo-400" />
        <p className="text-[11px] leading-[1.5] text-muted-foreground">{item.aiRole}</p>
      </div>
      {/* Human role */}
      <div className="flex items-start gap-1.5">
        <UserCheck size={10} className="mt-[2px] shrink-0 text-emerald-400" />
        <p className="text-[11px] leading-[1.5] text-muted-foreground">{item.humanRole}</p>
      </div>
      {/* Oversight reason */}
      <p className="text-[10px] leading-[1.45] text-muted-foreground/50 italic border-t border-white/[0.04] pt-1.5">
        {item.oversightReason}
      </p>
    </div>
  )
}

/* --- AI Collaboration Section (rich or fallback) --- */
const AICollaborationSection = ({ split }: {
  split: BudgetOption['aiHumanSplit']
}) => {
  const [expanded, setExpanded] = useState(false)
  const hasRichData = split.taskBreakdown && split.taskBreakdown.length > 0
  const leverageBadgeColor =
    split.leverageLevel === 'very_high' ? 'text-indigo-300 border-indigo-500/20 bg-indigo-500/[0.06]' :
    split.leverageLevel === 'high'      ? 'text-indigo-300 border-indigo-500/15 bg-indigo-500/[0.04]' :
    split.leverageLevel === 'medium'    ? 'text-amber-300 border-amber-500/20 bg-amber-500/[0.05]' :
                                          'text-muted-foreground border-white/[0.08] bg-white/[0.03]'
  const leverageLabel =
    split.leverageLevel === 'very_high' ? 'Very High AI Leverage' :
    split.leverageLevel === 'high'      ? 'High AI Leverage' :
    split.leverageLevel === 'medium'    ? 'Medium AI Leverage' :
    split.leverageLevel === 'low'       ? 'Low AI Leverage' : undefined

  return (
    <div className="rounded-lg border border-white/[0.06] bg-foreground/[0.03] p-4">
      {/* Header */}
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Bot size={14} className="shrink-0 text-indigo-400" />
          <h5 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Human + AI Collaboration
          </h5>
        </div>
        {leverageLabel && (
          <span className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${leverageBadgeColor}`}>
            {leverageLabel}
          </span>
        )}
      </div>

      {/* Leverage summary */}
      {split.leverageSummary && (
        <p className="mb-3 text-[11px] leading-5 text-muted-foreground/80">
          {split.leverageSummary}
        </p>
      )}
      {!split.leverageSummary && split.aiContext && (
        <p className="mb-3 text-[11px] leading-5 text-muted-foreground/80">
          {split.aiContext}
        </p>
      )}

      {/* Progress bars */}
      <div className="mb-4 flex flex-col gap-2.5 sm:flex-row sm:gap-4">
        <div className="flex-1">
          <div className="mb-1 flex items-center justify-between text-[11px]">
            <span className="font-medium text-indigo-300">AI-Accelerated</span>
            <span className="tabular-nums text-indigo-300">{split.aiPercentage}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-foreground/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-indigo-400 transition-all"
              style={{ width: `${split.aiPercentage}%` }}
            />
          </div>
        </div>
        <div className="flex-1">
          <div className="mb-1 flex items-center justify-between text-[11px]">
            <span className="font-medium text-emerald-300">Human-Directed</span>
            <span className="tabular-nums text-emerald-300">{split.humanPercentage}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-foreground/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-emerald-400 transition-all"
              style={{ width: `${split.humanPercentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* Rich per-task breakdown */}
      {hasRichData ? (
        <div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {(expanded ? split.taskBreakdown! : split.taskBreakdown!.slice(0, 4)).map((item, i) => (
              <AITaskCard key={i} item={item} />
            ))}
          </div>
          {split.taskBreakdown!.length > 4 && (
            <button
              onClick={() => setExpanded((v) => !v)}
              className="mt-2 flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
            >
              <ChevronRight size={11} className={`transition-transform ${expanded ? 'rotate-90' : ''}`} />
              {expanded ? 'Show less' : `Show ${split.taskBreakdown!.length - 4} more tasks`}
            </button>
          )}
        </div>
      ) : (
        /* Fallback: enriched two-column list with inferred role descriptions */
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-md border border-indigo-500/10 bg-indigo-500/[0.04] p-3">
            <div className="mb-2.5 flex items-center gap-1.5">
              <Zap size={11} className="shrink-0 text-indigo-400" />
              <span className="text-[11px] font-semibold uppercase tracking-wide text-indigo-400">What AI handles</span>
            </div>
            <ul className="space-y-2.5">
              {split.aiTasks.slice(0, 4).map((task: string, i: number) => (
                <li key={i} className="flex items-start gap-1.5">
                  <span className="mt-[3px] shrink-0 text-indigo-500">▸</span>
                  <div>
                    <p className="text-[11px] font-medium leading-snug text-foreground/80">{task}</p>
                    <p className="mt-0.5 text-[10px] leading-[1.4] text-muted-foreground/60 italic">
                      {inferTaskRole(task, true)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-md border border-emerald-500/10 bg-emerald-500/[0.04] p-3">
            <div className="mb-2.5 flex items-center gap-1.5">
              <UserCheck size={11} className="shrink-0 text-emerald-400" />
              <span className="text-[11px] font-semibold uppercase tracking-wide text-emerald-400">Where humans lead</span>
            </div>
            <ul className="space-y-2.5">
              {split.humanTasks.slice(0, 4).map((task: string, i: number) => (
                <li key={i} className="flex items-start gap-1.5">
                  <span className="mt-[3px] shrink-0 text-emerald-500">▸</span>
                  <div>
                    <p className="text-[11px] font-medium leading-snug text-foreground/80">{task}</p>
                    <p className="mt-0.5 text-[10px] leading-[1.4] text-muted-foreground/60 italic">
                      {inferTaskRole(task, false)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  )
}

/* --- Budget Option Card Component --- */
const BudgetOptionCard = ({
  option,
  isTargetFit = false,
  targetMismatchReason,
  onSelect,
}: {
  option: BudgetOption
  isTargetFit?: boolean
  targetMismatchReason?: string
  onSelect?: () => void
}) => {
  const isRecommended = option.isRecommended
  const visibleIncludes = option.includes.slice(0, 2)
  const headlineReason = compactText(option.rationale?.[0] || option.description, 60)
  const collaborationLabel =
    option.aiHumanSplit.humanPercentage >= 45
      ? 'AI + human collaboration'
      : 'AI-assisted with human review'
  
  return (
    <div className={`relative flex h-full flex-col rounded-[22px] border p-4 transition-all sm:p-5 ${
      isRecommended 
        ? 'bg-[linear-gradient(180deg,rgba(99,102,241,0.12),rgba(17,24,39,0.94))] border-indigo-500/45 shadow-[0_20px_60px_rgba(79,70,229,0.12)]'
        : 'bg-[linear-gradient(180deg,rgba(255,255,255,0.025),rgba(17,24,39,0.94))] border-border hover:border-indigo-500/30'
    }`}>
      {isRecommended && (
        <div className="absolute -top-2.5 left-4 bg-indigo-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-[0.14em]">
          Recommended
        </div>
      )}
      
      <div className="mb-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start">
        <div className="min-w-0">
          <h4 className={`font-semibold text-lg leading-tight ${isRecommended ? 'text-indigo-200' : 'text-foreground'}`}>
            {option.name}
          </h4>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">{compactText(option.description, 74)}</p>
        </div>
        <div className="shrink-0 rounded-2xl border border-white/6 bg-black/15 px-3 py-2 text-left sm:text-right">
          <div className="flex items-center gap-1.5 text-2xl font-bold text-foreground sm:justify-end">
            <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="" width={18} height={18} className="rounded-full" />
            {option.price.toLocaleString()}
          </div>
          <div className="flex items-center gap-1.5 sm:justify-end">
            <span className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">Joules</span>
            {joulesAsUSD(option.price) && (
              <span className="text-[11px] text-muted-foreground">· {joulesAsUSD(option.price)}</span>
            )}
          </div>
        </div>
      </div>
      
      <div className="mb-3 flex flex-wrap items-center gap-2 text-[11px]">
        <div className="flex items-center gap-1.5 rounded-full border border-white/6 bg-white/[0.04] px-2.5 py-1 text-muted-foreground">
          <Coins size={11} className="text-indigo-300" />
          {option.includes.length} scope items
        </div>
        <div className="flex items-center gap-1.5 rounded-full border border-white/6 bg-white/[0.04] px-2.5 py-1 text-muted-foreground">
          <Timer size={11} className="text-indigo-300" />
          {option.timeline}
        </div>
        <div className="flex items-center gap-1.5 rounded-full border border-white/6 bg-white/[0.04] px-2.5 py-1 text-muted-foreground">
          <Bot size={11} className="text-indigo-300" />
          {collaborationLabel}
        </div>
        {isTargetFit && (
          <div className="flex items-center gap-1.5 rounded-full border border-amber-500/20 bg-amber-500/10 px-2.5 py-1 text-amber-200">
            <Coins size={11} />
            Built around your target
          </div>
        )}
      </div>

      <div className="mb-3 rounded-2xl border border-white/6 bg-black/10 p-3">
        <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Why it fits</div>
        <p className="mt-1.5 text-sm leading-6 text-gray-200">{headlineReason}</p>
      </div>

      <div className="mb-3 space-y-2">
        {visibleIncludes.map((feature: string, i: number) => (
          <div key={i} className="flex items-start gap-2 text-sm leading-5 text-muted-foreground">
            <CheckCircle2 size={14} className="mt-1 shrink-0 text-indigo-300" />
            <span>{compactText(feature, 60)}</span>
          </div>
        ))}
        {option.includes.length > visibleIncludes.length && (
          <div className="ml-6 text-[11px] text-muted-foreground">
            +{option.includes.length - visibleIncludes.length} more included
          </div>
        )}
      </div>

      {targetMismatchReason && isTargetFit && (
        <div className="mb-3 rounded-2xl border border-amber-500/20 bg-amber-500/[0.08] p-3 text-[12px] leading-5 text-amber-100">
          <div className="mb-1 font-medium uppercase tracking-[0.12em] text-amber-300">Budget note</div>
          <p>{targetMismatchReason}</p>
        </div>
      )}
      
      <div className="mt-auto flex flex-col gap-2   text-[11px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        {/* <div className="flex items-center gap-1.5">
          <Users size={11} className="text-indigo-300" />
          {option.expectedApplicants.min}-{option.expectedApplicants.max} applicants
        </div> */}
      </div>
      {onSelect && (
        <button
          onClick={onSelect}
          className={`mt-3 inline-flex w-full items-center justify-center gap-2 rounded-2xl px-3 py-3 text-sm font-semibold transition-colors ${
            isRecommended
              ? 'bg-indigo-500 text-white hover:bg-indigo-400'
              : 'border border-white/8 bg-white/[0.04] text-foreground hover:border-indigo-500/40 hover:bg-indigo-500/10'
          }`}
        >
          <CheckCircle2 size={14} />
          Choose {option.name}
        </button>
      )}
    </div>
  )
}

/* --- Progress Narrative Component --- */
export const ProgressNarrative = ({ steps }: { steps: ProgressStep[] }) => {
  if (!steps || steps.length === 0) return null

  // Only render steps that are in-flight or errored — completed ones fade away
  const visibleSteps = steps.filter(s => s.status === 'ACTIVE' || s.status === 'ERROR')
  if (visibleSteps.length === 0) return null

  return (
    <div className="mb-2 rounded-2xl border border-indigo-500/15 bg-[#11151d]/90 px-3.5 py-3 shadow-[0_12px_40px_rgba(0,0,0,0.25)]">
      <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-indigo-300/90">Thinking</div>
      <div className="flex flex-col gap-2">
      {visibleSteps.map((step) => (
        <div key={step.id} className="flex items-center gap-2 rounded-xl border border-white/5 bg-white/[0.03] px-3 py-2 text-sm text-muted-foreground">
          {step.status === 'ACTIVE' && (
            <div className="flex gap-1.5 px-1 py-1">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="w-1.5 h-1.5 rounded-full bg-indigo-400 dot-wave"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </div>
          )}
          {step.status === 'ERROR' && (
            <>
              <XCircle size={13} className="text-red-400 shrink-0" />
              <span className="text-red-400">{step.label}</span>
            </>
          )}
        </div>
      ))}
      </div>
    </div>
  )
}


/* --- Action Group Component --- */
export const ActionGroupUI = ({
  primary,
  secondary,
  isReadOnlySession = false,
  isPublishing = false,
  isSaving = false,
  onPublish,
  sendMessage,
}: {
  primary?: ActionButton[]
  secondary?: ActionButton[]
  isReadOnlySession?: boolean
  isPublishing?: boolean
  isSaving?: boolean
  onPublish?: () => void
  sendMessage?: (message: string) => void
}) => {
  const { handleAction } = useARIAActions(sendMessage)
  
  // Filter valid buttons - must have label AND action
  const validPrimary = useMemo(
    () => (primary || []).filter((btn) => {
      const isValid = btn && typeof btn === 'object' && btn.label && btn.action && btn.action.type
      if (!isValid) {
        console.warn('[ActionGroupUI] Filtering out invalid primary button:', btn)
      }
      return isValid
    }),
    [primary]
  )
  
  const validSecondary = useMemo(
    () => (secondary || []).filter((btn) => {
      const isValid = btn && typeof btn === 'object' && btn.label && btn.action && btn.action.type
      if (!isValid) {
        console.warn('[ActionGroupUI] Filtering out invalid secondary button:', btn)
      }
      return isValid
    }),
    [secondary],
  )

  const getIcon = (iconName?: string) => {
    switch(iconName) {
      case 'Rocket': return <Rocket size={16} />
      case 'Save': return <Save size={16} />
      case 'DollarSign': return <Coins size={14} />
      case 'Coins': return <Coins size={14} />
      case 'Calendar': return <Calendar size={14} />
      case 'Edit3': return <Edit3 size={14} />
      case 'Users': return <Users size={14} />
      case 'Timer': return <Timer size={14} />
      case 'CheckCircle': return <CheckCircle size={14} />
      case 'ChevronRight': return <ChevronRight size={14} />
      case 'Zap': return <Zap size={14} />
      case 'Link': return <ExternalLink size={14} />
      default: return null
    }
  }

  if (!validPrimary.length && !validSecondary.length) {
    return null
  }

  return (
    <div className="flex flex-col gap-3 mt-4">
      {/* Primary Actions (Big Buttons) */}
      {validPrimary.length > 0 && (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {validPrimary.map((btn, idx) => (
            <button
              key={btn.id || `primary-${idx}`}
              onClick={() => {
                if (btn.action.type === 'PUBLISH' && onPublish) {
                  onPublish()
                } else {
                  handleAction(btn.action)
                }
              }}
              disabled={
                isReadOnlySession ||
                isPublishing ||
                isSaving ||
                btn.disabled
              }
              className="w-full bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white py-2.5 px-4 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-colors shadow-sm disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
            >
              {(btn.action.type === 'PUBLISH' && isPublishing) || (btn.action.type === 'SAVE_DRAFT' && isSaving) ? (
                <Loader2 size={14} className="spin-animation" />
              ) : (
                getIcon(btn.icon)
              )}
              {(btn.action.type === 'PUBLISH' && isPublishing)
                ? 'Publishing...'
                : (btn.action.type === 'SAVE_DRAFT' && isSaving)
                ? 'Saving...'
                : btn.label}
            </button>
          ))}
        </div>
      )}
      
      {/* Secondary Actions (Pill Actions) */}
      {validSecondary.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {validSecondary.map((btn, idx) => (
            <button
              key={btn.id || `secondary-${idx}`}
              onClick={() => {
                handleAction(btn.action)
              }}
              disabled={isReadOnlySession || isPublishing || isSaving || btn.disabled}
              className="bg-muted hover:bg-muted/80 active:bg-muted/60 text-muted-foreground border border-border py-1.5 px-3 rounded-full text-xs font-medium flex items-center gap-1.5 transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
            >
              {getIcon(btn.icon)}
              {btn.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// ─── Bounty Card Attachment File Restrictions ────────────────────────────────
const CARD_ALLOWED_EXTENSIONS = ['.pdf', '.doc', '.docx', '.txt', '.ppt', '.pptx', '.xls', '.xlsx']
const CARD_ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
])
const CARD_EXT_MIME_MAP: Record<string, string> = {
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  txt: 'text/plain',
  ppt: 'application/vnd.ms-powerpoint',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
}

// ─── ClarificationCard ───────────────────────────────────────────────────────
// Multi-step, multi-select question bundle shown during the agent discovery phase.
// Shows 2-3 questions sequentially inside ONE card — no agent roundtrip between them.
// Only fires onAllAnswered once every question in the bundle is answered.

interface BundleAnswer {
  questionId: string
  question: string
  labels: string[]   // display labels for the Q/A user bubble
  values: string[]   // raw values sent to agent
}

interface ClarificationCardProps {
  questions: ClarificationWidget[]
  onAllAnswered: (answers: BundleAnswer[]) => void
}

export const ClarificationCard = ({
  questions,
  onAllAnswered,
}: ClarificationCardProps) => {
  const [step, setStep] = useState(0)
  const [completedAnswers, setCompletedAnswers] = useState<BundleAnswer[]>([])
  // Multi-select state for the current step
  const [selectedValues, setSelectedValues] = useState<string[]>([])
  const [selectedLabels, setSelectedLabels] = useState<string[]>([])
  // Free text state for the current step
  const [showFreeText, setShowFreeText] = useState(false)
  const [freeText, setFreeText] = useState('')
  const freeTextRef = useRef<HTMLInputElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  // Keyboard nav
  const [keyIdx, setKeyIdx] = useState(-1)

  const currentQ = questions[step]
  if (!currentQ) return null

  const isMulti = (currentQ.maxSelections ?? 1) > 1
  const minSel = isMulti ? (currentQ.minSelections ?? 1) : 1
  const hasCustom = currentQ.allowFreeText !== false
  const opts = currentQ.options ?? []
  const totalSteps = questions.length

  // Reset per-step state when step advances
  useEffect(() => {
    setSelectedValues([])
    setSelectedLabels([])
    setShowFreeText(false)
    setFreeText('')
    setKeyIdx(-1)
  }, [step])

  // Auto-focus free text
  useEffect(() => {
    if (showFreeText) setTimeout(() => freeTextRef.current?.focus(), 60)
  }, [showFreeText])

  const advance = (values: string[], labels: string[]) => {
    const newAnswer: BundleAnswer = {
      questionId: currentQ.questionId,
      question: currentQ.question,
      values,
      labels,
    }
    const allAnswers = [...completedAnswers, newAnswer]
    if (step + 1 >= totalSteps) {
      onAllAnswered(allAnswers)
    } else {
      setCompletedAnswers(allAnswers)
      setStep(s => s + 1)
    }
  }

  // Skip only the current question — records it as skipped and moves to the next.
  // Skipping Q2 of 3 still shows Q3; only Q2 is filtered out of the summary bubble.
  const skipCurrent = () => advance(['__skipped__'], ['—'])

  // Keyboard navigation (single-select steps only)
  useEffect(() => {
    if (showFreeText || isMulti) return
    const handleKey = (e: KeyboardEvent) => {
      const focused = document.activeElement
      const inCard = cardRef.current?.contains(focused) || focused === document.body
      if (!inCard) return
      if (e.key === 'ArrowDown') { e.preventDefault(); setKeyIdx(i => Math.min(i + 1, opts.length - 1)) }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setKeyIdx(i => Math.max(i - 1, 0)) }
      else if (e.key === 'Enter' && keyIdx >= 0) {
        e.preventDefault()
        const opt = opts[keyIdx]
        if (opt) advance([opt.value], [opt.label])
      } else if (e.key === 'Escape') {
        skipCurrent()
      }
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [showFreeText, isMulti, keyIdx, opts])

  const toggleMulti = (value: string, label: string) => {
    setSelectedValues(prev =>
      prev.includes(value) ? prev.filter(v => v !== value) : [...prev, value]
    )
    setSelectedLabels(prev =>
      prev.includes(label) ? prev.filter(l => l !== label) : [...prev, label]
    )
  }

  const submitFreeText = () => {
    const val = freeText.trim()
    if (!val && selectedValues.length === 0) return
    if (isMulti && selectedValues.length > 0 && val) {
      // Combine checked options + free-text entry
      advance([...selectedValues, val], [...selectedLabels, val])
    } else if (val) {
      advance([val], [val])
    } else {
      advance(selectedValues, selectedLabels)
    }
  }

  const submitMulti = () => {
    if (selectedValues.length < minSel) return
    advance(selectedValues, selectedLabels)
  }

  return (
    <div
      ref={cardRef}
      className="w-full overflow-hidden rounded-2xl border border-border bg-card shadow-[0_8px_32px_rgba(0,0,0,0.16)]"
    >
      {/* ── Step progress bar ───────────────────────────────────────────────── */}
      {totalSteps > 1 && (
        <div className="flex gap-1 px-4 pt-3.5">
          {questions.map((_, i) => (
            <div
              key={i}
              className={`h-[3px] flex-1 rounded-full transition-all duration-300 ${
                i < step
                  ? 'bg-indigo-500/60'
                  : i === step
                    ? 'bg-indigo-500'
                    : 'bg-foreground/[0.1]'
              }`}
            />
          ))}
        </div>
      )}

      {/* ── Answered steps — compact chips above current question ───────────── */}
      {completedAnswers.length > 0 && (
        <div className="flex flex-wrap gap-2 px-4 pt-3">
          {completedAnswers.map((a) => (
            <div
              key={a.questionId}
              className="flex items-center gap-1.5 rounded-full border border-border bg-foreground/[0.04] px-2.5 py-1 text-[11px] text-muted-foreground"
            >
              <CheckCircle size={11} className="shrink-0 text-indigo-400/80" />
              <span className="font-medium text-foreground/70 mr-0.5">{a.question.replace(/\?$/, '')}:</span>
              <span className="truncate max-w-[160px]">{a.labels.join(', ')}</span>
            </div>
          ))}
        </div>
      )}

      {/* ── Current question header ─────────────────────────────────────────── */}
      <div className={`flex items-start justify-between gap-3 px-4 pb-3 ${completedAnswers.length > 0 || totalSteps > 1 ? 'pt-3 border-t border-border/50 mt-3' : 'pt-4'}`}>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-0.5">
            {totalSteps > 1 && (
              <span className="shrink-0 rounded-full border border-border bg-foreground/[0.06] px-2 py-0.5 text-[10px] font-bold tabular-nums text-muted-foreground">
                {step + 1} / {totalSteps}
              </span>
            )}
            {isMulti && (
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2 py-0.5 text-[10px] font-semibold text-indigo-400">
                  Select all that apply
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const allVals = opts.map(o => o.value)
                    const allLabels = opts.map(o => o.label)
                    const isAllSelected = opts.every(o => selectedValues.includes(o.value))
                    if (isAllSelected) {
                      setSelectedValues(prev => prev.filter(v => !allVals.includes(v)))
                      setSelectedLabels(prev => prev.filter(l => !allLabels.includes(l)))
                    } else {
                      setSelectedValues(prev => Array.from(new Set([...prev, ...allVals])))
                      setSelectedLabels(prev => Array.from(new Set([...prev, ...allLabels])))
                    }
                  }}
                  className="rounded-full border border-border bg-transparent hover:border-indigo-500/50 hover:bg-indigo-500/10 px-2 py-0.5 text-[10px] font-medium text-muted-foreground hover:text-foreground transition-all cursor-pointer"
                >
                  {opts.every(o => selectedValues.includes(o.value)) ? 'Deselect all' : 'Select all'}
                </button>
              </div>
            )}
          </div>
          <p className="text-[15px] font-semibold leading-snug text-foreground">
            {currentQ.question}
          </p>
          {currentQ.subtitle && (
            <p className="mt-0.5 text-[12px] leading-relaxed text-muted-foreground">
              {currentQ.subtitle}
            </p>
          )}
        </div>

        <button
          onClick={skipCurrent}
          className="mt-0.5 shrink-0 rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-foreground/[0.08] hover:text-foreground"
          title="Skip this question (Esc)"
          aria-label="Skip this question"
        >
          <X size={14} />
        </button>
      </div>

      {/* ── Options list ───────────────────────────────────────────────────── */}
      <div className="divide-y divide-border/50 border-t border-border/50">
        {opts.map((opt, idx) => {
          const isSelected = isMulti
            ? selectedValues.includes(opt.value)
            : keyIdx === idx

          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => {
                if (isMulti) {
                  toggleMulti(opt.value, opt.label)
                } else {
                  advance([opt.value], [opt.label])
                }
              }}
              onMouseEnter={() => !isMulti && setKeyIdx(idx)}
              onMouseLeave={() => !isMulti && setKeyIdx(-1)}
              className={`group flex w-full items-center gap-3.5 px-4 py-3 text-left transition-colors duration-100 ${
                isSelected
                  ? 'bg-indigo-500/[0.12] text-foreground'
                  : 'bg-transparent text-foreground/80 hover:bg-foreground/[0.04] hover:text-foreground'
              }`}
            >
              {/* Single-select: number badge | Multi-select: checkbox */}
              {isMulti ? (
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 transition-all duration-100 ${
                    isSelected
                      ? 'border-indigo-500 bg-indigo-600 text-white'
                      : 'border-border bg-transparent text-transparent'
                  }`}
                >
                  <Check size={13} strokeWidth={2.5} />
                </span>
              ) : (
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[11px] font-bold transition-colors duration-100 ${
                    isSelected
                      ? 'border-indigo-500/50 bg-indigo-500/20 text-indigo-400'
                      : 'border-border bg-foreground/[0.06] text-muted-foreground'
                  }`}
                >
                  {idx + 1}
                </span>
              )}

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  {opt.icon && (
                    <span className="text-base leading-none select-none">{opt.icon}</span>
                  )}
                  <span className="text-[14px] font-medium leading-snug">{opt.label}</span>
                </div>
                {opt.description && (
                  <p className="mt-0.5 text-[12px] leading-relaxed text-muted-foreground">
                    {opt.description}
                  </p>
                )}
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {opt.badge && (
                    <span className="rounded-full border border-indigo-500/25 bg-indigo-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-indigo-400">
                      {opt.badge}
                    </span>
                  )}
                  {opt.priceImpact && (
                    <span className="rounded-full border border-border bg-foreground/[0.04] px-2 py-0.5 text-[10px] text-muted-foreground">
                      {opt.priceImpact}
                    </span>
                  )}
                  {opt.timelineImpact && (
                    <span className="rounded-full border border-border bg-foreground/[0.04] px-2 py-0.5 text-[10px] text-muted-foreground">
                      {opt.timelineImpact}
                    </span>
                  )}
                </div>
              </div>

              {!isMulti && (
                <ChevronRight
                  size={14}
                  className={`shrink-0 transition-all duration-100 ${
                    isSelected ? 'translate-x-0.5 text-indigo-400' : 'text-muted-foreground/30 group-hover:text-muted-foreground/60'
                  }`}
                />
              )}
            </button>
          )
        })}

        {/* ── Free text / custom answer row ──────────────────────────────────── */}
        {hasCustom && (
          <div className="bg-foreground/[0.02]">
            {!showFreeText ? (
              <button
                type="button"
                onClick={() => setShowFreeText(true)}
                className="flex w-full items-center gap-3.5 px-4 py-3 text-left text-muted-foreground transition-colors hover:bg-foreground/[0.05] hover:text-foreground"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-dashed border-border/80 bg-foreground/[0.04]">
                  <Pencil size={9} />
                </span>
                <span className="text-[13px] font-medium">Something else…</span>
              </button>
            ) : (
              <div className="flex items-center gap-2 px-4 py-2.5">
                <input
                  ref={freeTextRef}
                  type="text"
                  value={freeText}
                  onChange={(e) => setFreeText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') { e.preventDefault(); submitFreeText() }
                    if (e.key === 'Escape') { setShowFreeText(false); setFreeText('') }
                  }}
                  placeholder={currentQ.subtitle ?? 'Type your answer…'}
                  className="flex-1 rounded-xl border border-border bg-background px-3 py-2 text-[13px] text-foreground outline-none placeholder:text-muted-foreground/50 focus:border-ring"
                />
                <button
                  onClick={submitFreeText}
                  disabled={!freeText.trim() && selectedValues.length === 0}
                  className="flex shrink-0 items-center gap-1.5 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3 py-2 text-[12px] font-semibold text-indigo-400 transition-colors hover:bg-indigo-500/20 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <CornerDownLeft size={12} />
                </button>
                <button
                  onClick={() => { setShowFreeText(false); setFreeText('') }}
                  className="shrink-0 rounded-xl border border-border p-2 text-muted-foreground transition-colors hover:text-foreground"
                >
                  <X size={12} />
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Multi-select Continue footer ────────────────────────────────────── */}
      {isMulti && (
        <div className="flex items-center justify-between border-t border-border/60 bg-foreground/[0.02] px-4 py-3">
          <span className="text-[12px] text-muted-foreground">
            {selectedValues.length === 0
              ? minSel > 1 ? `Select at least ${minSel}` : 'Select at least one'
              : selectedValues.length < minSel
                ? `${selectedValues.length} selected — need ${minSel - selectedValues.length} more`
                : `${selectedValues.length} selected`}
          </span>
          <button
            onClick={submitMulti}
            disabled={selectedValues.length < minSel}
            className="flex items-center gap-2 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-4 py-2 text-[13px] font-semibold text-indigo-400 transition-colors hover:bg-indigo-500/20 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {step + 1 < totalSteps ? 'Next' : 'Continue'}
            <ChevronRight size={14} />
          </button>
        </div>
      )}

      {/* ── Single-select keyboard hint footer ─────────────────────────────── */}
      {!isMulti && !showFreeText && (
        <div className="flex items-center gap-3 border-t border-border/60 bg-foreground/[0.02] px-4 py-2 text-[11px] text-muted-foreground/60">
          <span className="flex items-center gap-1">
            <kbd className="rounded border border-border bg-foreground/[0.08] px-1 py-0.5 font-mono text-[10px]">↑↓</kbd>
            navigate
          </span>
          <span className="flex items-center gap-1">
            <kbd className="rounded border border-border bg-foreground/[0.08] px-1 py-0.5 font-mono text-[10px]">↵</kbd>
            select
          </span>
          <span className="ml-auto flex items-center gap-1">
            <kbd className="rounded border border-border bg-foreground/[0.08] px-1 py-0.5 font-mono text-[10px]">Esc</kbd>
            skip
          </span>
        </div>
      )}
    </div>
  )
}

/* --- Main Renderer Component --- */
export const ARIAMessageRenderer = ({
  payload,
  progress,
  onInlineFieldUpdate,
  onSaveEdits,
  isReadOnlySession = false,
  isLatestMessage = true,
  isPublishing = false,
  isSaving = false,
  onPublish,
  sendMessage,
  onClarificationAnswer,
}: {
  payload?: ARIAResponse
  progress?: ProgressStep[]
  onInlineFieldUpdate?: (field: BountyField, value: any) => void
  onSaveEdits?: (updates: Partial<Record<BountyField, any>>) => void
  isReadOnlySession?: boolean
  /** When false this is a historical message — action buttons and budget option cards are locked. */
  isLatestMessage?: boolean
  isPublishing?: boolean
  isSaving?: boolean
  onPublish?: () => void
  sendMessage?: (message: string) => void
  onClarificationAnswer?: (answers: Array<{ question: string; answer: string }>) => void
}) => {
  const [isDraftEditMode, setIsDraftEditMode] = useState(false)
  const [draftEdits, setDraftEdits] = useState<Partial<BountyDraftState>>({})
  const [isUploadingAttachment, setIsUploadingAttachment] = useState(false)
  const [customBudgetTarget, setCustomBudgetTarget] = useState('')
  const attachmentInputRef = useRef<HTMLInputElement | null>(null)
  const { handleAction } = useARIAActions(sendMessage)
  // Proactive affordability visibility on the bounty preview card itself, ahead of the actual
  // click — mirrors the manual-form and milestone-funding banners so a creator sees whether
  // they're covered (or will be prompted to top up) before ever pressing Publish, not after.
  // Reads withdrawable balance, not raw — discounted joules can't fund a bounty.
  const withdrawableBalance = useWithdrawableBalance()
  const balanceLoaded = useBalanceLoaded()

  useEffect(() => {
    const budgetComponent = payload?.components?.find((component) => component.type === 'BUDGET_OPTIONS')
    if (budgetComponent?.type === 'BUDGET_OPTIONS') {
      setCustomBudgetTarget(
        typeof budgetComponent.marketContext?.targetBudget === 'number'
          ? String(budgetComponent.marketContext.targetBudget)
          : '',
      )
    }
  }, [payload?.responseId, payload?.components])

  const getFieldValue = useCallback((bounty: BountyDraftState, field: BountyField) => {
    const local = (draftEdits as any)[field]
    return local !== undefined ? local : (bounty as any)[field]
  }, [draftEdits])

  // <input type="date"> requires YYYY-MM-DD. Stored dates may be full ISO strings
  // (e.g. "2025-05-01T00:00:00.000Z") which the input doesn't recognise, causing
  // it to show the mm/dd/yyyy placeholder instead of the actual date.
  const toDateInput = useCallback((raw: unknown): string => {
    if (!raw) return ''
    const d = new Date(String(raw))
    if (isNaN(d.getTime())) return ''
    return d.toISOString().split('T')[0]
  }, [])

  const enterEditMode = useCallback((bounty: BountyDraftState) => {
    // Normalize existing product_files (single object from server) into attachmentFiles for display
    const pf = (bounty as any).product_files
    const existingAttachments: any[] = (bounty as any).attachmentFiles?.length
      ? (bounty as any).attachmentFiles
      : pf && typeof pf === 'object' && pf.id ? [pf] : []

    setDraftEdits({
      title: bounty.title,
      category: bounty.category,
      estimatedPrice: bounty.estimatedPrice,
      applyExpireDate: bounty.applyExpireDate,
      completionDate: bounty.completionDate,
      applicantsLimit: bounty.applicantsLimit,
      description: bounty.description,
      product_files: pf || null,
      attachmentFiles: existingAttachments,
    })
    setIsDraftEditMode(true)
  }, [])

  const cancelEditMode = useCallback(() => {
    setIsDraftEditMode(false)
    setDraftEdits({})
  }, [])

  const saveAllEdits = useCallback((bounty: BountyDraftState) => {
    const editableFields: BountyField[] = [
      'title',
      // 'category', // category badge is not displayed — commented out
      'estimatedPrice',
      'applyExpireDate',
      'completionDate',
      'applicantsLimit',
      'description',
      'product_files',
      'attachmentFiles',
    ]
    const changed: Partial<Record<BountyField, any>> = {}
    editableFields.forEach((field) => {
      const nextValue = getFieldValue(bounty, field)
      const prevValue = (bounty as any)[field]
      if (nextValue !== undefined && nextValue !== prevValue) {
        onInlineFieldUpdate?.(field, nextValue)
        changed[field] = nextValue
      }
    })
    if (Object.keys(changed).length > 0) {
      onSaveEdits?.(changed)
    }
    setIsDraftEditMode(false)
    setDraftEdits({})
  }, [getFieldValue, onInlineFieldUpdate, onSaveEdits])

  const handleAttachmentUpload = useCallback(async (event: React.ChangeEvent<HTMLInputElement>, bounty: BountyDraftState) => {
    const file = event.target.files?.[0]
    if (!file) return

    const ext = file.name.split('.').pop()?.toLowerCase() ?? ''
    const mimeByExt = CARD_EXT_MIME_MAP[ext] ?? file.type
    const effectiveMime = file.type || mimeByExt
    const isValidExt = CARD_ALLOWED_EXTENSIONS.includes(`.${ext}`)
    const isValidMime = CARD_ALLOWED_MIME_TYPES.has(effectiveMime)

    if (!isValidExt && !isValidMime) {
      toast.error(`Invalid file type. Allowed: ${CARD_ALLOWED_EXTENSIONS.join(', ')}`)
      if (attachmentInputRef.current) attachmentInputRef.current.value = ''
      return
    }

    setIsUploadingAttachment(true)
    try {
      const uploaded = await smartUpload(file, 'product_files')
      const currentFiles = ((getFieldValue(bounty, 'attachmentFiles' as any) as any[]) || [])
      if (currentFiles.length > 0) {
        toast.info('Previous file replaced.')
      }
      // Single file only — always replace existing
      const newFile = { id: uploaded.id, filename: uploaded.filename, url: uploaded.url }
      setDraftEdits((prev) => ({ ...prev, attachmentFiles: [newFile], product_files: uploaded.id }))
    } catch (error: any) {
      // eslint-disable-next-line no-console
      console.error('[ARIA] attachment upload failed', error)
    } finally {
      setIsUploadingAttachment(false)
      if (attachmentInputRef.current) {
        attachmentInputRef.current.value = ''
      }
    }
  }, [getFieldValue])

  /** Remove sections the public should not see (e.g. AI vs Human Collaboration, Price Breakdown) */
  const stripInternalSections = (text: string): string => {
    const hiddenHeaders = /^#{1,3}\s.*(ai\s*(vs?\.?|versus)\s*human|price\s*breakdown|cost\s*breakdown|budget\s*breakdown)/i
    const lines = text.split('\n')
    const result: string[] = []
    let skipping = false
    for (const line of lines) {
      if (/^#{1,3}\s/.test(line)) {
        skipping = hiddenHeaders.test(line)
      }
      if (!skipping) result.push(line)
    }
    return result.join('\n').trim()
  }

  const submitCustomBudgetTarget = useCallback(() => {
    const parsed = Number.parseInt(customBudgetTarget.replace(/[^\d]/g, ''), 10)
    if (!Number.isFinite(parsed) || parsed <= 0) {
      toast.error('Enter a valid target budget in Joules.')
      return
    }
    // Direct action — bypasses LLM and jumps straight to BUDGET_REVIEW
    handleAction({ type: 'ACCEPT_BUDGET', amount: parsed })
  }, [customBudgetTarget, handleAction])

  const shouldHideBudgetSelectionActions = useMemo(() => {
    const hasBudgetOptions = payload?.components?.some((component) => component.type === 'BUDGET_OPTIONS')
    if (!hasBudgetOptions || !payload?.actions) return false

    const primary = payload.actions.primary || []
    const secondary = payload.actions.secondary || []
    return primary.length > 0 && primary.every((button) => button.action.type === 'SELECT_BUDGET') && secondary.length === 0
  }, [payload])

  if (!payload && progress) {
    // Only showing progress stream right now
    return <ProgressNarrative steps={progress} />
  }

  if (!payload) return null;

  // ── Message split: confirmation before card, follow-up question after ──────
  // When the payload has rich components (data cards), split the message text
  // so the confirmation statement renders above the card and any trailing
  // follow-up question renders below it. This enforces the strict UX order:
  //   Confirmation Statement → Updated Data Card → Follow-up Question
  const hasComponents = (payload.components?.length ?? 0) > 0

  function splitMessageAroundCard(text: string): { preCard: string; followUp: string } {
    if (!text || !hasComponents) return { preCard: text || '', followUp: '' }

    // Helper: split a single paragraph into sentences, keeping delimiters
    function splitIntoSentences(para: string): string[] {
      // Split on '. ', '! ', '? ' or end-of-string after sentence-ending punctuation
      // Keeps trailing punctuation with each sentence
      const raw = para.split(/(?<=[.!?])\s+/)
      return raw.map((s) => s.trim()).filter(Boolean)
    }

    // Split message into paragraph blocks first (double newline separated)
    const paragraphs = text.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean)

    // ── Multi-paragraph case ─────────────────────────────────────────────────
    // Move trailing paragraphs that end with '?' into followUp
    if (paragraphs.length > 1) {
      const followUpParagraphs: string[] = []
      const preParagraphs = [...paragraphs]
      while (preParagraphs.length > 0) {
        const last = preParagraphs[preParagraphs.length - 1]
        if (last.trimEnd().endsWith('?')) {
          followUpParagraphs.unshift(preParagraphs.pop()!)
        } else {
          break
        }
      }
      // If the last remaining paragraph still has trailing question sentences, split those too
      if (preParagraphs.length > 0) {
        const lastPre = preParagraphs[preParagraphs.length - 1]
        const sentences = splitIntoSentences(lastPre)
        if (sentences.length > 1 && sentences[sentences.length - 1].endsWith('?')) {
          const questionSentences: string[] = []
          const statementSentences = [...sentences]
          while (statementSentences.length > 0 && statementSentences[statementSentences.length - 1].endsWith('?')) {
            questionSentences.unshift(statementSentences.pop()!)
          }
          if (statementSentences.length > 0) {
            preParagraphs[preParagraphs.length - 1] = statementSentences.join(' ')
          } else {
            preParagraphs.pop()
          }
          followUpParagraphs.unshift(questionSentences.join(' '))
        }
      }
      return {
        preCard: preParagraphs.join('\n\n'),
        followUp: followUpParagraphs.join('\n\n'),
      }
    }

    // ── Single paragraph case ────────────────────────────────────────────────
    // e.g. "Removed social sharing — 8 items remain. Want me to generate updated budget options?"
    // Split into sentences; move trailing question sentence(s) to followUp
    const single = paragraphs[0] ?? ''
    const sentences = splitIntoSentences(single)

    if (sentences.length <= 1) {
      // Only one sentence — if it's a question put it below card, else above
      if (single.endsWith('?')) return { preCard: '', followUp: single }
      return { preCard: single, followUp: '' }
    }

    // Peel trailing question sentences off the end
    const questionSentences: string[] = []
    const statementSentences = [...sentences]
    while (statementSentences.length > 0 && statementSentences[statementSentences.length - 1].endsWith('?')) {
      questionSentences.unshift(statementSentences.pop()!)
    }

    return {
      preCard: statementSentences.join(' '),
      followUp: questionSentences.join(' '),
    }
  }

  const { preCard, followUp } = splitMessageAroundCard(payload.message || '')

  return (
    <div className="flex w-full max-w-5xl flex-col gap-3">
      {/* 1a. Pre-card message — confirmation statement shown above the data card */}
      {preCard && (
        <div className="text-foreground text-[15px] leading-relaxed relative break-words">
          {renderMarkdown(preCard, undefined, undefined, undefined, false, false, true)}
        </div>
      )}

      {/* 2. Clarification bundle — multi-step question card for discovery/requirement gathering */}
      {payload.clarification && payload.clarification.length > 0 && sendMessage && (
        <ClarificationCard
          questions={payload.clarification}
          onAllAnswered={(answers) => {
            // Separate answered from skipped
            const answered = answers.filter((a) => !a.values.includes('__skipped__'))
            const allSkipped = answered.length === 0

            // Build agent message — only include answered questions
            const combined = allSkipped
              ? 'Skip'
              : answered.map((a) => `${a.question}: ${a.labels.join(', ')}`).join('\n')

            // Build display answers — show answered ones, mark skipped ones visually
            const displayAnswers = answers.map((a) => ({
              question: a.question,
              answer: a.values.includes('__skipped__') ? null : a.labels.join(', '),
            })).filter((a) => a.answer !== null) as Array<{ question: string; answer: string }>

            onClarificationAnswer?.(displayAnswers.length > 0 ? displayAnswers : [])
            sendMessage(combined)
          }}
        />
      )}

      {/* 3. Components (BountyCards, etc.) */}
      {payload.components?.map((comp, idx) => {
        if (comp.type === 'BOUNTY_CARD' && comp.bounty) {
          return (
             <div key={idx} className="mt-1 mb-2 overflow-hidden rounded-[24px] border border-border bg-[linear-gradient(180deg,rgba(255,255,255,0.02),rgba(17,24,39,0.98))] shadow-[0_20px_60px_rgba(0,0,0,0.18)]">
               <div className="flex items-center justify-between border-b border-white/6 bg-[linear-gradient(90deg,rgba(79,70,229,0.14),transparent)] px-4 py-3">
                 <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">AI-Generated Bounty</span>
                 <div className="flex items-center gap-2">
                   {!isReadOnlySession && !isDraftEditMode ? (
                     <button
                       onClick={() => enterEditMode(comp.bounty)}
                       className="text-[11px] font-medium bg-foreground/[0.07] text-muted-foreground px-3 py-1 rounded-md border border-border hover:border-indigo-500/40 hover:text-foreground transition-colors"
                     >
                       Edit
                     </button>
                   ) : !isReadOnlySession ? (
                     <>
                       <button
                         onClick={() => saveAllEdits(comp.bounty)}
                         className="text-[11px] font-medium bg-indigo-600 text-white px-3 py-1 rounded-md border border-indigo-500 hover:bg-indigo-500 transition-colors"
                       >
                         Save
                       </button>
                       <button
                         onClick={cancelEditMode}
                         className="text-[11px] font-medium bg-foreground/[0.07] text-muted-foreground px-3 py-1 rounded-md border border-border hover:text-foreground transition-colors"
                       >
                         Cancel
                       </button>
                     </>
                   ) : (
                     <span className="text-[10px] text-muted-foreground bg-foreground/[0.07] px-2 py-0.5 rounded-full border border-border">Read only</span>
                   )}
                 </div>
               </div>
               <div className="space-y-5 p-4 sm:p-5">
                <div>
                   {isDraftEditMode ? (
                     <input
                       value={String(getFieldValue(comp.bounty, 'title') || '')}
                       onChange={(e) => setDraftEdits((prev) => ({ ...prev, title: e.target.value }))}
                       className="w-full bg-foreground/[0.07] border border-border rounded-lg px-3 py-2 text-foreground text-sm outline-none focus:border-indigo-500/60"
                       placeholder="Enter bounty title"
                     />
                   ) : (
                     <h3 className="text-lg font-bold text-foreground leading-tight">
                       {comp.bounty.title || 'Untitled Project'}
                     </h3>
                   )}
                   {/* Category badge — commented out: not displayed in UI
                   <div className="flex gap-2 mt-2">
                     {isDraftEditMode ? (
                       <input
                         value={String(getFieldValue(comp.bounty, 'category') || '')}
                         onChange={(e) => setDraftEdits((prev) => ({ ...prev, category: e.target.value }))}
                         className="bg-foreground/[0.07] border border-border rounded-md px-2 py-1 text-xs text-foreground outline-none focus:border-indigo-500/60"
                         placeholder="Category"
                       />
                     ) : (
                       <span className="bg-foreground/[0.07] text-muted-foreground text-[10px] uppercase font-bold tracking-wide px-2 py-1 rounded-md">
                         {normalizeCategory(comp.bounty.category)}
                       </span>
                     )}
                  </div>
                  */}
                </div>

                
                 
	                <div className="grid grid-cols-2 gap-3 border-b border-white/6 pb-3 sm:grid-cols-4">
                   <div className="flex flex-col gap-1">
                     <span className="text-[10px] text-muted-foreground font-semibold uppercase">Budget</span>
                     {isDraftEditMode ? (
                       <input
                         type="number"
                         min={1}
                         value={Number(getFieldValue(comp.bounty, 'estimatedPrice') || 0)}
                         onChange={(e) => setDraftEdits((prev) => ({ ...prev, estimatedPrice: Number(e.target.value || 0) }))}
                         className="w-28 bg-foreground/[0.07] border border-border rounded-md px-2 py-1 text-xs text-foreground outline-none focus:border-indigo-500/60"
                       />
                     ) : (
	                       <span className="flex w-fit items-center gap-1.5 rounded-xl border border-white/6 bg-white/[0.04] px-2.5 py-1.5 text-sm font-medium text-foreground">
                          <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="" width={16} height={16} className="rounded-full" />
                          {comp.bounty.estimatedPrice ? `${Number(comp.bounty.estimatedPrice).toLocaleString()} Joules` : 'TBD'}
                       </span>
                     )}
                   </div>
                   <div className="flex flex-col gap-1">
                     <span className="text-[10px] text-muted-foreground font-semibold uppercase">Apply By</span>
                     {isDraftEditMode ? (
                       <input
                         type="date"
                         min={new Date().toISOString().split('T')[0]}
                         max={toDateInput(getFieldValue(comp.bounty, 'completionDate'))}
                         value={toDateInput(getFieldValue(comp.bounty, 'applyExpireDate'))}
                         onChange={(e) => {
                           const newApply = e.target.value
                           const completion = String(getFieldValue(comp.bounty, 'completionDate') || '')
                           // If apply date exceeds completion, push completion forward to match
                           if (completion && newApply > completion) {
                             setDraftEdits((prev) => ({ ...prev, applyExpireDate: newApply, completionDate: newApply }))
                           } else {
                             setDraftEdits((prev) => ({ ...prev, applyExpireDate: newApply }))
                           }
                         }}
                         className="bg-foreground/[0.07] border border-border rounded-md px-2 py-1 text-xs text-foreground outline-none focus:border-indigo-500/60"
                       />
                     ) : (
	                       <span className="flex w-fit items-center gap-1.5 rounded-xl border border-white/6 bg-white/[0.04] px-2.5 py-1.5 text-sm font-medium text-foreground">
                          <Timer size={13} className="text-indigo-400" />
                          {comp.bounty.applyExpireDate ? new Date(comp.bounty.applyExpireDate).toLocaleDateString() : 'TBD'}
                       </span>
                     )}
                   </div>
                   <div className="flex flex-col gap-1">
                     <span className="text-[10px] text-muted-foreground font-semibold uppercase">Completion</span>
                     {isDraftEditMode ? (
                       <input
                         type="date"
                         min={toDateInput(getFieldValue(comp.bounty, 'applyExpireDate')) || new Date().toISOString().split('T')[0]}
                         value={toDateInput(getFieldValue(comp.bounty, 'completionDate'))}
                         onChange={(e) => {
                           const newCompletion = e.target.value
                           const apply = String(getFieldValue(comp.bounty, 'applyExpireDate') || '')
                           // If completion is set before apply, pull apply back to match
                           if (apply && newCompletion < apply) {
                             setDraftEdits((prev) => ({ ...prev, completionDate: newCompletion, applyExpireDate: newCompletion }))
                           } else {
                             setDraftEdits((prev) => ({ ...prev, completionDate: newCompletion }))
                           }
                         }}
                         className="bg-foreground/[0.07] border border-border rounded-md px-2 py-1 text-xs text-foreground outline-none focus:border-indigo-500/60"
                       />
                     ) : (
	                       <span className="flex w-fit items-center gap-1.5 rounded-xl border border-white/6 bg-white/[0.04] px-2.5 py-1.5 text-sm font-medium text-foreground">
                          <Calendar size={13} className="text-indigo-400" />
                          {comp.bounty.completionDate ? new Date(comp.bounty.completionDate).toLocaleDateString() : 'TBD'}
                       </span>
                     )}
                   </div>
                   <div className="flex flex-col gap-1">
                     <span className="text-[10px] text-muted-foreground font-semibold uppercase">Applicants</span>
                     {isDraftEditMode ? (
                       <input
                         type="number"
                         min={1}
                         max={50}
                         value={Number(getFieldValue(comp.bounty, 'applicantsLimit') || 0)}
                         onChange={(e) => setDraftEdits((prev) => ({ ...prev, applicantsLimit: Number(e.target.value || 0) }))}
                         className="w-20 bg-foreground/[0.07] border border-border rounded-md px-2 py-1 text-xs text-foreground outline-none focus:border-indigo-500/60"
                       />
                     ) : (
	                       <span className="flex w-fit items-center gap-1.5 rounded-xl border border-white/6 bg-white/[0.04] px-2.5 py-1.5 text-sm font-medium text-foreground">
                          <Users size={13} className="text-indigo-400" />
                          {comp.bounty.applicantsLimit || 'TBD'}
                       </span>
                     )}
                   </div>
                 </div>

                 {Array.isArray(comp.bounty.phases) && comp.bounty.phases.length > 0 && (
                   <div className="space-y-2">
                     <span className="text-[10px] text-muted-foreground font-semibold uppercase block">
                       Milestones · Paid in {comp.bounty.phases.length}
                     </span>
                     <div className="flex flex-col gap-1.5">
                       {comp.bounty.phases.map((phase: any, i: number) => (
                         <div key={i} className="flex items-start justify-between gap-3 rounded-xl border border-white/6 bg-white/[0.04] px-2.5 py-1.5">
                           <div className="flex flex-col gap-0.5 min-w-0">
                             <span className="text-xs font-medium text-foreground">Milestone {i + 1}</span>
                             <span className="text-[11px] text-muted-foreground">{phase.description || 'No description yet'}</span>
                           </div>
                           <div className="flex flex-col items-end gap-0.5 shrink-0">
                             <span className="text-xs font-medium text-foreground">{Number(phase.amount || 0).toLocaleString()} J</span>
                             {phase.dueDate && (
                               <span className="text-[10px] text-muted-foreground">{new Date(phase.dueDate).toLocaleDateString()}</span>
                             )}
                           </div>
                         </div>
                       ))}
                     </div>
                   </div>
                 )}

                 <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] text-muted-foreground font-semibold uppercase block">Attachments</span>
                      {isDraftEditMode && !isReadOnlySession && (
                        <button
                          onClick={() => attachmentInputRef.current?.click()}
                          disabled={isUploadingAttachment}
                          className="inline-flex items-center gap-1 rounded-md border border-border px-2 py-1 text-[11px] text-foreground hover:border-indigo-500/50 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isUploadingAttachment ? <Loader2 size={11} className="spin-animation" /> : <Paperclip size={11} />}
                          {isUploadingAttachment ? 'Uploading...' : ((getFieldValue(comp.bounty, 'attachmentFiles' as any) as any[]) || []).length > 0 ? 'Replace' : 'Upload'}
                        </button>
                      )}
                    </div>
                    {isDraftEditMode && (
                      <input
                        ref={attachmentInputRef}
                        type="file"
                        className="hidden"
                        accept=".pdf,.doc,.docx,.txt,.ppt,.pptx,.xls,.xlsx"
                        onChange={(e) => handleAttachmentUpload(e, comp.bounty)}
                      />
                    )}
                    {(() => {
                      // Normalize single product_files (object or string ID) into display array
                      const attachFiles = (getFieldValue(comp.bounty, 'attachmentFiles' as any) as any[]) || []
                      const pf = getFieldValue(comp.bounty, 'product_files' as any)
                      if (attachFiles.length > 0) return attachFiles
                      if (pf && typeof pf === 'object' && (pf as any).id) return [pf]
                      if (typeof pf === 'string' && pf) return [{ id: pf }]
                      return []
                    })().length === 0 ? (
                      <div className="rounded-lg border border-dashed border-border bg-foreground/[0.04] px-2.5 py-2 text-xs text-muted-foreground">
                        {isDraftEditMode ? 'None' : 'None (click Edit to upload)'}
                      </div>
                    ) : (
                      <div className="flex flex-col gap-2">
                        {(() => {
                          const attachFiles = (getFieldValue(comp.bounty, 'attachmentFiles' as any) as any[]) || []
                          const pf = getFieldValue(comp.bounty, 'product_files' as any)
                          if (attachFiles.length > 0) return attachFiles
                          if (pf && typeof pf === 'object' && (pf as any).id) return [pf]
                          if (typeof pf === 'string' && pf) return [{ id: pf }]
                          return []
                        })().map((file: any, fileIdx: number) => {
                          const fileName = file?.filename || `Attachment ${fileIdx + 1}`
                          const fileUrl = file?.url || null
                          return (
                            <div key={`${file?.id || fileIdx}`} className="flex items-center justify-between gap-2 rounded-lg border border-border  px-2.5 py-2">
                              <div className="min-w-0 flex items-center gap-2 text-xs text-muted-foreground">
                                <Paperclip size={12} className="text-indigo-400 shrink-0" />
                                <span className="truncate">{fileName}</span>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                {fileUrl && (
                                  <a
                                    href={fileUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 rounded-md border border-border px-2 py-1 text-[11px] text-foreground hover:border-indigo-500/50 hover:text-white"
                                  >
                                    Open <ExternalLink size={11} />
                                  </a>
                                )}
                                {isDraftEditMode && !isReadOnlySession && (
                                  <button
                                    onClick={() => {
                                      setDraftEdits((prev) => ({ ...prev, attachmentFiles: [], product_files: null }))
                                    }}
                                    className="inline-flex items-center gap-1 rounded-md border border-border px-2 py-1 text-[11px] text-red-300 hover:border-red-500/50 hover:text-red-200"
                                  >
                                    <Trash2 size={11} />
                                  </button>
                                )}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )}
                </div>

                 <div>
                   <span className="text-[10px] text-muted-foreground font-semibold uppercase mb-2 block">Description</span>
                   {isDraftEditMode ? (
                     <textarea
                       value={String(getFieldValue(comp.bounty, 'description') || '')}
                       onChange={(e) => setDraftEdits((prev) => ({ ...prev, description: e.target.value }))}
                       rows={10}
                       className="w-full bg-foreground/[0.07] border border-border rounded-lg px-3 py-2 text-sm text-foreground outline-none resize-y focus:border-indigo-500/60"
                     />
                   ) : (
	                     <div className="max-h-[30rem] overflow-y-auto rounded-2xl border border-white/6 bg-black/10 p-3 pr-2 text-[13px] leading-relaxed text-muted-foreground transition-colors hover:text-muted-foreground sm:max-h-[38rem] custom-scrollbar prose prose-invert prose-sm max-w-none">
                      {(stripInternalSections(comp.bounty.description || '') || 'No requirements detailed yet.')
                        .split('\n')
                        .map((line: string, i: number) => {
                          // Strip inline markdown formatting (**bold**, *italic*, __underline__)
                          const strip = (s: string) => s
                            .replace(/\*\*(.+?)\*\*/g, '$1')
                            .replace(/__(.+?)__/g, '$1')
                            .replace(/\*(.+?)\*/g, '$1')
                            .replace(/_(.+?)_/g, '$1')

                          if (line.startsWith('## ')) return <h3 key={i} className="text-foreground font-bold text-sm mt-3 mb-1">{strip(line.replace('## ', ''))}</h3>
                          if (line.startsWith('# ')) return <h2 key={i} className="text-foreground font-bold text-base mt-4 mb-1">{strip(line.replace('# ', ''))}</h2>
                          if (line.startsWith('- [ ] ') || line.startsWith('- [x] ')) return <div key={i} className="flex items-start gap-1.5 my-0.5 ml-2"><span className="text-indigo-400 mt-0.5">☐</span><span>{strip(line.replace('- [ ] ', '').replace('- [x] ', ''))}</span></div>
                          if (line.startsWith('- ') || line.startsWith('* ')) return <div key={i} className="flex items-start gap-1.5 my-0.5 ml-2"><span className="text-indigo-400">•</span><span>{strip(line.replace(/^[-*] /, ''))}</span></div>
                          if (line.match(/^\d+\. /)) return <div key={i} className="flex items-start gap-1.5 my-0.5 ml-2"><span className="text-indigo-400 font-mono text-xs">{line.match(/^(\d+)\./)![1]}.</span><span>{strip(line.replace(/^\d+\. /, ''))}</span></div>
                          if (line.startsWith('---')) return <hr key={i} className="border-border my-2" />
                          if (line.trim() === '') return <div key={i} className="h-1" />
                          return <p key={i} className="my-0.5">{strip(line)}</p>
                        })
                      }
                   </div>
                   )}
                 </div>
                 {/* Proactive affordability line — only for the live, actionable card; a
                     historical message's card is read-only and can't be published anyway. */}
                 {isLatestMessage && !isReadOnlySession && !isDraftEditMode && balanceLoaded && (() => {
                   const price = Number(getFieldValue(comp.bounty, 'estimatedPrice') || 0)
                   if (price <= 0) return null
                   const milestoneOne = computePhaseAmounts(grossToNet(price))[0] ?? grossToNet(price)
                   const dueNow = computeChargeWithCommission(milestoneOne).total
                   const shortfall = Math.ceil(dueNow - withdrawableBalance)
                   if (shortfall <= 0) return null
                   return (
                     <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-600 dark:text-amber-400">
                       Publishing charges {dueNow.toLocaleString()} joules now (milestone 1 + platform commission).
                       You&apos;re short by <span className="font-semibold">{shortfall.toLocaleString()} joules</span> —
                       you&apos;ll be prompted to add them when you click Publish.
                     </div>
                   )
                 })()}
               </div>
             </div>
          )
        }

        // NEW: Budget Options Component
        if (comp.type === 'BUDGET_OPTIONS' && comp.options) {
          const targetBudget = comp.marketContext?.targetBudget || null
          const floorPrice = comp.marketContext?.floorPrice || null
          const targetBelowFloor = typeof targetBudget === 'number' && typeof floorPrice === 'number' && targetBudget < floorPrice
          const targetCardId =
            typeof targetBudget === 'number' && comp.options.some((option) => option.id === 'lean')
              ? 'lean'
              : typeof targetBudget === 'number' && comp.options.length > 0
              ? comp.options.reduce((best, option) => {
                  if (!best) return option.id
                  const currentDistance = Math.abs(option.price - targetBudget)
                  const bestOption = comp.options.find((item) => item.id === best)
                  const bestDistance = bestOption ? Math.abs(bestOption.price - targetBudget) : Number.POSITIVE_INFINITY
                  return currentDistance < bestDistance ? option.id : best
                }, '' as string)
              : null
          const targetCard = targetCardId
            ? comp.options.find((option) => option.id === targetCardId) || null
            : null
          const targetMismatchReason =
            targetBelowFloor && targetCard
              ? targetCard.rationale?.[0] ||
                `${targetBudget?.toLocaleString()} Joules is below the viable floor, so the nearest workable option keeps the must-have scope and trims lower-priority items.`
              : ''
          const displayedOptions = [...comp.options].sort((a, b) => {
            if (targetCardId) {
              if (a.id === targetCardId) return -1
              if (b.id === targetCardId) return 1
            }
            if (a.isRecommended !== b.isRecommended) {
              return a.isRecommended ? -1 : 1
            }
            return 0
          })

          return (
            <div key={idx} className="mt-2 space-y-3">
              <div className="grid gap-3 xl:grid-cols-[minmax(0,1.4fr)_minmax(320px,0.9fr)]">
                <div className="rounded-[24px] border border-indigo-500/20 bg-[linear-gradient(180deg,rgba(79,70,229,0.08),rgba(17,24,39,0.96))] p-4 sm:p-5">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-indigo-300">Budget Options</div>
                  <p className="mt-1 text-sm leading-6 text-gray-200">
                    Pick a plan, or set a target budget and let ARIA reshape the first option around it.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {comp.marketContext?.targetBudget ? (
                      <div className="rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-1.5 text-[11px] text-amber-200">
                        Target: {comp.marketContext.targetBudget.toLocaleString()} Joules
                      </div>
                    ) : null}
                    {comp.marketContext?.floorPrice ? (
                      <div className="rounded-full border border-border bg-foreground/[0.04] px-3 py-1.5 text-[11px] text-muted-foreground">
                        Floor: {comp.marketContext.floorPrice.toLocaleString()} Joules
                      </div>
                    ) : null}
                    {comp.marketContext?.range ? (
                      <div className="rounded-full border border-border bg-foreground/[0.04] px-3 py-1.5 text-[11px] text-muted-foreground">
                        Market: {comp.marketContext.range.min.toLocaleString()}-{comp.marketContext.range.max.toLocaleString()}
                      </div>
                    ) : null}
                  </div>
                  {comp.marketContext?.note ? (
                    <p className="mt-3 text-sm leading-6 text-muted-foreground">{comp.marketContext.note}</p>
                  ) : null}
                </div>

                <div className="rounded-[24px] border border-white/6 bg-[linear-gradient(180deg,rgba(255,255,255,0.03),rgba(17,24,39,0.96))] p-4 sm:p-5">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                      Budget Target
                    </div>
                    {targetBudget ? (
                      <div className="rounded-full border border-amber-500/20 bg-amber-500/10 px-2.5 py-1 text-[10px] font-medium text-amber-200">
                        Current: {targetBudget.toLocaleString()}{joulesAsUSD(targetBudget) ? ` · ${joulesAsUSD(targetBudget)}` : ''}
                      </div>
                    ) : null}
                  </div>
                  <div className="rounded-2xl border border-white/6 bg-black/12 p-2.5">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                      <div className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-white/8 bg-background px-3">
                        <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="" width={16} height={16} className="shrink-0 rounded-full" />
                        <input
                          type="text"
                          inputMode="numeric"
                          value={customBudgetTarget}
                          onChange={(event) => setCustomBudgetTarget(event.target.value.replace(/[^\d]/g, ''))}
                          onKeyDown={(event) => {
                            if (event.key === 'Enter') {
                              event.preventDefault()
                              submitCustomBudgetTarget()
                            }
                          }}
                          placeholder="Enter amount"
                          className="h-11 min-w-0 flex-1 bg-transparent text-sm font-medium text-foreground outline-none placeholder:text-white/30"
                        />
                        <span className="shrink-0 text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                          Joules
                        </span>
                      </div>
                      <button
                        onClick={submitCustomBudgetTarget}
                        disabled={!sendMessage || !isLatestMessage}
                        className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl bg-indigo-500 px-4 text-sm font-semibold text-white transition-colors hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-50 sm:px-5"
                      >
                        Apply Budget
                      </button>
                    </div>
                  </div>
                  <p className="mt-2 text-[11px] leading-5 text-muted-foreground">
                    Locks in this amount and moves straight to budget review — no extra options shown.
                  </p>
                  {targetBelowFloor ? (
                    <div className="mt-3 rounded-2xl border border-amber-500/20 bg-amber-500/[0.08] p-3 text-[12px] leading-5 text-amber-100">
                      <div className="mb-1 font-semibold uppercase tracking-[0.14em] text-amber-300">
                        Why it did not match
                      </div>
                      <p>
                        {targetBudget?.toLocaleString()} Joules is below the workable floor of {floorPrice?.toLocaleString()} Joules.
                      </p>
                      {targetMismatchReason ? (
                        <p className="mt-1 text-amber-50/90">{targetMismatchReason}</p>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </div>
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {displayedOptions.map((option: BudgetOption) => (
                  <BudgetOptionCard
                    key={option.id}
                    option={option}
                    isTargetFit={Boolean(targetCardId && targetCardId === option.id)}
                    targetMismatchReason={targetBelowFloor && targetCardId === option.id ? targetMismatchReason : undefined}
                    onSelect={isLatestMessage ? () => handleAction({ type: 'SELECT_BUDGET', optionId: option.id }) : undefined}
                  />
                ))}
              </div>
            </div>
          )
        }
        
        // NEW: Scope Summary Component
        if (comp.type === 'SCOPE_SUMMARY' && comp.items) {
          const tierOrder: Record<string, number> = { must_have: 0, should_have: 1, nice_to_have: 2 }
          const sorted = [...comp.items].sort((a: ScopeItem, b: ScopeItem) =>
            (tierOrder[a.tier ?? 'must_have'] ?? 0) - (tierOrder[b.tier ?? 'must_have'] ?? 0)
          )
          const tierLabel: Record<string, string> = { must_have: 'Must Have', should_have: 'Should Have', nice_to_have: 'Nice to Have' }
          const tierColor: Record<string, string> = {
            must_have: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/20',
            should_have: 'bg-blue-500/15 text-blue-300 border-blue-500/20',
            nice_to_have: 'bg-white/8 text-white/50 border-white/10',
          }
          const complexityColor: Record<string, string> = {
            simple: 'text-emerald-400',
            medium: 'text-amber-400',
            complex: 'text-rose-400',
          }
          return (
            <div key={idx} className="bg-card border border-border rounded-xl overflow-hidden mt-2">
              {/* Header */}
              <div className="px-4 py-3 flex items-center justify-between border-b border-border/60">
                <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                  <CheckCircle size={15} className="text-indigo-400 shrink-0" />
                  Scope Summary
                  <span className="text-[11px] font-normal text-muted-foreground">
                    {comp.items.length} item{comp.items.length !== 1 ? 's' : ''}
                  </span>
                </h4>
                {typeof comp.budgetTarget === 'number' && comp.budgetTarget > 0 && (
                  <div className="rounded-full border border-amber-500/20 bg-amber-500/10 px-2.5 py-1 text-[10px] text-amber-200">
                    Target: {comp.budgetTarget.toLocaleString()} Joules
                  </div>
                )}
              </div>
              {/* Items */}
              <div className="divide-y divide-border/40">
                {sorted.map((item: ScopeItem, itemIdx: number) => (
                  <div key={itemIdx} className="px-4 py-3 flex flex-col gap-1">
                    {/* Row 1: feature + badges + hours */}
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-medium text-foreground">{item.feature}</span>
                      {/* Complexity */}
                      <span className={`text-[11px] font-medium ${complexityColor[item.complexity] ?? 'text-muted-foreground'}`}>
                        {item.complexity}
                      </span>
                      {/* Tier badge */}
                      {item.tier && (
                        <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium ${tierColor[item.tier] ?? tierColor.must_have}`}>
                          {tierLabel[item.tier] ?? item.tier}
                        </span>
                      )}
                      {/* AI-Assisted */}
                      {item.aiFriendly && (
                        <span className="inline-flex items-center rounded-full bg-indigo-500/15 border border-indigo-500/20 px-2 py-0.5 text-[10px] font-medium text-indigo-300">
                          AI-Assisted
                        </span>
                      )}
                      {/* Hours — pushed to the right */}
                      {item.estimatedHours > 0 && (
                        <span className="ml-auto text-[11px] text-muted-foreground shrink-0">
                          ~{item.estimatedHours}h
                        </span>
                      )}
                    </div>
                    {/* Row 2: description */}
                    {item.description && (
                      <p className="text-[12px] leading-5 text-muted-foreground pl-0.5">
                        {item.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )
        }
        
        // NEW: Budget Review Component
        if (comp.type === 'BUDGET_REVIEW' && comp.sections) {
          const { sections } = comp
          const breakdownItems = (sections.budget.breakdown || []).filter((item: string | BudgetBreakdownItem) =>
            typeof item === 'string' ? !/platform fee/i.test(item) : !/platform fee/i.test(item.label),
          )
          return (
            <div key={idx} className="bg-card border border-border rounded-xl p-4 mt-2 space-y-4">
              {/* Selected Option Header */}
              <div className="flex flex-col gap-3 border-b border-border pb-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <span className="text-xs text-muted-foreground uppercase tracking-wide">Selected Plan</span>
                  <h4 className="text-lg font-bold text-foreground">{sections.budget.optionName}</h4>
                </div>
                <div className="text-left sm:text-right">
                  <span className="text-xs text-muted-foreground uppercase tracking-wide">Total Budget</span>
                  <div className="flex items-center gap-2 text-2xl font-bold text-indigo-400 sm:justify-end">
                    <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="" width={24} height={24} className="rounded-full" />
                    {sections.budget.total.toLocaleString()} Joules
                  </div>
                </div>
              </div>

              {breakdownItems.length > 0 && (
                <div className="bg-foreground/[0.03] rounded-lg p-3">
                  <h5 className="text-xs font-semibold text-muted-foreground uppercase mb-3 flex items-center gap-2">
                    <Coins size={14} className="text-indigo-400" />
                    Freelancer Cost Mix
                  </h5>
                  <div className="space-y-2">
                    {breakdownItems.map((item: string | BudgetBreakdownItem, breakdownIdx: number) => {
                      if (typeof item === 'string') {
                        return (
                          <div key={`${item}-${breakdownIdx}`} className="text-sm text-muted-foreground">
                            {item}
                          </div>
                        )
                      }

                      return (
                        <div key={`${item.label}-${breakdownIdx}`} className="flex items-center justify-between gap-3 text-sm">
                          <span className="text-muted-foreground">{item.label}</span>
                          <span className="font-medium text-foreground">
                            {item.cost.toLocaleString()} Joules · {item.percentage}%
                          </span>
                        </div>
                      )
                    })}
                  </div>
                  {sections.budget.note && (
                    <p className="mt-3 text-xs text-muted-foreground">
                      {sections.budget.note}
                    </p>
                  )}
                </div>
              )}
              
              {/* AI vs Human Split */}
              {sections.aiHumanSplit && (
                <AICollaborationSection split={sections.aiHumanSplit} />
              )}
              
              {/* Applicant Forecast */}
              {sections.applicants && (
                <div className="flex flex-col gap-3 rounded-lg bg-foreground/[0.03] p-3 sm:flex-row sm:items-center sm:gap-4">
                  <div className="flex-1">
                    <span className="text-xs text-muted-foreground uppercase block mb-1">Applicant Limit</span>
                    <span className="text-lg font-semibold text-foreground flex items-center gap-1.5">
                      <Users size={16} className="text-indigo-400" />
                      {sections.applicants.max} freelancers
                    </span>
                  </div>
                </div>
              )}
              
              {/* Timeline */}
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Timer size={14} className="text-indigo-400" />
                <span>Timeline: <span className="text-foreground font-medium">{sections.timeline}</span></span>
              </div>
            </div>
          )
        }
        
        return null; // fallback for unseen component types
      })}

      {/* 3b. Follow-up question — rendered AFTER the data card, not before it */}
      {followUp && (
        <div className="text-foreground text-[15px] leading-relaxed relative break-words">
          {renderMarkdown(followUp, undefined, undefined, undefined, false, false, true)}
        </div>
      )}

      {/* 4. Flags (Warnings/Scope Creep) */}
      {payload.flags?.map(flag => (
        <div key={flag.id} className="bg-red-500/10 border border-red-500/20 p-3 rounded-xl flex gap-3 shadow-inner">
           <AlertCircle className="text-red-400 shrink-0 mt-0.5" size={16} />
           <div>
             <div className="text-sm font-bold text-red-200">{flag.title}</div>
             <div className="text-xs text-red-300/80 mt-0.5">{flag.detail}</div>
           </div>
        </div>
      ))}

      {/* 5. Actions — only rendered for the latest bot message.
           Old messages keep their action buttons hidden to prevent stale phase-corrupting clicks. */}
      {payload.actions && !shouldHideBudgetSelectionActions && isLatestMessage && (
        <ActionGroupUI
          primary={payload.actions.primary}
          secondary={payload.actions.secondary}
          isReadOnlySession={isReadOnlySession}
          isPublishing={isPublishing}
          isSaving={isSaving}
          onPublish={onPublish}
          sendMessage={sendMessage}
        />
      )}

      {/* 5b. Persistent Publish / Save Draft — always shown when a bounty draft is visible
           in the latest message, regardless of whether payload.actions is present.          */}
      {isLatestMessage && !isDraftEditMode && !isReadOnlySession &&
        !shouldHideBudgetSelectionActions &&
        payload.components?.some((c) => c.type === 'BOUNTY_CARD') &&
        !payload.actions?.primary?.some((b) => b.action.type === 'PUBLISH') && (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 mt-2">
          <button
            onClick={() => onPublish?.()}
            disabled={isPublishing || isSaving}
            className="w-full bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white py-2.5 px-4 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-colors shadow-sm disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
          >
            {isPublishing ? <Loader2 size={14} className="spin-animation" /> : <Rocket size={16} />}
            {isPublishing ? 'Publishing...' : 'Publish Bounty'}
          </button>
          <button
            onClick={() => handleAction({ type: 'SAVE_DRAFT' })}
            disabled={isPublishing || isSaving}
            className="w-full bg-foreground/[0.05] hover:bg-foreground/[0.1] active:bg-foreground/[0.15] text-foreground border border-border py-2.5 px-4 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
          >
            {isSaving ? <Loader2 size={14} className="spin-animation" /> : <Save size={16} />}
            {isSaving ? 'Saving...' : 'Save Draft'}
          </button>
        </div>
      )}
    </div>
  )
}
