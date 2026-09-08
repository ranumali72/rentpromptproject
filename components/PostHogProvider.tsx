'use client'

/**
 * PostHogProvider — mounted once in app/layout.tsx, and ONLY when
 * SERVER_ENV === 'prod' (the layout decides; this component assumes it should run).
 *
 * Responsibilities:
 *  1. Initialise the PostHog browser SDK (autocapture + session replay).
 *  2. Fire $pageview on every App Router navigation (SPA-safe).
 *  3. Identify the logged-in user so funnels / retention / LTV are attributable.
 *
 * Business events live in individual pages/hooks via `phCapture` from @/lib/posthog.
 */

import { Suspense, useEffect, useRef } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import { initPostHog, isPostHogReady, phIdentify, phCaptureException, phCapture, getPostHog } from '@/lib/posthog'
import { useConsentStore } from '@/lib/consent/store'

const POSTHOG_KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY ?? ''
const POSTHOG_HOST = process.env.NEXT_PUBLIC_POSTHOG_HOST ?? '/ingest'

/**
 * Route → clear, named page-view event. So PostHog shows e.g.
 * "MARKETPLACE_PAGE_VIEWED" instead of an anonymous $pageview — you can tell at
 * a glance which page/section was viewed. First match wins → order most-specific
 * first. Detail pages (/products/[slug], /courses/[slug]…) intentionally rely on
 * their richer server-side *_PAGE_VIEWED events (which carry the item id/price).
 * Pages with their own intent event (sign-in, checkout) are omitted to avoid dupes.
 */
const NAMED_PAGE_VIEWS: Array<[(p: string) => boolean, string]> = [
  [(p) => p === '/', 'HOME_PAGE_VIEWED'],
  [(p) => p.startsWith('/marketplace'), 'MARKETPLACE_PAGE_VIEWED'],
  [(p) => p.startsWith('/community'), 'COMMUNITY_PAGE_VIEWED'],
  [(p) => p.startsWith('/ai-games'), 'AI_GAMES_PAGE_VIEWED'],
  [(p) => p.startsWith('/ai-apps'), 'AI_APPS_PAGE_VIEWED'],
  [(p) => p.startsWith('/ai-academy'), 'ACADEMY_PAGE_VIEWED'],
  [(p) => p.startsWith('/bounties'), 'BOUNTIES_PAGE_VIEWED'],
  // NOTE: /blog intentionally omitted — the backend already fires BLOG_PAGE_VIEWED
  // (with the blog id) for blog detail pages, so this avoids a same-name double.
  [(p) => p.startsWith('/pricing'), 'PRICING_VIEWED'],
  [(p) => p.startsWith('/generate'), 'GENERATE_PAGE_VIEWED'],
  [(p) => p.startsWith('/payout'), 'PAYOUT_PAGE_VIEWED'],
  [(p) => p.startsWith('/purchases'), 'PURCHASES_PAGE_VIEWED'],
  [(p) => p.startsWith('/notifications'), 'NOTIFICATIONS_PAGE_VIEWED'],
  [(p) => p.startsWith('/business'), 'BUSINESS_PAGE_VIEWED'],
  [(p) => p.startsWith('/contact'), 'CONTACT_PAGE_VIEWED'],
  [(p) => p.startsWith('/onboarding'), 'ONBOARDING_PAGE_VIEWED'],
  // More-specific dashboard sub-pages BEFORE the /dashboard catch-all (first match wins).
  [(p) => p.startsWith('/dashboard/my-assets'), 'MY_ASSETS_PAGE_VIEWED'],
  [(p) => p.startsWith('/dashboard/refer-and-earn'), 'REFERRAL_PAGE_VIEWED'],
  [(p) => p.startsWith('/dashboard/analytics'), 'CREATOR_ANALYTICS_PAGE_VIEWED'],
  [(p) => p.startsWith('/dashboard'), 'DASHBOARD_PAGE_VIEWED'],
  [(p) => p.startsWith('/users'), 'PROFILE_PAGE_VIEWED'],
]

function namedPageViewFor(pathname: string): string | null {
  for (const [test, event] of NAMED_PAGE_VIEWS) {
    if (test(pathname)) return event
  }
  return null
}

