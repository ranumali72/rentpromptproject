'use client'

/**
 * Central client-side analytics dispatcher — the single "one event → many
 * destinations" hub for RentPrompts.
 *
 * `track(event, props)` fans ONE internal event out to every destination:
 *   - PostHog    → source of truth. Always receives the raw internal event name.
 *   - GA4 (gtag) → receives GA's snake_case standard event name when mapped.
 *   - Meta Pixel → receives Meta's standard event name when mapped. Purchases
 *                  pass `opts.eventId` so the browser Pixel deduplicates against
 *                  the server-side CAPI event (same id → one conversion).
 *   - Clarity    → tags the session recording with the event name.
 *   - GTM        → dataLayer.push for custom triggers.
 *
 * Rules:
 *  - Every sink is fire-and-forget and individually guarded — one failing never
 *    blocks the others or the UI.
 *  - Each sink is a silent no-op until its script has loaded (production-only,
 *    gated in app/layout.tsx), so these helpers are always safe to import.
 *  - No PII (email, tokens, card data, raw prompt text) in any props.
 *
 * Do NOT call posthog/gtag/fbq/clarity directly from components — go through
 * `track()` so a single event always reaches every destination consistently.
 */

import { phCapture, phIdentify, phReset } from './posthog'

type Props = Record<string, string | number | boolean | undefined | null>

// ── Event-name maps: internal → destination-native names ──────────────────────
// Only events with a meaningful standard mapping are listed. Everything else
// still reaches PostHog, Clarity and GTM under its raw internal name.

/** Internal event → Meta standard event. Purchases dedup via opts.eventId. */
const META_EVENTS: Record<string, string> = {
  AUTH_SIGNUP_COMPLETED: 'CompleteRegistration',
  CONTACT_FORM_SUBMITTED: 'Lead',
  CHECKOUT_STARTED: 'InitiateCheckout',
  WORKSHOP_CHECKOUT_OPENED: 'InitiateCheckout',
  PRODUCT_PAGE_VIEWED: 'ViewContent',
  COURSE_PAGE_VIEWED: 'ViewContent',
  WORKSHOP_PAGE_VIEWED: 'ViewContent',
  AI_APP_PAGE_VIEWED: 'ViewContent',
  // ── Purchase events — pass opts.eventId (order_id) for CAPI dedup ──
  PAYMENT_SUCCESS: 'Purchase',
  JOULES_PURCHASE_COMPLETED: 'Purchase',
  COURSE_PURCHASE_COMPLETED: 'Purchase',
  WORKSHOP_ENROLLED: 'Purchase',
  PRODUCT_PURCHASED: 'Purchase',
}

/** Internal event → GA4 recommended event name. */
const GA4_EVENTS: Record<string, string> = {
  AUTH_SIGNUP_COMPLETED: 'sign_up',
  AUTH_LOGIN_COMPLETED: 'login',
  CONTACT_FORM_SUBMITTED: 'generate_lead',
  CHECKOUT_STARTED: 'begin_checkout',
  WORKSHOP_CHECKOUT_OPENED: 'begin_checkout',
  PRODUCT_PAGE_VIEWED: 'view_item',
  COURSE_PAGE_VIEWED: 'view_item',
  WORKSHOP_PAGE_VIEWED: 'view_item',
  AI_APP_PAGE_VIEWED: 'view_item',
  PAYMENT_SUCCESS: 'purchase',
  JOULES_PURCHASE_COMPLETED: 'purchase',
  COURSE_PURCHASE_COMPLETED: 'purchase',
  WORKSHOP_ENROLLED: 'purchase',
  PRODUCT_PURCHASED: 'purchase',
}

// ── Helpers ───────────────────────────────────────────────────────────────────

// Defense-in-depth: these keys must NEVER reach any analytics destination, even
// if a caller accidentally passes them. (Our events don't use them today.)
const BLOCKED_KEYS = new Set([
  'password', 'token', 'access_token', 'refresh_token', 'id_token', 'secret',
  'api_key', 'apikey', 'card', 'card_number', 'cvv', 'cvc', 'ssn', 'otp',
  'authorization', 'cookie',
])

/** Drop undefined/null and strip any sensitive (blocklisted) keys. */
function clean(props: Props): Record<string, string | number | boolean> {
  const out: Record<string, string | number | boolean> = {}
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null) continue
    if (BLOCKED_KEYS.has(k.toLowerCase())) continue
    out[k] = v
  }
  return out
}

