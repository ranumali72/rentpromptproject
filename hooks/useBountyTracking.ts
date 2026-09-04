'use client'

/**
 * useBountyTracking
 *
 * Unified client-side tracking hook for all Bounty user interactions.
 * Fires to THREE destinations simultaneously — all fire-and-forget, never throw:
 *
 *  1. PostHog — structured event (UPPER_SNAKE) for funnels / retention / replay
 *  2. Microsoft Clarity — custom tag (key/value) + custom event for session heatmaps
 *  3. Google Tag Manager — dataLayer.push() for GA4 / GTM custom triggers
 *
 * NOTE: this hook calls `phCapture` directly (the PostHog-only leg) instead of
 * the central `track()` dispatcher ON PURPOSE — it keeps its own bespoke Clarity
 * tags (claritySet) and lowercase GTM event names that existing GTM/GA4 triggers
 * depend on. Routing through `track()` would rename + double-fire those, so we
 * only add the PostHog destination here and leave Clarity/GTM exactly as-is.
 *
 * Usage:
 *   const tracking = useBountyTracking()
 *   tracking.bountyViewed({ bountyId: 'abc', bountyTitle: 'Build a landing page' })
 */

import { useCallback } from 'react'
import { phCapture, phIdentify } from '@/lib/posthog'
import { getConsent } from '@/lib/consent/store'

// ── Clarity helpers ───────────────────────────────────────────────────────────
// Clarity is loaded globally in layout.tsx. TypeScript doesn't know about it.

declare global {
  interface Window {
    clarity?: (method: 'set' | 'event' | 'identify', ...args: any[]) => void
    dataLayer?: any[]
  }
}

function claritySet(key: string, value: string): void {
  try { window.clarity?.('set', key, value) } catch {}
}

function clarityEvent(name: string): void {
  try { window.clarity?.('event', name) } catch {}
}

function clarityIdentify(userId: string): void {
  try { window.clarity?.('identify', userId) } catch {}
}

// ── GTM / dataLayer helper ────────────────────────────────────────────────────

function gtmPush(event: string, props: Record<string, string | number | boolean | undefined>): void {
  try {
    if (typeof window === 'undefined') return

    const consent = getConsent()
    if (!consent.analytics && !consent.marketing) return
    window.dataLayer = window.dataLayer ?? []
    window.dataLayer.push({ event, ...props })
  } catch {}
}

// ── Payload type for each event ───────────────────────────────────────────────

export interface BountyViewedPayload {
  bountyId: string
  bountySlug?: string
  bountyTitle?: string
  bountyStatus?: string
  estimatedPrice?: number
  isOwner?: boolean
  source?: string
}

export interface BountyAppliedPayload {
  bountyId: string
  bountySlug?: string
  bountyTitle?: string
  estimatedPrice?: number
}

export interface BountyApplicantDecisionPayload {
  bountyId: string
  applicantUserId: string
  decision: 'approved' | 'rejected'
}

export interface BountySubmissionPayload {
  bountyId: string
  bountyTitle?: string
  submissionIndex?: number
}

export interface BountySubmissionDecisionPayload {
  bountyId: string
  decision: 'accepted' | 'rejected'
}

export interface BountyRewardPayload {
  bountyId: string
  bountyTitle?: string
  winnerCount: number
  totalJoules: number
  releasedBy: 'owner' | 'admin'
  // Phased releases only — absent on single-phase and legacy bounties.
  phaseNumber?: number
  totalPhases?: number
  isFinalPhase?: boolean
}

export interface BountyEscalatedPayload {
  bountyId: string
  bountyTitle?: string
  bountyStatus?: string
  phaseNumber?: number
}

export interface BountyAgentSessionPayload {
  bountyId?: string
  sessionId?: string
  isGuest: boolean
  tokensUsed?: number
  messagesExchanged?: number
  endedReason?: 'published' | 'saved' | 'abandoned' | 'expired'
  conversationPhase?: string
}

export interface BountyPackagePurchasedPayload {
  sessionsPurchased: number
  costJoules: number
}

// ── Hook ──────────────────────────────────────────────────────────────────────

