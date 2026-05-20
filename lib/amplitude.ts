'use client'

import * as amplitude from '@amplitude/analytics-browser'

// Events route through /api/analytics/collect (server-side proxy).
// The proxy reads SERVER_ENV and decides whether to forward to Amplitude.
// No env check here — client-side code cannot read non-NEXT_PUBLIC_ vars.
const PROXY_ENDPOINT = '/api/analytics/collect'

let _initialized = false

const SESSION_KEY = '_amp_session_v1'

export function initAmplitude(): void {
  if (_initialized || typeof window === 'undefined') return

  try {
    amplitude.init('amplitude-proxy', {
      autocapture: false,
      serverUrl: PROXY_ENDPOINT,
      // Prevent SDK from fetching remote config from Amplitude with fake key
      fetchRemoteConfig: false,
    })
    _initialized = true
  } catch (err) {
    console.error('[Amplitude] init failed:', err)
  }
}

export function isReady(): boolean {
  return _initialized && typeof window !== 'undefined'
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
  if (typeof sessionStorage !== 'undefined') {
    sessionStorage.removeItem(SESSION_KEY)
  }
}
