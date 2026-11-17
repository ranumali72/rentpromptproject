'use client'

/**
 * Browser wiring for the activity tracker (./tracker.ts) and its public API.
 *
 * `trackActivity(type, meta?)` is the one call components use for activity events that the central analytics hub
 * (lib/analytics.ts `track()`) does not already forward. It is a silent no-op without analytics consent, on the server,
 * under automation, or when NEXT_PUBLIC_ACTIVITY_TRACKING=off — and it never throws.
 */
import { getConsent } from '../consent/store'
import { COOKIE_POLICY_VERSION } from '../consent/types'
import { sanitizeClientMeta } from './catalog.client'
import type { ClientActivityType } from './catalog.client'
import { normalizePath } from './normalize'
import { campaignKey, clearSession, deriveSessionStart, touchSession } from './session'
import { createTracker } from './tracker'
import type { Tracker } from './tracker'

const BEACON_URL = `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL || 'http://localhost:3001'}/api/activity/track`
const CONTENT_TYPE = 'text/plain;charset=UTF-8' // CORS-safelisted: no preflight, and what sendBeacon sends for a text Blob

async function send(body: string, mode: 'fetch' | 'beacon'): Promise<boolean> {
  try {
    if (mode === 'beacon' && navigator.sendBeacon?.(BEACON_URL, new Blob([body], { type: CONTENT_TYPE }))) return true
    const res = await fetch(BEACON_URL, { method: 'POST', credentials: 'include', keepalive: true, headers: { 'Content-Type': CONTENT_TYPE }, body })
    return res.status < 500 // 4xx (consent, rate limit, validation) will not improve on retry
  } catch {
    return false
  }
}

let tracker: Tracker | null = null
let landed = false

/** Shared tracker instance (browser only). */
export function getActivityTracker(): Tracker {
  if (tracker) return tracker
  tracker = createTracker({
    now: () => Date.now(),
    uuid: () => crypto.randomUUID(),
    hasConsent: () => getConsent().analytics,
    disabled: () =>
      process.env.NEXT_PUBLIC_ACTIVITY_TRACKING === 'off' ||
      (navigator.webdriver === true && process.env.NEXT_PUBLIC_ACTIVITY_ALLOW_AUTOMATION !== '1'),
    consentVersion: COOKIE_POLICY_VERSION,
    ctx: () => ({
      tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
      app: window.matchMedia?.('(display-mode: standalone)').matches ? 'pwa' : 'web',
    }),
    touchSession: (opts) => touchSession(Date.now(), opts?.campaign),
    campaign: () => campaignKey(location.search),
    clearSession,
    sessionStartMeta: () => {
      // Only the page load that started the visit has a meaningful document.referrer; a session that rotates later in a
      // single-page visit began on our own site.
      const referrer = landed ? location.origin : document.referrer
      landed = true
      return deriveSessionStart({ referrer, ownHost: location.hostname, search: location.search, landingRoute: normalizePath(location.pathname)?.route })
    },
    currentPath: () => normalizePath(location.pathname)?.path,
    sanitize: sanitizeClientMeta,
    send,
    setTimer: (fn, ms) => setTimeout(fn, ms),
    clearTimer: (handle) => clearTimeout(handle as ReturnType<typeof setTimeout>),
  })
  return tracker
}

let checkpointHandler: (() => void) | null = null

/** Registered by <ActivityTracker/>: reports the current page view so far and sends the queue. */
export function setActivityCheckpoint(handler: (() => void) | null): void {
  checkpointHandler = handler
}

/**
 * Call right BEFORE a login, signup or logout request is sent. Reports the page view so far and ships the queue while
 * the browser still carries the old identity, so what a visitor did before signing in stays theirs (guest) and what an
 * account did before signing out stays the account's. Never throws.
 */
export function activityCheckpoint(): void {
  if (typeof window === 'undefined') return
  try {
    checkpointHandler?.()
  } catch {
    /* never break auth */
  }
}

export function trackActivity(type: ClientActivityType, meta?: Record<string, unknown>): void {
  if (typeof window === 'undefined') return
  try {
    getActivityTracker().track(type, meta)
  } catch {
    /* never break the UI */
  }
}
