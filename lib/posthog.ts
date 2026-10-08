'use client'

/**
 * Client-side PostHog wrapper.
 *
 * 🔑 PostHog is initialised by <PostHogProvider> ONLY when SERVER_ENV === 'prod'
 *    AND analytics consent has been granted (lib/consent/store.ts) — both
 *    gates live in PostHogProvider.tsx itself, not here.
 *    Until init runs, `_ready` is false and every helper below is a silent no-op,
 *    so these functions are always safe to import and call from anywhere.
 *
 * All helpers are fire-and-forget — they never throw.
 */

import posthog from 'posthog-js'

let _ready = false

/**
 * Query parameters that carry a credential: the email unsubscribe/preferences token (`t`, never expires and can change a
 * user's email settings), OAuth codes and access tokens. They must never reach analytics, whatever page they are on.
 */
const SECRET_PARAMS = ['t', 'token', 'access_token', 'code']
const URL_PROPERTIES = ['$current_url', '$referrer', '$initial_current_url', '$initial_referrer']

export function stripSecretParams(url: unknown): unknown {
  if (typeof url !== 'string' || !url.includes('?')) return url
  try {
    const u = new URL(url, typeof window !== 'undefined' ? window.location.origin : 'https://localhost')
    let changed = false
    for (const p of SECRET_PARAMS) {
      if (u.searchParams.has(p)) {
        u.searchParams.delete(p)
        changed = true
      }
    }
    return changed ? u.toString() : url
  } catch {
    return url
  }
}

/** Initialise the browser SDK. Idempotent. Called once by PostHogProvider. */
export function initPostHog(key: string, host: string): void {
  if (_ready || typeof window === 'undefined' || !key) return

  posthog.init(key, {
    api_host: host,

    ui_host: 'https://us.posthog.com',
    // $pageview is fired MANUALLY on each App-Router navigation (see
    // PostHogProvider) so SPA route changes are captured accurately without
    // double-counting — hence the auto-capture is off. $pageview powers PostHog
    // Web Analytics; $pageleave (auto) gives it accurate bounce/session metrics.
    // We ALSO emit clearly-named *_PAGE_VIEWED events for readable funnels.
    capture_pageview: false,
    capture_pageleave: true,
    // Autocapture OFF — it floods the stream with noise ("clicked svg",
    // "clicked span", random div clicks). We instead emit explicit, named events
    // (PRICING_VIEWED, GENERATE_CLICKED, CHECKOUT_STARTED, …) at the places that
    // matter, plus $pageview/$pageleave for navigation. Cleaner, intentional data.
    autocapture: false,
    // Also stop capturing rage/dead-click "heatmap" autocapture events.
    capture_heatmaps: false,
    // Session replay: still records sessions for UX debugging (not event noise).
    disable_session_recording: false,
    session_recording: {
      maskAllInputs: true, // never record what users type into inputs (PII safety)
    },
    // Only build person profiles for identified (logged-in) users — anonymous
    // traffic is still tracked but doesn't create a person per visitor.
    person_profiles: 'identified_only',
    // Capture Core Web Vitals (LCP / INP / CLS / FCP) as $web_vitals events.
    // These are the real-user performance signals Google ranks on and the single
    // best leading indicator of bounce (slow pages → users leave). We deliberately
    // leave network_timing OFF — only the high-signal vitals, no request-level noise.
    capture_performance: {
      web_vitals: true,
    },
    // Last stop before anything leaves the browser: strip link credentials from every URL property, and never send replay
    // snapshots of the unsubscribe page (a recording keeps the page's full URL, token included).
    before_send: (event) => {
      if (!event) return event
      if (event.event === '$snapshot' && typeof window !== 'undefined' && window.location.pathname.startsWith('/unsubscribe')) return null
      const props = event.properties as Record<string, unknown> | undefined
      if (props) for (const k of URL_PROPERTIES) if (k in props) props[k] = stripSecretParams(props[k])
      return event
    },
  })

  _ready = true
}

/** True once initPostHog() has run (i.e. we're in production with a key). */
export function isPostHogReady(): boolean {
  return _ready && typeof window !== 'undefined'
}

type Props = Record<string, string | number | boolean | undefined | null>

/** Fire a custom event. No-op until PostHog is initialised. */
export function phCapture(event: string, props?: Props): void {
  if (!isPostHogReady()) return
  try {
    posthog.capture(event, props as Record<string, any>)
  } catch {
    /* never break the UI */
  }
}

/** Tie subsequent events to a user + set person properties. Call after login. */
export function phIdentify(userId: string, props?: Props): void {
  if (!isPostHogReady() || !userId) return
  try {
    posthog.identify(userId, props as Record<string, any>)
  } catch {
    /* ignore */
  }
}

/** Break the link between this browser and the user. Call on logout. */
export function phReset(): void {
  if (!isPostHogReady()) return
  try {
    posthog.reset()
  } catch {
    /* ignore */
  }
}

/**
 * Non-actionable exceptions injected by browser extensions / antivirus content
 * scripts and the like. These never originate from our code (they don't appear
 * anywhere in the bundle), can't be fixed by us, and only pollute Error
 * Tracking — so we drop them before they're sent. Match on the error message.
 *
 *  - "Object Not Found Matching Id…, MethodName:update, ParamCount:N" — a native
 *    JS-to-native bridge throw from an injected extension (the wording isn't
 *    produced by any JS engine/library). It bubbles to window.onerror and gets
 *    mis-attributed to our global handler's stack frame.
 *  - "ResizeObserver loop…" — benign browser notice, not a real error.
 *  - chrome-extension:// / moz-extension:// — anything thrown from an extension URL.
 */
const NON_ACTIONABLE_ERROR_PATTERNS: RegExp[] = [
  /Object Not Found Matching Id/i,
  /ResizeObserver loop (limit exceeded|completed with undelivered notifications)/i,
  /(chrome|moz)-extension:\/\//i,
]

function isNonActionableError(message: string): boolean {
  return NON_ACTIONABLE_ERROR_PATTERNS.some((re) => re.test(message))
}

/** Send a client-side exception to PostHog Error Tracking. */
export function phCaptureException(error: unknown, props?: Props): void {
  if (!isPostHogReady()) return
  try {
    const err = error instanceof Error ? error : new Error(String(error))
    // Drop noise from browser extensions / third-party injected scripts — these
    // aren't our bugs and only clutter Error Tracking.
    if (isNonActionableError(err.message)) return
    posthog.captureException(err, props as Record<string, any>)
  } catch {
    /* ignore */
  }
}

/** Direct access to the raw client for advanced use (feature flags, groups…). */
export function getPostHog() {
  return posthog
}
