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
import { getConsent } from './consent/store'
import { trackActivity } from './activity/client'
import { LEGACY_EVENT_MAP } from './activity/catalog.client'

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
  // GA4's recommended game-event names — lets the Daily Image Challenge funnel
  // show up in GA4's own game reporting, not just as a raw custom event.
  DAILY_CHALLENGE_STARTED: 'level_start',
  DAILY_CHALLENGE_COMPLETED: 'post_score',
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
    // app/layout.tsx's Consent Mode default script defines a `gtag`/`dataLayer`
    // stub unconditionally (that's required — it must run before GTM loads),
    // so `typeof window.gtag === 'function'` is no longer a safe proxy for
    // "the visitor has consented." Check the real consent state explicitly.
    if (!getConsent().analytics) return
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
    // GTM's container is opaque to this codebase (could hold analytics or
    // marketing tags — see ConsentGatedScripts.tsx), so only push once the
    // visitor has granted at least one of those categories. `dataLayer`
    // itself exists unconditionally in prod (Consent Mode's default script),
    // so its mere presence is no longer a safe "GTM has loaded" proxy.
    const consent = getConsent()
    if (!consent.analytics && !consent.marketing) return
    if (!Array.isArray(w.dataLayer)) return
    w.dataLayer.push({ event, ...props })
  } catch {
    /* ignore */
  }
}

/** Mirrors a mapped legacy event into the first-party activity stream (consent-gated there). Never throws. */
function forwardToActivity(event: string, props: Record<string, string | number | boolean>): void {
  try {
    if (!Object.prototype.hasOwnProperty.call(LEGACY_EVENT_MAP, event)) return
    const { type, pick } = LEGACY_EVENT_MAP[event]
    trackActivity(type, pick(props))
  } catch {
    /* never break analytics */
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
  /** Skip the Meta leg only — for callers that fire a richer Pixel event themselves. */
  skipMeta?: boolean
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
  forwardToActivity(event, p) // first-party activity stream

  const ga = GA4_EVENTS[event]
  if (ga) toGtag(ga, p)

  const meta = META_EVENTS[event]
  if (meta && !opts?.skipMeta) toMeta(meta, p, opts?.eventId)
}

/**
 * Add Meta match keys mid-session once a guest gives their email — most
 * marketplace buyers are guests, so the Pixel had no identity for them at all.
 * Meta hashes these in the browser; nothing is stored or forwarded elsewhere.
 */
export function setMetaAdvancedMatching(email?: string | null, phone?: string | null): void {
  if (typeof window === 'undefined') return
  try {
    const fbq = (window as any).fbq
    if (typeof fbq !== 'function') return

    const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID || '1579238653222915'
    const match: Record<string, string> = {}
    if (email) match.em = email.trim().toLowerCase()
    // Digits only, including country code.
    const digits = phone ? phone.replace(/\D/g, '') : ''
    if (digits.length >= 10) match.ph = digits
    if (Object.keys(match).length === 0) return

    fbq('init', pixelId, match)
  } catch {
    /* ignore */
  }
}

/**
 * CHECKOUT_STARTED (→ Meta InitiateCheckout), at most once per item per session.
 * Previously fired from a mount effect with no value and no content_ids, so every
 * reload counted again and it was worth ₹0 to value-based bidding.
 * `key` identifies the item (e.g. `product:<id>`).
 */
export function trackCheckoutStarted(
  key: string,
  // Not `Props & ...`: its index signature is scalar-only, but content_ids must
  // stay a real array for the Pixel.
  props: {
    purchase_type?: string
    item_name?: string
    value?: number
    contentIds?: string[]
  } = {},
): void {
  if (typeof window === 'undefined') return

  const storageKey = `rp_checkout_started:${key}`
  try {
    if (window.sessionStorage.getItem(storageKey)) return
    window.sessionStorage.setItem(storageKey, '1')
  } catch {
    // Storage disabled — fire anyway; a rare duplicate beats losing the event.
  }

  const { contentIds, ...rest } = props

  // Meta is skipped here and sent below, where content_ids can be a real array.
  track('CHECKOUT_STARTED', rest, { skipMeta: true })

  try {
    const fbq = (window as any).fbq
    if (typeof fbq !== 'function') return
    fbq('track', 'InitiateCheckout', {
      content_type: 'product',
      // Must equal the catalogue retailer_id (= our Payload id).
      ...(contentIds?.length ? { content_ids: contentIds } : {}),
      value: props.value ?? 0,
      currency: 'INR',
    })
  } catch {
    /* ignore */
  }
}

// ── Meta catalogue events (Pixel-only) ────────────────────────────────────────
// Fire ViewContent / AddToCart with catalogue product data so Meta can match the
// item to real on-site activity — this is what drives the Commerce-Manager
// "catalogue match rate" (Product views / adds to cart / purchases).
//
// These hit the Pixel DIRECTLY rather than routing through track(): PostHog/GA4
// already receive the richer internal events (PRODUCT_PAGE_VIEWED, …) from the
// server, so going through track() here would just double-count them.
//
// ⚠️  `contentIds` MUST exactly equal the item ids (retailer_id / "Content ID"
//     column in Commerce Manager) of the catalogue items, and contentType MUST be
//     'product'. Any mismatch → 0% match rate even though events are flowing.
export interface MetaCatalogParams {
  /** The catalogue item id(s) — must match the catalogue's retailer_id. */
  contentIds: string[]
  contentName?: string
  /** Numeric price (not paise). Sent so Meta never flags value/currency missing. */
  value?: number
  currency?: string
  /** Optional dedup id (pass the order id on Purchase-adjacent events). */
  eventId?: string
}

function fireMetaCatalog(event: 'ViewContent' | 'AddToCart', p: MetaCatalogParams): void {
  if (typeof window === 'undefined') return
  try {
    const fbq = (window as any).fbq
    if (typeof fbq !== 'function') return
    const params = {
      content_type: 'product',
      content_ids: p.contentIds,
      content_name: p.contentName ?? '',
      value: p.value ?? 0,
      currency: p.currency ?? 'INR',
    }
    if (p.eventId) fbq('track', event, params, { eventID: p.eventId })
    else fbq('track', event, params)
  } catch {
    /* never break the UI */
  }
}

/** Meta ViewContent for a catalogue item. Call on product/app detail pages. */
export function metaViewContent(p: MetaCatalogParams): void {
  fireMetaCatalog('ViewContent', p)
}

/** Meta AddToCart for a catalogue item. Call on the Buy / Add-to-cart click. */
export function metaAddToCart(p: MetaCatalogParams): void {
  fireMetaCatalog('AddToCart', p)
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
