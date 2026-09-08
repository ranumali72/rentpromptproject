'use client'

const BACKEND_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL || 'http://localhost:3001'

export interface ConsentLogPayload {
  categories: { analytics: boolean; marketing: boolean }
  action: string
  policyVersion: number
  anonymousConsentId: string
  page?: string
}

/**
 * Fire-and-forget: logs a consent decision for the admin dashboard / GDPR
 * accountability record. Never awaited by callers, never throws, never
 * blocks the banner UI — same defensive philosophy as every dispatcher in
 * lib/analytics.ts. `keepalive` lets the request survive the reload that
 * follows a preference change.
 */
export function logConsentDecision(payload: ConsentLogPayload): void {
  if (typeof window === 'undefined') return
  try {
    fetch(`${BACKEND_URL}/api/analytics/consent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => {
      /* never break the banner over a logging failure */
    })
  } catch {
    /* ignore */
  }
}