/**
 * Fire PAGE_SCROLL_DEPTH once at each of 25/50/75/100% for the current page —
 * a high-level "how far did they read/engage" signal. Returns a cleanup fn.
 */
function attachScrollDepth(pathname: string): () => void {
  if (typeof window === 'undefined') return () => {}
  const fired = new Set<number>()
  const milestones = [25, 50, 75, 100]

  const onScroll = () => {
    const el = document.documentElement
    const scrollable = el.scrollHeight - el.clientHeight
    if (scrollable <= 0) return
    const pct = Math.round((window.scrollY / scrollable) * 100)
    for (const m of milestones) {
      if (pct >= m && !fired.has(m)) {
        fired.add(m)
        phCapture('PAGE_SCROLL_DEPTH', { page_path: pathname, depth_percent: m })
      }
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true })
  return () => window.removeEventListener('scroll', onScroll)
}

function PostHogCore({ userId }: { userId?: string }) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const identifiedRef = useRef<string | null>(null)
  const lastViewKey = useRef<string | null>(null)
  const scrollCleanup = useRef<(() => void) | null>(null)

  // ── One-time init ──────────────────────────────────────────────────────────
  useEffect(() => {
    initPostHog(POSTHOG_KEY, POSTHOG_HOST)
  }, [])

  // ── Global async/runtime error capture ─────────────────────────────────────
  // React error boundaries (app/error.tsx) only catch render-phase errors;
  // these listeners catch uncaught runtime errors and unhandled promise
  // rejections. No-op until PostHog is ready (production-only).
  useEffect(() => {
    if (typeof window === 'undefined') return
    const onError = (e: ErrorEvent) => phCaptureException(e.error ?? e.message, { kind: 'window_onerror' })
    const onRejection = (e: PromiseRejectionEvent) => phCaptureException(e.reason, { kind: 'unhandled_rejection' })
    window.addEventListener('error', onError)
    window.addEventListener('unhandledrejection', onRejection)
    return () => {
      window.removeEventListener('error', onError)
      window.removeEventListener('unhandledrejection', onRejection)
    }
  }, [])

  // ── Identify the user whenever userId becomes available / changes ──────────
  useEffect(() => {
    if (!isPostHogReady() || !userId) return
    if (identifiedRef.current === userId) return
    identifiedRef.current = userId
    phIdentify(userId)
  }, [userId])

  // ── Page view + scroll depth on every route change (App Router) ────────────
  // Fires per navigation:
  //   1. $pageview — powers PostHog Web Analytics (traffic, sources, paths).
  //   2. a clear named *_PAGE_VIEWED event — readable funnels ("which page").
  //   3. PAGE_SCROLL_DEPTH milestones — how far the user engaged.
  useEffect(() => {
    if (!isPostHogReady() || !pathname) return

    const qs = searchParams?.toString()
    const key = pathname + (qs ? `?${qs}` : '')
    // Fire once per unique URL — guards React Strict-Mode double-invoke (dev) and
    // searchParams object-identity re-renders so events don't double up.
    if (lastViewKey.current === key) return
    lastViewKey.current = key

    const url = window.origin + key
    try {
      getPostHog().capture('$pageview', { $current_url: url })
    } catch {
      /* ignore */
    }

    const named = namedPageViewFor(pathname)
    if (named) phCapture(named, { page_path: pathname, $current_url: url })

    // Reset scroll tracking for the new page.
    scrollCleanup.current?.()
    scrollCleanup.current = attachScrollDepth(pathname)
  }, [pathname, searchParams])

  return null
}

export default function PostHogProvider({ userId }: { userId?: string }) {
  // Requires analytics consent (lib/consent/store.ts) on top of the existing
  // SERVER_ENV==="prod" gate in app/layout.tsx — PostHogCore's init/identify/
  // pageview logic below is unchanged; this just controls whether it mounts.
  const hydrated = useConsentStore((s) => s.hydrated)
  const analyticsConsent = useConsentStore((s) => s.categories.analytics)
  const hydrate = useConsentStore((s) => s.hydrate)

  useEffect(() => {
    hydrate()
  }, [hydrate])

  if (!hydrated || !analyticsConsent) return null

  // useSearchParams() requires a Suspense boundary in the App Router.
  return (
    <Suspense fallback={null}>
      <PostHogCore userId={userId} />
    </Suspense>
  )
}
