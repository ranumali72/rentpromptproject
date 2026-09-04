// Bump whenever the cookie policy / category set materially changes — a
// stored consent whose `v` doesn't match this re-prompts the visitor instead
// of being trusted as still valid.
export const COOKIE_POLICY_VERSION = 1

export const CONSENT_COOKIE_NAME = 'rp_cookie_consent'
export const CONSENT_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 180 // 180 days

export type ConsentAction = 'accept_all' | 'reject_all' | 'custom'

export interface ConsentCategories {
  /** Always true — session/auth/CSRF cookies, never asked about. */
  necessary: true
  analytics: boolean
  marketing: boolean
}

export interface ConsentRecord {
  v: number
  /** Random anonymous id — never derived from email/IP/any PII. */
  id: string
  categories: ConsentCategories
  action: ConsentAction
  ts: number
}