// Meta standard events that REQUIRE value + currency, or Events Manager flags
// "value and currency parameters are missing" (e.g. CompleteRegistration, the
// homepage Google-One-Tap signup). For these we always send both, defaulting a
// non-commerce event's value to 0.
const META_VALUE_EVENTS = new Set([
  'Purchase',
  'InitiateCheckout',
  'AddToCart',
  'AddPaymentInfo',
  'ViewContent',
  'CompleteRegistration',
  'Lead',
  'Subscribe',
  'StartTrial',
])

/**
 * Build Meta custom_data: map our revenue fields onto `value`, and — for the
 * standard events Meta requires it on — guarantee both `value` and `currency`
 * are present so no event is ever flagged as missing them.
 */
function toMetaParams(
  event: string,
  props: Record<string, string | number | boolean>,
): Record<string, unknown> {
  const p: Record<string, unknown> = { ...props }
  if (p.value == null) {
    if (p.revenue != null) p.value = p.revenue
    else if (p.amount != null) p.value = p.amount
    else if (p.amount_inr != null) p.value = p.amount_inr
  }
  if (META_VALUE_EVENTS.has(event)) {
    if (p.value == null) p.value = 0
    if (p.currency == null) p.currency = 'INR'
  } else if (p.value != null && p.currency == null) {
    p.currency = 'INR'
  }
  return p
}

function toGtag(event: string, props: Record<string, string | number | boolean>): void {
  try {
    ;(window as any).gtag?.('event', event, props)
  } catch {
    /* never break the UI */
  }
}

function toMeta(
  event: string,
  props: Record<string, string | number | boolean>,
  eventId?: string,
): void {
  try {
    const fbq = (window as any).fbq
    if (typeof fbq !== 'function') return
    const params = toMetaParams(event, props)
    if (eventId) fbq('track', event, params, { eventID: eventId })
    else fbq('track', event, params)
  } catch {
    /* ignore */
  }
}

function toClarity(event: string): void {
  try {
    ;(window as any).clarity?.('event', event)
  } catch {
    /* ignore */
  }
}

function toDataLayer(event: string, props: Record<string, string | number | boolean>): void {
  try {
    const w = window as any
    // Only push when GTM has actually loaded (production-only, gated in layout.tsx).
    // On local the GTM container never loads, so we skip rather than create an
    // orphan dataLayer — guarantees GA4/GTM stay fully inert outside production.
    if (!Array.isArray(w.dataLayer)) return
    w.dataLayer.push({ event, ...props })
  } catch {
    /* ignore */
  }
}

// ── Public API ────────────────────────────────────────────────────────────────

export interface TrackOptions {
  /**
   * Deduplication id for Meta. For Purchase events pass the order_id; the
   * server-side CAPI call MUST send the same value as `event_id` so Meta
   * collapses the browser Pixel + server event into a single conversion.
   */
  eventId?: string
}

/**
 * Fire one internal event to every analytics destination.
 * PostHog always receives the raw internal name; GA4/Meta receive their mapped
 * standard names when one exists.
 */
export function track(event: string, props: Props = {}, opts?: TrackOptions): void {
  if (typeof window === 'undefined') return
  const p = clean(props)

  phCapture(event, p) // PostHog — source of truth (raw internal name)
  toClarity(event) // Clarity — session-recording tag
  toDataLayer(event, p) // GTM dataLayer

  const ga = GA4_EVENTS[event]
  if (ga) toGtag(ga, p)

  const meta = META_EVENTS[event]
  if (meta) toMeta(meta, p, opts?.eventId)
}

/** Tie events to a user across PostHog + Clarity. Call after login. */
export function identify(userId: string, props?: Props): void {
  if (!userId || typeof window === 'undefined') return
  phIdentify(userId, props ? clean(props) : undefined)
  try {
    ;(window as any).clarity?.('identify', userId)
  } catch {
    /* ignore */
  }
}

/** Break the user↔browser link across destinations. Call on logout. */
export function reset(): void {
  phReset()
}

/** Set a Clarity custom tag (key/value) so recordings can be filtered. */
export function clarityTag(key: string, value: string): void {
  try {
    ;(window as any).clarity?.('set', key, value)
  } catch {
    /* ignore */
  }
}

export { phCaptureException as captureException } from './posthog'
