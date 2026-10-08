'use client'

import { usePathname } from 'next/navigation'
import { useReportWebVitals } from 'next/web-vitals'
import { useEffect, useRef } from 'react'

/** Share of page loads that report vitals — bounds beacon volume (the backend also rate-limits). */
const SAMPLE_RATE = 0.25
const REPORTED = new Set(['LCP', 'INP', 'CLS', 'FCP', 'TTFB'])

/**
 * Sends Core Web Vitals to the admin Health dashboard. Mounted once in
 * app/layout.tsx. Renders nothing; skipped in development, for unsampled
 * sessions, and when the backend URL is unset. The decision is made once per
 * page load (not per metric) so a sampled session reports all its vitals.
 * Fire-and-forget: sendBeacon, falling back to a 2s keepalive fetch.
 */
export function WebVitalsReporter() {
  const pathname = usePathname()
  const pathRef = useRef(pathname)
  useEffect(() => {
    pathRef.current = pathname
  }, [pathname])
  const sampled = useRef<boolean | null>(null)

  useReportWebVitals((metric) => {
    try {
      if (process.env.NODE_ENV !== 'production') return
      const base = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL
      if (!base || !REPORTED.has(metric.name)) return
      if (sampled.current === null) sampled.current = Math.random() < SAMPLE_RATE
      if (!sampled.current) return

      const url = `${base}/api/observability/ingest-web-vitals`
      const body = JSON.stringify({
        name: metric.name,
        value: metric.value,
        rating: metric.rating,
        navigationType: metric.navigationType,
        // Pathname only — never the query string.
        page: pathRef.current || '/',
      })
      // A plain string body is text/plain: no CORS preflight; the backend parses it as JSON.
      if (typeof navigator.sendBeacon === 'function' && navigator.sendBeacon(url, body)) return
      void fetch(url, { method: 'POST', body, keepalive: true, signal: AbortSignal.timeout(2000) }).catch(() => {})
    } catch {
      // Never throw into the app.
    }
  })
  return null
}
