'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { useConsentStore } from '@/lib/consent/store'
import { getActivityTracker, setActivityCheckpoint } from '@/lib/activity/client'
import { normalizePath } from '@/lib/activity/normalize'
import { classifyReferrer } from '@/lib/activity/session'
import { createPageTimer } from '@/lib/activity/tracker'

type Page = Parameters<ReturnType<typeof createPageTimer>['start']>[0]

const scrollDepthPct = () => {
  const doc = document.documentElement
  return ((window.scrollY + window.innerHeight) / Math.max(doc.scrollHeight, 1)) * 100
}

/**
 * Renders nothing. Feeds the first-party activity tracker (lib/activity): one `explore.page_view` per page, sent when
 * the page is left (SPA navigation, tab hidden or closed) with foreground dwell time and max scroll depth, plus the
 * session bookkeeping. Gated on analytics consent (see lib/activity/tracker.ts); withdrawing consent clears the queue.
 */
export default function ActivityTracker() {
  const pathname = usePathname()
  const [timer] = useState(() => createPageTimer(Date.now))
  const page = useRef<Page>(null)
  const firstPage = useRef(true)
  // The pathname whose page view is being timed. React Strict Mode (development) runs effects twice; without this the
  // second run would report a ~0 ms duplicate view of the page just entered and mislabel the real one as "internal".
  const timedPath = useRef<string | null>(null)

  useEffect(() => {
    const tracker = getActivityTracker()
    const t = timer

    // Page hidden or closed: report the page now (a backgrounded mobile tab may never fire pagehide) and ship the queue.
    const leave = () => {
      t.scroll(scrollDepthPct())
      const view = t.finish()
      if (view) tracker.pageView(view)
      tracker.flush(true)
    }
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') return leave()
      tracker.enter()
      t.start(page.current, true, { continued: true })
    }
    const onScroll = () => t.scroll(scrollDepthPct())

    // Login / signup / logout (activityCheckpoint): report this page so far under the identity it was viewed with, then
    // keep timing the rest of it as a continuation (dropped when it is only the redirect that follows).
    setActivityCheckpoint(() => {
      t.scroll(scrollDepthPct())
      const view = t.finish()
      if (view) tracker.pageView(view)
      tracker.flush()
      t.start(page.current, document.visibilityState === 'visible', { continued: true })
    })

    // The consent store reloads the page right after a change, so the revoke beacon must go out from this synchronous
    // subscription rather than from a later effect.
    const unsubscribe = useConsentStore.subscribe((state, prev) => {
      if (prev.categories.analytics && !state.categories.analytics) tracker.revoke()
      else if (!prev.categories.analytics && state.categories.analytics && page.current) tracker.enter()
    })
    useConsentStore.getState().hydrate()

    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('pagehide', leave)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      setActivityCheckpoint(null)
      unsubscribe()
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('pagehide', leave)
      window.removeEventListener('scroll', onScroll)
    }
  }, [timer])

  useEffect(() => {
    if (timedPath.current === pathname) return // same page, effect re-run (Strict Mode): already timing it
    timedPath.current = pathname
    const tracker = getActivityTracker()
    const previous = timer.finish()
    if (previous) tracker.pageView(previous)

    const normalized = pathname ? normalizePath(pathname) : null
    page.current = normalized && {
      path: normalized.path,
      route: normalized.route,
      ref: firstPage.current ? classifyReferrer(document.referrer, location.hostname) : 'internal',
    }
    firstPage.current = false
    // Session first (a new visit opens with session_start, campaign-aware), then the page timer.
    if (page.current) tracker.enter()
    timer.start(page.current, document.visibilityState === 'visible')
  }, [pathname, timer])

  return null
}
