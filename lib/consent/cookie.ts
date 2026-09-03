'use client'

import {
  CONSENT_COOKIE_NAME,
  CONSENT_COOKIE_MAX_AGE_SECONDS,
  COOKIE_POLICY_VERSION,
} from './types'
import type { ConsentRecord, ConsentCategories, ConsentAction } from './types'

function isValidRecord(v: any): v is ConsentRecord {
  return (
    v &&
    typeof v === 'object' &&
    typeof v.v === 'number' &&
    typeof v.id === 'string' &&
    v.id.length > 0 &&
    v.categories &&
    typeof v.categories.analytics === 'boolean' &&
    typeof v.categories.marketing === 'boolean' &&
    typeof v.action === 'string' &&
    typeof v.ts === 'number'
  )
}

/**
 * Reads and validates the consent cookie. A hand-edited/corrupt cookie
 * (a technical visitor tampering with it, or a partial write from a crashed
 * tab) is treated as "no decision yet" — re-prompt — rather than trusted.
 */
export function readConsentCookie(): ConsentRecord | null {
  if (typeof document === 'undefined') return null
  try {
    const match = document.cookie.match(new RegExp(`(?:^|; )${CONSENT_COOKIE_NAME}=([^;]*)`))
    if (!match) return null
    const parsed = JSON.parse(decodeURIComponent(match[1]))
    return isValidRecord(parsed) ? parsed : null
  } catch {
    return null
  }
}

export function writeConsentCookie(
  categories: ConsentCategories,
  action: ConsentAction,
  existingId?: string,
): ConsentRecord {
  const record: ConsentRecord = {
    v: COOKIE_POLICY_VERSION,
    id: existingId || `c_${crypto.randomUUID()}`,
    categories,
    action,
    ts: Date.now(),
  }
  const secure = typeof location !== 'undefined' && location.protocol === 'https:' ? '; Secure' : ''
  document.cookie =
    `${CONSENT_COOKIE_NAME}=${encodeURIComponent(JSON.stringify(record))}` +
    `; Path=/; Max-Age=${CONSENT_COOKIE_MAX_AGE_SECONDS}; SameSite=Lax${secure}`
  return record
}

// Known first-party cookie name PREFIXES per tracking category. Expired on a
// downgrade so a rejected category stops being tracked by anything already
// on disk, not just anything new. GA4: _ga / _ga_<id>. Clarity: _clck / _clsk.
// PostHog: ph_<key>_posthog. Meta: _fbp / _fbc. Google Ads click id: _gcl_au.
const ANALYTICS_COOKIE_PREFIXES = ['_ga', '_clck', '_clsk', 'ph_']
const MARKETING_COOKIE_PREFIXES = ['_fbp', '_fbc', '_gcl_au']

function expireCookiesByPrefix(prefixes: string[]): void {
  if (typeof document === 'undefined') return
  const names = document.cookie.split('; ').map((c) => c.split('=')[0]).filter(Boolean)

  // GA4/Meta/Google Ads commonly write their cookies with an explicit
  // Domain=.<root-domain> attribute (for cross-subdomain tracking), and a
  // delete with no Domain attribute only clears a HOST-ONLY cookie — it
  // creates a new one rather than touching the real, domain-scoped cookie of
  // the same name. Try both forms; the domain variant is a harmless no-op
  // for any cookie that was actually host-only (e.g. in local dev).
  const hostname = typeof location !== 'undefined' ? location.hostname : ''
  const hostParts = hostname.split('.')
  const rootDomain = hostParts.length > 2 ? `.${hostParts.slice(-2).join('.')}` : hostname ? `.${hostname}` : ''

  for (const name of names) {
    if (!prefixes.some((p) => name.startsWith(p))) continue
    document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax`
    if (rootDomain) {
      document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax; Domain=${rootDomain}`
    }
  }
}

export function clearCategoryCookies(categories: { analytics: boolean; marketing: boolean }): void {
  if (!categories.analytics) expireCookiesByPrefix(ANALYTICS_COOKIE_PREFIXES)
  if (!categories.marketing) expireCookiesByPrefix(MARKETING_COOKIE_PREFIXES)
}