export function useBountyTracking() {
  // ── BOUNTY_VIEWED ────────────────────────────────────────────────────────────
  const bountyViewed = useCallback((p: BountyViewedPayload) => {
    phCapture('BOUNTY_VIEWED', {
      bounty_id: p.bountyId,
      bounty_slug: p.bountySlug,
      bounty_title: p.bountyTitle,
      bounty_status: p.bountyStatus,
      estimated_price: p.estimatedPrice,
      is_owner: p.isOwner,
      source: p.source,
    })
    claritySet('bounty_id', p.bountyId)
    if (p.bountyTitle) claritySet('bounty_title', p.bountyTitle)
    clarityEvent('bounty_viewed')
    gtmPush('bounty_viewed', {
      bounty_id: p.bountyId,
      bounty_title: p.bountyTitle ?? '',
      bounty_status: p.bountyStatus ?? '',
      estimated_price: p.estimatedPrice,
    })
  }, [])

  // ── BOUNTY_APPLIED ───────────────────────────────────────────────────────────
  const bountyApplied = useCallback((p: BountyAppliedPayload) => {
    phCapture('BOUNTY_APPLIED', {
      bounty_id: p.bountyId,
      bounty_slug: p.bountySlug,
      bounty_title: p.bountyTitle,
      estimated_price: p.estimatedPrice,
    })
    claritySet('bounty_id', p.bountyId)
    clarityEvent('bounty_applied')
    gtmPush('bounty_applied', {
      bounty_id: p.bountyId,
      bounty_title: p.bountyTitle ?? '',
      estimated_price: p.estimatedPrice ?? 0,
    })
  }, [])

  // ── BOUNTY_APPLICANT_APPROVED / REJECTED ─────────────────────────────────────
  const applicantDecision = useCallback((p: BountyApplicantDecisionPayload) => {
    const event = p.decision === 'approved' ? 'BOUNTY_APPLICANT_APPROVED' : 'BOUNTY_APPLICANT_REJECTED'
    phCapture(event, {
      bounty_id: p.bountyId,
      applicant_user_id: p.applicantUserId,
      decision: p.decision,
    })
    clarityEvent(`applicant_${p.decision}`)
    gtmPush(`bounty_applicant_${p.decision}`, {
      bounty_id: p.bountyId,
      applicant_user_id: p.applicantUserId,
    })
  }, [])

  // ── BOUNTY_SUBMISSION_CREATED ────────────────────────────────────────────────
  const submissionCreated = useCallback((p: BountySubmissionPayload) => {
    phCapture('BOUNTY_SUBMISSION_CREATED', {
      bounty_id: p.bountyId,
      bounty_title: p.bountyTitle,
      submission_index: p.submissionIndex,
      max_submissions: 3,
    })
    claritySet('bounty_id', p.bountyId)
    clarityEvent('bounty_submission_created')
    gtmPush('bounty_submission_created', {
      bounty_id: p.bountyId,
      submission_index: p.submissionIndex ?? 1,
    })
  }, [])

  // ── BOUNTY_SUBMISSION_ACCEPTED / REJECTED ────────────────────────────────────
  const submissionDecision = useCallback((p: BountySubmissionDecisionPayload) => {
    const event = p.decision === 'accepted' ? 'BOUNTY_SUBMISSION_ACCEPTED' : 'BOUNTY_SUBMISSION_REJECTED'
    phCapture(event, { bounty_id: p.bountyId, decision: p.decision })
    clarityEvent(`submission_${p.decision}`)
    gtmPush(`bounty_submission_${p.decision}`, { bounty_id: p.bountyId })
  }, [])

  // ── BOUNTY_REWARD_DISTRIBUTED ────────────────────────────────────────────────
  const rewardDistributed = useCallback((p: BountyRewardPayload) => {
    phCapture('BOUNTY_REWARD_DISTRIBUTED', {
      bounty_id: p.bountyId,
      bounty_title: p.bountyTitle,
      winner_count: p.winnerCount,
      total_joules_distributed: p.totalJoules,
      released_by: p.releasedBy,
      phase_number: p.phaseNumber,
      total_phases: p.totalPhases,
      is_final_phase: p.isFinalPhase,
      is_phased: typeof p.phaseNumber === 'number',
    })
    clarityEvent('bounty_reward_distributed')
    if (typeof p.phaseNumber === 'number') {
      claritySet('bounty_release_phase', `${p.phaseNumber}/${p.totalPhases ?? '?'}`)
    }
    gtmPush('bounty_reward_distributed', {
      bounty_id: p.bountyId,
      winner_count: p.winnerCount,
      total_joules_distributed: p.totalJoules,
      released_by: p.releasedBy,
      phase_number: p.phaseNumber,
      total_phases: p.totalPhases,
      is_final_phase: p.isFinalPhase,
    })
  }, [])

  // ── BOUNTY_ESCALATED ─────────────────────────────────────────────────────────
  const bountyEscalated = useCallback((p: BountyEscalatedPayload) => {
    phCapture('BOUNTY_ESCALATED', {
      bounty_id: p.bountyId,
      bounty_title: p.bountyTitle,
      bounty_status: p.bountyStatus,
      phase_number: p.phaseNumber,
    })
    claritySet('bounty_id', p.bountyId)
    clarityEvent('bounty_escalated')
    gtmPush('bounty_escalated', {
      bounty_id: p.bountyId,
      bounty_status: p.bountyStatus ?? '',
      phase_number: p.phaseNumber,
    })
  }, [])

  // ── BOUNTY_AGENT_SESSION (started / published / abandoned) ───────────────────
  const agentSessionStarted = useCallback((p: BountyAgentSessionPayload) => {
    phCapture('BOUNTY_AGENT_SESSION_STARTED', {
      bounty_id: p.bountyId,
      session_id: p.sessionId,
      is_guest: p.isGuest,
    })
    claritySet('bounty_agent_user_type', p.isGuest ? 'guest' : 'logged_in')
    clarityEvent('bounty_agent_session_started')
    gtmPush('bounty_agent_session_started', { is_guest: p.isGuest })
  }, [])

  const agentSessionPublished = useCallback((p: BountyAgentSessionPayload) => {
    phCapture('BOUNTY_AGENT_SESSION_PUBLISHED', {
      bounty_id: p.bountyId,
      session_id: p.sessionId,
      is_guest: p.isGuest,
      tokens_used: p.tokensUsed,
      messages_exchanged: p.messagesExchanged,
      ended_reason: 'published',
    })
    clarityEvent('bounty_agent_published')
    gtmPush('bounty_agent_session_published', {
      is_guest: p.isGuest,
      tokens_used: p.tokensUsed ?? 0,
    })
  }, [])

  const agentSessionAbandoned = useCallback((p: BountyAgentSessionPayload) => {
    phCapture('BOUNTY_AGENT_SESSION_ABANDONED', {
      bounty_id: p.bountyId,
      session_id: p.sessionId,
      is_guest: p.isGuest,
      ended_reason: p.endedReason,
      conversation_phase: p.conversationPhase,
    })
    clarityEvent('bounty_agent_abandoned')
    gtmPush('bounty_agent_session_abandoned', {
      is_guest: p.isGuest,
      ended_reason: p.endedReason ?? 'abandoned',
    })
  }, [])

  // ── BOUNTY_PACKAGE_PURCHASED ─────────────────────────────────────────────────
  const packagePurchased = useCallback((p: BountyPackagePurchasedPayload) => {
    phCapture('BOUNTY_PACKAGE_PURCHASED', {
      sessions_purchased: p.sessionsPurchased,
      cost_joules: p.costJoules,
      service_type: 'bounty',
    })
    clarityEvent('bounty_package_purchased')
    gtmPush('bounty_package_purchased', {
      sessions_purchased: p.sessionsPurchased,
      cost_joules: p.costJoules,
    })
  }, [])

  // ── BOUNTY_LIST_VIEWED ───────────────────────────────────────────────────────
  // NOT sent to PostHog — it's redundant with the BOUNTIES_PAGE_VIEWED page event.
  // Kept only as Clarity/GTM signals (separate systems) so existing triggers work.
  const bountyListViewed = useCallback((p: { category?: string; status?: string; sortBy?: string } = {}) => {
    clarityEvent('bounty_list_viewed')
    gtmPush('bounty_list_viewed', { category: p.category ?? 'all', status: p.status ?? 'all' })
  }, [])

  // ── BOUNTY_FILTERED ──────────────────────────────────────────────────────────
  // NOT sent to PostHog — low-signal/high-volume list filtering noise. Kept as
  // Clarity/GTM only.
  const bountyFiltered = useCallback((p: { category?: string; status?: string; sortBy?: string; searchQuery?: string }) => {
    clarityEvent('bounty_filtered')
    gtmPush('bounty_filtered', { category: p.category ?? 'all', status: p.status ?? 'all', sort_by: p.sortBy ?? 'posting_date' })
  }, [])

  // ── User identification (call after login) ────────────────────────────────────
  const identifyUser = useCallback((userId: string) => {
    phIdentify(userId)
    clarityIdentify(userId)
  }, [])

  return {
    bountyViewed,
    bountyApplied,
    applicantDecision,
    submissionCreated,
    submissionDecision,
    rewardDistributed,
    bountyEscalated,
    agentSessionStarted,
    agentSessionPublished,
    agentSessionAbandoned,
    packagePurchased,
    identifyUser,
    bountyListViewed,
    bountyFiltered,
  }
}
