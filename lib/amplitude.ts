'use client'

import * as amplitude from '@amplitude/analytics-browser'

// ── API Key ────────────────────────────────────────────────────────────────────
// NEVER hardcode a fallback key here. Set NEXT_PUBLIC_AMPLITUDE_API_KEY in your
// .env / production environment. Missing key → silent no-op (no crashes).
const API_KEY = process.env.NEXT_PUBLIC_AMPLITUDE_API_KEY ?? ''
const IS_PROD = process.env.NEXT_PUBLIC_SERVER_ENV === 'prod'

if (!IS_PROD && API_KEY) {
  console.info('[Amplitude] Non-production environment — events suppressed.')
}

let _initialized = false

// ── Session-start deduplication key ───────────────────────────────────────────
// Prevents SESSION_STARTED from firing on every hard refresh within the same
// browser tab session. Cleared automatically when the tab closes.
const SESSION_KEY = '_amp_session_v1'

export function initAmplitude(): void {
  if (_initialized || !IS_PROD || !API_KEY || typeof window === 'undefined') return

  amplitude.init(API_KEY, { autocapture: false })

  _initialized = true
}

export function isReady(): boolean {
  return _initialized && !!API_KEY && typeof window !== 'undefined'
}

/** Returns true only once per browser tab session (clears on tab close). */
export function isNewBrowserSession(): boolean {
  if (typeof sessionStorage === 'undefined') return false
  if (sessionStorage.getItem(SESSION_KEY)) return false
  sessionStorage.setItem(SESSION_KEY, '1')
  return true
}

/** Best-effort device classification based on user-agent. */
export function getDeviceType(): 'desktop' | 'tablet' | 'mobile' {
  if (typeof navigator === 'undefined') return 'desktop'
  const ua = navigator.userAgent.toLowerCase()
  if (/mobile|android|iphone|ipod|blackberry|windows phone/.test(ua)) return 'mobile'
  if (/tablet|ipad/.test(ua)) return 'tablet'
  return 'desktop'
}

export function trackEvent(event: string, props?: Record<string, string | number | boolean>): void {
  if (!isReady()) return
  if (process.env.NODE_ENV === 'development') {
    console.debug(`[Amplitude] ▶ ${event}`, props)
  }
  amplitude.track(event, props)
}

export function identifyUser(userId: string, props?: Record<string, string | number | boolean>): void {
  if (!isReady()) return
  amplitude.setUserId(userId)
  if (props && Object.keys(props).length > 0) {
    const identifyEvent = new amplitude.Identify()
    Object.entries(props).forEach(([k, v]) => identifyEvent.set(k, v))
    amplitude.identify(identifyEvent)
  }
}

/** Call on logout to clear Amplitude's user identity for the next session. */
export function resetUser(): void {
  if (!isReady()) return
  amplitude.reset()
  // Also clear the session dedup key so SESSION_STARTED fires fresh next time.
  if (typeof sessionStorage !== 'undefined') {
    sessionStorage.removeItem(SESSION_KEY)
  }
}
