'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { Cookie, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useConsentStore } from '@/lib/consent/store'
import CookiePreferencesPanel from './CookiePreferencesPanel'

const APPEARANCE_DELAY_MS = 2500

/**
 * Root cookie-consent banner. Non-modal by design (no backdrop, no focus
 * trap, no ESC binding) — the page stays fully usable while it's visible.
 * Rendered unconditionally in app/layout.tsx (independent of the
 * SERVER_ENV==="prod" gate that governs the actual tracking scripts) so the
 * banner UI itself is testable in every environment; only ConsentGatedScripts
 * / MetaPixel / PostHogProvider check both SERVER_ENV and consent.
 */
export default function CookieConsentBanner() {
  const hydrated = useConsentStore((s) => s.hydrated)
  const hasDecided = useConsentStore((s) => s.hasDecided)
  const bannerVisible = useConsentStore((s) => s.bannerVisible)
  const preferencesOpen = useConsentStore((s) => s.preferencesOpen)
  const hydrate = useConsentStore((s) => s.hydrate)
  const showBanner = useConsentStore((s) => s.showBanner)
  const hideBanner = useConsentStore((s) => s.hideBanner)
  const openPreferences = useConsentStore((s) => s.openPreferences)
  const closePreferences = useConsentStore((s) => s.closePreferences)
  const acceptAll = useConsentStore((s) => s.acceptAll)
  const rejectAll = useConsentStore((s) => s.rejectAll)

  const prefersReducedMotion = useReducedMotion()

  useEffect(() => {
    hydrate()
  }, [hydrate])

  // Delayed first appearance, plus a bfcache re-arm: a page restored from
  // back/forward-cache re-fires 'pageshow' with persisted:true without this
  // component remounting, so the setTimeout below wouldn't run again on its
  // own — re-check explicitly.
  useEffect(() => {
    if (!hydrated || hasDecided) return
    const timer = setTimeout(() => showBanner(), APPEARANCE_DELAY_MS)

    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted && !useConsentStore.getState().hasDecided) showBanner()
    }
    window.addEventListener('pageshow', onPageShow)

    return () => {
      clearTimeout(timer)
      window.removeEventListener('pageshow', onPageShow)
    }
  }, [hydrated, hasDecided, showBanner])

  if (!hydrated) return null

  // The X close affordance only appears once a real decision already exists
  // (i.e. this is a reopened "Cookie Preferences" review, not the first-run
  // prompt) — the first-run banner is answered via its three real actions,
  // never silently dismissed into an ambiguous state.
  const showCloseButton = hasDecided

  // The `bannerVisible` check lives INSIDE AnimatePresence (as a conditional
  // child with a stable key), not as an early `return null` above it —
  // AnimatePresence can only animate a child's `exit` while it stays
  // mounted long enough to see the child disappear. An early return here
  // would unmount the whole tree in one frame, skipping the exit animation
  // entirely (the nested preferences-panel AnimatePresence below already
  // does this correctly; this mirrors it).
  return (
    <AnimatePresence>
      {bannerVisible && (
      <motion.div
        key="cookie-consent-banner"
        role="region"
        aria-label="Cookie consent"
        initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 40 }}
        transition={{ duration: prefersReducedMotion ? 0.15 : 0.45, ease: [0.16, 1, 0.3, 1] }}
        // z-[110]: several other fixed bottom bars in this app (GenerateFloatingBar,
        // AiAppStickyHeader, the workshop/bounty/ai-app forms) sit at z-50 up to
        // z-[100], and the banner previously used z-40 — below all of them, which
        // could cover its own Accept/Reject buttons on those pages. The consent
        // prompt has to stay the topmost non-modal chrome for its buttons to
        // always be reachable.
        className="fixed inset-x-3 bottom-3 z-[110] md:inset-x-auto md:right-4 md:bottom-4 md:w-full md:max-w-[420px]"
      >
        <div className="max-h-[85vh] overflow-y-auto rounded-xl card-border bg-card text-card-foreground shadow-2xl p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Cookie className="h-5 w-5" />
            </div>
            <div className="flex-1">
              {/* !text-sm, not text-sm — app/globals.css has `h2 { font-size:
                  1.5rem !important }` on mobile (meant for real page headings,
                  matches every other compact dialog title's <h2 className="text-lg ..."/>
                  pattern in this codebase, e.g. FeedbackModal/PublishModal/
                  PurchasePrompt); a plain text-sm utility can't win against
                  an !important element-selector rule, but a !text-sm utility
                  (higher specificity, also !important) does. */}
              <h2 className="!text-sm font-semibold text-foreground">
                We value your privacy
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                We use cookies to run the site, understand how it&apos;s used, and — only with
                your permission — personalize ads. Choose what you&apos;re comfortable with; you
                can change this anytime from the footer. See our{' '}
                <Link href="/privacypolicy" className="underline hover:text-foreground" prefetch={false}>
                  Privacy Policy
                </Link>
                .
              </p>
            </div>
            {showCloseButton && (
              <button
                type="button"
                aria-label="Close"
                onClick={() => {
                  hideBanner()
                  closePreferences()
                }}
                className="shrink-0 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <AnimatePresence initial={false}>
            {preferencesOpen && (
              <motion.div
                key="prefs"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: prefersReducedMotion ? 0.1 : 0.25 }}
                className="overflow-hidden"
              >
                <CookiePreferencesPanel />
              </motion.div>
            )}
          </AnimatePresence>

          {!preferencesOpen && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Button size="sm" className="flex-1 min-w-[90px]" onClick={acceptAll}>
                Accept All
              </Button>
              <Button variant="ghost" size="sm" className="flex-1 min-w-[90px]" onClick={openPreferences}>
                Manage
              </Button>
              <Button variant="secondary" size="sm" className="flex-1 min-w-[90px]" onClick={rejectAll}>
                Reject All
              </Button>
            </div>
          )}
        </div>
      </motion.div>
      )}
    </AnimatePresence>
  )
}
