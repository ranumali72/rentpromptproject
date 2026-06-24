'use client'

/**
 * Client-side PostHog wrapper.
 *
 * 🔑 PostHog is initialised by <PostHogProvider> ONLY when SERVER_ENV === 'prod'
 *    (the provider is conditionally mounted in app/layout.tsx — the single gate).
 *    Until init runs, `_ready` is false and every helper below is a silent no-op,
 *    so these functions are always safe to import and call from anywhere.
 *
 * All helpers are fire-and-forget — they never throw.
 */

import posthog from 'posthog-js'

let _ready = false

/** Initialise the browser SDK. Idempotent. Called once by PostHogProvider. */
export function initPostHog(key: string, host: string): void {
  if (_ready || typeof window === 'undefined' || !key) return

  posthog.init(key, {
    api_host: host,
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

/** Send a client-side exception to PostHog Error Tracking. */
export function phCaptureException(error: unknown, props?: Props): void {
  if (!isPostHogReady()) return
  try {
    const err = error instanceof Error ? error : new Error(String(error))
    posthog.captureException(err, props as Record<string, any>)
  } catch {
    /* ignore */
  }
}

/** Direct access to the raw client for advanced use (feature flags, groups…). */
export function getPostHog() {
  return posthog
}
