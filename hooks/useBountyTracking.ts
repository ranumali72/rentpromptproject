'use client'

/**
 * useBountyTracking
 *
 * Unified client-side tracking hook for all Bounty user interactions.
 * Fires to two destinations simultaneously — all fire-and-forget, never throw:
 *
 *  1. Microsoft Clarity — custom tag (key/value) + custom event for session heatmaps
 *  2. Google Tag Manager — dataLayer.push() for GA4 / GTM custom triggers
 *
 * Usage:
 *   const tracking = useBountyTracking()
 *   tracking.bountyViewed({ bountyId: 'abc', bountyTitle: 'Build a landing page' })
 */

import { useCallback } from 'react'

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
    if (typeof window !== 'undefined') {
      window.dataLayer = window.dataLayer ?? []
      window.dataLayer.push({ event, ...props })
    }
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
}

export interface BountyEscalatedPayload {
  bountyId: string
  bountyTitle?: string
  bountyStatus?: string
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
    clarityEvent(`applicant_${p.decision}`)
    gtmPush(`bounty_applicant_${p.decision}`, {
      bounty_id: p.bountyId,
      applicant_user_id: p.applicantUserId,
    })
  }, [])

  // ── BOUNTY_SUBMISSION_CREATED ────────────────────────────────────────────────
  const submissionCreated = useCallback((p: BountySubmissionPayload) => {
    claritySet('bounty_id', p.bountyId)
    clarityEvent('bounty_submission_created')
    gtmPush('bounty_submission_created', {
      bounty_id: p.bountyId,
      submission_index: p.submissionIndex ?? 1,
    })
  }, [])

  // ── BOUNTY_SUBMISSION_ACCEPTED / REJECTED ────────────────────────────────────
  const submissionDecision = useCallback((p: BountySubmissionDecisionPayload) => {
    clarityEvent(`submission_${p.decision}`)
    gtmPush(`bounty_submission_${p.decision}`, { bounty_id: p.bountyId })
  }, [])

  // ── BOUNTY_REWARD_DISTRIBUTED ────────────────────────────────────────────────
  const rewardDistributed = useCallback((p: BountyRewardPayload) => {
    clarityEvent('bounty_reward_distributed')
    gtmPush('bounty_reward_distributed', {
      bounty_id: p.bountyId,
      winner_count: p.winnerCount,
      total_joules_distributed: p.totalJoules,
      released_by: p.releasedBy,
    })
  }, [])

  // ── BOUNTY_ESCALATED ─────────────────────────────────────────────────────────
  const bountyEscalated = useCallback((p: BountyEscalatedPayload) => {
    claritySet('bounty_id', p.bountyId)
    clarityEvent('bounty_escalated')
    gtmPush('bounty_escalated', {
      bounty_id: p.bountyId,
      bounty_status: p.bountyStatus ?? '',
    })
  }, [])

  // ── BOUNTY_AGENT_SESSION (started / published / abandoned) ───────────────────
  const agentSessionStarted = useCallback((p: BountyAgentSessionPayload) => {
    claritySet('bounty_agent_user_type', p.isGuest ? 'guest' : 'logged_in')
    clarityEvent('bounty_agent_session_started')
    gtmPush('bounty_agent_session_started', { is_guest: p.isGuest })
  }, [])

  const agentSessionPublished = useCallback((p: BountyAgentSessionPayload) => {
    clarityEvent('bounty_agent_published')
    gtmPush('bounty_agent_session_published', {
      is_guest: p.isGuest,
      tokens_used: p.tokensUsed ?? 0,
    })
  }, [])

  const agentSessionAbandoned = useCallback((p: BountyAgentSessionPayload) => {
    clarityEvent('bounty_agent_abandoned')
    gtmPush('bounty_agent_session_abandoned', {
      is_guest: p.isGuest,
      ended_reason: p.endedReason ?? 'abandoned',
    })
  }, [])

  // ── BOUNTY_PACKAGE_PURCHASED ─────────────────────────────────────────────────
  const packagePurchased = useCallback((p: BountyPackagePurchasedPayload) => {
    clarityEvent('bounty_package_purchased')
    gtmPush('bounty_package_purchased', {
      sessions_purchased: p.sessionsPurchased,
      cost_joules: p.costJoules,
    })
  }, [])

  // ── BOUNTY_LIST_VIEWED ───────────────────────────────────────────────────────
  const bountyListViewed = useCallback((p: { category?: string; status?: string; sortBy?: string } = {}) => {
    clarityEvent('bounty_list_viewed')
    gtmPush('bounty_list_viewed', { category: p.category ?? 'all', status: p.status ?? 'all' })
  }, [])

  // ── BOUNTY_FILTERED ──────────────────────────────────────────────────────────
  const bountyFiltered = useCallback((p: { category?: string; status?: string; sortBy?: string; searchQuery?: string }) => {
    clarityEvent('bounty_filtered')
    gtmPush('bounty_filtered', { category: p.category ?? 'all', status: p.status ?? 'all', sort_by: p.sortBy ?? 'posting_date' })
  }, [])

  // ── Clarity user identification (call after login) ────────────────────────────
  const identifyUser = useCallback((userId: string) => {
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
