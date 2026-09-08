'use client'

/**
 * Google Consent Mode v2 — defense-in-depth alongside the hard script gate
 * in ConsentGatedScripts.tsx. The unconditional "default: denied" push lives
 * inline in app/layout.tsx (must run before GTM loads, per Google's own
 * guidance) since it only records intent in window.dataLayer, sets no
 * cookie, and loads nothing — safe to always run when SERVER_ENV === "prod".
 * This file only handles the "update" call fired once a visitor decides, so
 * any GTM-managed tag that itself respects Consent Mode auto-complies even
 * if this app's category mapping for an opaque GTM container is imperfect.
 */
import type { ConsentCategories } from './types'

export function updateConsentMode(categories: ConsentCategories): void {
  if (typeof window === 'undefined') return
  try {
    const gtag = (window as any).gtag
    if (typeof gtag !== 'function') return
    gtag('consent', 'update', {
      analytics_storage: categories.analytics ? 'granted' : 'denied',
      ad_storage: categories.marketing ? 'granted' : 'denied',
      ad_user_data: categories.marketing ? 'granted' : 'denied',
      ad_personalization: categories.marketing ? 'granted' : 'denied',
    })
  } catch {
    /* never break the banner over a consent-signal update */
  }
}
