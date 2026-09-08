// Analytics events are queued and flushed in batches via sendBeacon
// to never block the gameplay thread.

import { getConsent } from './consent/store'

const SESSION_ID =
  typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2)

export type GameEventName =
  // v1 events
  | 'GAME_STARTED'
  | 'ROUND_COMPLETED'
  | 'TRIAL_PLAY_CONSUMED'
  | 'SOFT_HOOK_SHOWN'
  | 'URGENCY_NUDGE_SHOWN'
  | 'PAYWALL_SHOWN'
  | 'PAYWALL_CTA_CLICKED'
  | 'SIGNUP_INITIATED'
  | 'SIGNUP_COMPLETED'
  | 'GUEST_TRIAL_SYNCED'
  | 'PREMIUM_FLOW_INITIATED'
  | 'PREMIUM_ACTIVATED'
  | 'TRIAL_EXHAUSTED'
  | 'SESSION_ABANDONED'
  // v2 events
  | 'PLAN_CARD_VIEWED'
  | 'PLAN_SELECTED'
  | 'PLAN_PURCHASED'
  | 'PAID_TRIAL_CONSUMED'
  | 'BOOST_EARNING_APPLIED'
  | 'TRIAL_SYNC_CONFLICT'
  | 'PERFORMANCE_SLOW_LOAD'
  // Guest checkout — already used at runtime by SayWhatYouSeeLanding.tsx and
  // PromptDebuggerLanding.tsx, only ever missing from this type until now.
  | 'GUEST_CHECKOUT_INITIATED'
  | 'GUEST_CHECKOUT_COMPLETED'

interface EventPayload {
  event: GameEventName
  sessionId: string
  gameName: string
  userId: string | null
  guestToken: string | null
  timestamp: string
  [key: string]: unknown
}

// In-memory queue — flushed every 5s via sendBeacon
let _queue: EventPayload[] = []
let _flushTimer: ReturnType<typeof setInterval> | null = null

function flush() {
  if (typeof window === 'undefined' || _queue.length === 0) return
  const batch = _queue.splice(0)


  const w = window as any
  if (typeof w.gtag === 'function' && getConsent().analytics) {
    batch.forEach(e => w.gtag('event', e.event, e))
  }
  if (w.mixpanel?.track) {
    batch.forEach(e => w.mixpanel.track(e.event, e))
  }

  // sendBeacon for custom endpoint — fire and forget, survives page unload
  if (typeof navigator.sendBeacon === 'function') {
    try {
      navigator.sendBeacon('/api/analytics/game-events', JSON.stringify(batch))
    } catch {}
  }
}

function ensureFlushTimer() {
  if (typeof window === 'undefined' || _flushTimer) return
  _flushTimer = setInterval(flush, 5000)
  window.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush()
  })
  window.addEventListener('pagehide', flush)
}

// Auto-detect slow load (> 2s to first interaction)
let _loadStart: number | null = null
export function markGameLoadStart() {
  _loadStart = Date.now()
}
export function markGameFirstInteraction(params: { userId?: string | null; guestToken?: string | null }) {
  if (!_loadStart) return
  const ms = Date.now() - _loadStart
  _loadStart = null
  if (ms > 2000) {
    emitGameEvent('PERFORMANCE_SLOW_LOAD', { ...params, loadTimeMs: ms })
  }
}

export function emitGameEvent(event: GameEventName, params: { userId?: string | null; guestToken?: string | null; [key: string]: unknown } = {}) {
  ensureFlushTimer()

  const payload: EventPayload = {
    event,
    sessionId: SESSION_ID,
    gameName: 'say-what-you-see',
    userId: params.userId ?? null,
    guestToken: params.guestToken ?? null,
    timestamp: new Date().toISOString(),
    ...params,
  }

  _queue.push(payload)

  if (process.env.NODE_ENV === 'development') {
    console.log('[GameAnalytics]', event, payload)
  }

  // High-priority events flush immediately
  const IMMEDIATE: GameEventName[] = ['PAYWALL_SHOWN', 'TRIAL_EXHAUSTED', 'PLAN_PURCHASED', 'PREMIUM_ACTIVATED']
  if (IMMEDIATE.includes(event)) flush()
}
