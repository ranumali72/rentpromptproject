'use client'

// Remembers where a visitor came from so their order can be tied to a campaign.
// Stored in a first-party cookie (survives the trip out to Razorpay and back),
// posted with the order, then re-derived server-side.
// Last non-direct touch wins; a direct visit never overwrites a campaign touch.

const COOKIE = 'rp_attr'
const MAX_AGE_DAYS = 90

export interface Attribution {
  utmSource?: string
  utmMedium?: string
  utmCampaign?: string
  utmContent?: string
  utmTerm?: string
  fbclid?: string
  /** Epoch ms the fbclid was first seen — the backend needs it to rebuild `_fbc`. */
  fbclidAt?: number
  /** Epoch ms of the touch — backend only counts it inside the 7-day window. */
  touchAt?: number
  gclid?: string
  referrer?: string
  landingPage?: string
}

const isBrowser = () => typeof window !== 'undefined' && typeof document !== 'undefined'

function readCookie(name: string): string | undefined {
  if (!isBrowser()) return undefined
  const m = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'))
  return m ? decodeURIComponent(m[1]) : undefined
}

function writeCookie(name: string, value: string): void {
  if (!isBrowser()) return
  const maxAge = MAX_AGE_DAYS * 24 * 60 * 60
  // Lax, not Strict — Strict drops the cookie on the return from Razorpay.
  const secure = window.location.protocol === 'https:' ? '; Secure' : ''
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAge}; SameSite=Lax${secure}`
}

/** Trim and cap — the backend re-validates; this just keeps the cookie small. */
const val = (v: string | null): string | undefined => {
  if (!v) return undefined
  const s = v.trim().slice(0, 300)
  return s.length > 0 ? s : undefined
}

// Our own checkout URLs carry userEmail / userPhone / signed download tokens, so
// a landing page recorded verbatim could persist PII onto the order record.
const SENSITIVE_PARAMS = /^(email|userEmail|phone|userPhone|token|dt|password|otp)$/i

/** Current path with any sensitive query params removed. */
function safeLandingPage(): string | undefined {
  try {
    const params = new URLSearchParams(window.location.search)
    for (const key of Array.from(params.keys())) {
      if (SENSITIVE_PARAMS.test(key)) params.delete(key)
    }
    const qs = params.toString()
    return val(window.location.pathname + (qs ? `?${qs}` : ''))
  } catch {
    return val(window.location.pathname)
  }
}

/** Record the URL's campaign markers. Only writes when one is actually present. */
export function captureAttribution(): void {
  if (!isBrowser()) return

  try {
    const params = new URLSearchParams(window.location.search)

    const touch: Attribution = {
      utmSource: val(params.get('utm_source')),
      utmMedium: val(params.get('utm_medium')),
      utmCampaign: val(params.get('utm_campaign')),
      utmContent: val(params.get('utm_content')),
      utmTerm: val(params.get('utm_term')),
      fbclid: val(params.get('fbclid')),
      gclid: val(params.get('gclid')),
    }

    const hasCampaignMarker = Object.values(touch).some(Boolean)
    const existing = getAttribution()

    // Direct / internal navigation keeps any campaign touch we already have.
    if (!hasCampaignMarker) {
      // Still record the landing so "direct" differs from "never captured".
      if (!existing) {
        persist({
          referrer: val(document.referrer) ,
          landingPage: safeLandingPage(),
        })
      }
      return
    }

    touch.referrer = val(document.referrer)
    touch.landingPage = safeLandingPage()
    touch.touchAt = Date.now()
    // Keep the original timestamp on reload so `_fbc` creation time is stable.
    touch.fbclidAt = touch.fbclid
      ? existing?.fbclid === touch.fbclid && existing?.fbclidAt
        ? existing.fbclidAt
        : Date.now()
      : undefined

    persist(touch)
  } catch {
    /* attribution is best-effort — never break navigation over it */
  }
}

function persist(a: Attribution): void {
  // Drop undefined keys so the cookie stays small.
  const compact: Record<string, string | number> = {}
  for (const [k, v] of Object.entries(a)) {
    if (v !== undefined && v !== null && v !== '') compact[k] = v as string | number
  }
  if (Object.keys(compact).length === 0) return
  writeCookie(COOKIE, JSON.stringify(compact))
}

/** The stored touch, or undefined if we never captured one. */
export function getAttribution(): Attribution | undefined {
  const raw = readCookie(COOKIE)
  if (!raw) return undefined
  try {
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? (parsed as Attribution) : undefined
  } catch {
    return undefined
  }
}

/** Spread into an order-create body. Returns {} when nothing was captured. */
export function attributionPayload(): { attribution?: Attribution } {
  const a = getAttribution()
  return a ? { attribution: a } : {}
}
