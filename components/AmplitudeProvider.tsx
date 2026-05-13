'use client'

import { useEffect, useRef, Suspense } from 'react'
import { usePathname } from 'next/navigation'
import {
  initAmplitude,
  isReady,
  isNewBrowserSession,
  trackEvent,
  identifyUser,
  getDeviceType,
} from '@/lib/amplitude'

// ── UTM helpers ───────────────────────────────────────────────────────────────

function captureUTMs(href: string) {
  try {
    const p = new URL(href).searchParams
    return {
      utm_source: p.get('utm_source') || undefined,
      utm_medium: p.get('utm_medium') || undefined,
      utm_campaign: p.get('utm_campaign') || undefined,
      utm_content: p.get('utm_content') || undefined,
      utm_term: p.get('utm_term') || undefined,
    }
  } catch { return {} }
}

function persistUTM(params: Record<string, string | undefined>) {
  if (typeof window === 'undefined') return
  // First-touch only — never overwrite
  if (sessionStorage.getItem('_utm_source')) return
  if (params.utm_source) {
    Object.entries(params).forEach(([k, v]) => v && sessionStorage.setItem(`_${k}`, v))
  }
}

function getUTM(): Record<string, string | undefined> {
  if (typeof window === 'undefined') return {}
  return {
    utm_source: sessionStorage.getItem('_utm_source') || undefined,
    utm_medium: sessionStorage.getItem('_utm_medium') || undefined,
    utm_campaign: sessionStorage.getItem('_utm_campaign') || undefined,
  }
}

// ── Scroll depth ──────────────────────────────────────────────────────────────

function attachScrollDepth(pathname: string): () => void {
  if (typeof window === 'undefined') return () => {}
  const fired = new Set<number>()
  const milestones = [25, 50, 75, 100]

  const handler = () => {
    const el = document.documentElement
    const scrollable = el.scrollHeight - el.clientHeight
    if (scrollable <= 0) return
    const pct = Math.round((window.scrollY / scrollable) * 100)
    for (const m of milestones) {
      if (!fired.has(m) && pct >= m) {
        fired.add(m)
        trackEvent('SCROLL_DEPTH_REACHED', { page_path: pathname, depth_percent: m })
      }
    }
  }

  window.addEventListener('scroll', handler, { passive: true })
  return () => window.removeEventListener('scroll', handler)
}

// ── Core component ────────────────────────────────────────────────────────────

function AnalyticsCore({ userId, userPlan }: { userId?: string; userPlan?: string }) {
  const pathname = usePathname()
  const initialized = useRef(false)
  const prevPath = useRef<string | null>(null)
  const sessionStart = useRef(0)
  const pageCount = useRef(0)
  const scrollCleanup = useRef<(() => void) | null>(null)
  const identifiedUserId = useRef<string | null>(null)

  // ── One-time init ─────────────────────────────────────────────────────────
  // Deferred via requestIdleCallback so rrweb's DOM snapshot + style injection
  // (from @amplitude/unified session replay) never blocks the first paint.
  useEffect(() => {
    if (initialized.current) return

    const run = () => {
      if (initialized.current) return
      initAmplitude()
      if (!isReady()) return

      const utm = captureUTMs(window.location.href)
      persistUTM(utm)
      const persisted = getUTM()

      sessionStart.current = Date.now()

      if (isNewBrowserSession()) {
        trackEvent('SESSION_STARTED', {
          device_type: getDeviceType(),
          landing_page: window.location.pathname,
          referrer: document.referrer || undefined,
          ...persisted,
        } as any)
      }

      // identifyUser effect already ran on mount but isReady() was false then.
      // If the user was already logged in at page load, identify them now.
      if (userId && identifiedUserId.current !== userId) {
        identifiedUserId.current = userId
        identifyUser(userId, { ...(userPlan ? { plan: userPlan } : {}) })
      }

      // The route-change effect already ran on mount but skipped because
      // initialized.current was false. Fire PAGE_VIEWED for the landing page now.
      if (prevPath.current === null) {
        pageCount.current += 1
        trackEvent('PAGE_VIEWED', {
          page_path: pathname,
          page_title: document.title || undefined,
          referrer: document.referrer || undefined,
          ...persisted,
        } as any)
        prevPath.current = pathname
        scrollCleanup.current = attachScrollDepth(pathname)
      }

      const onUnload = () => {
        const duration = Math.round((Date.now() - sessionStart.current) / 1000)
        trackEvent('SESSION_ENDED', { session_duration: duration, pages_viewed: pageCount.current })
      }
      window.addEventListener('beforeunload', onUnload)
      initialized.current = true
    }

    // requestIdleCallback defers until after first paint + layout are done.
    // Fallback setTimeout(1000) covers Safari which lacks requestIdleCallback.
    if ('requestIdleCallback' in window) {
      const id = requestIdleCallback(run, { timeout: 3000 })
      return () => cancelIdleCallback(id)
    } else {
      const id = setTimeout(run, 1000)
      return () => clearTimeout(id)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Identify user whenever userId changes ─────────────────────────────────
  // This covers: initial load with a logged-in user AND post-login navigation
  // where userId becomes non-null after an anonymous session.
  useEffect(() => {
    if (!isReady() || !userId) return
    if (identifiedUserId.current === userId) return // already identified this user
    identifiedUserId.current = userId
    identifyUser(userId, {
      ...(userPlan ? { plan: userPlan } : {}),
    })
  }, [userId, userPlan])

  // ── Route changes ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (!initialized.current || !isReady()) return
    if (pathname === prevPath.current) return

    scrollCleanup.current?.()
    pageCount.current += 1

    const utm = getUTM()
    trackEvent('PAGE_VIEWED', {
      page_path: pathname,
      page_title: document.title || undefined,
      referrer: document.referrer || undefined,
      ...utm,
    } as any)

    scrollCleanup.current = attachScrollDepth(pathname)
    prevPath.current = pathname
  }, [pathname])

  // ── Scroll depth on first page load ──────────────────────────────────────
  useEffect(() => {
    if (!isReady() || scrollCleanup.current) return
    scrollCleanup.current = attachScrollDepth(pathname)
    return () => { scrollCleanup.current?.(); scrollCleanup.current = null }
  }, [pathname]) // eslint-disable-line react-hooks/exhaustive-deps

  return null
}

// ── Public export ─────────────────────────────────────────────────────────────

export default function AmplitudeProvider({ userId, userPlan }: { userId?: string; userPlan?: string }) {
  return (
    <Suspense fallback={null}>
      <AnalyticsCore userId={userId} userPlan={userPlan} />
    </Suspense>
  )
}

