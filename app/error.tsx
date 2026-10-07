'use client'

import { useEffect } from 'react'
import { captureException } from '@/lib/analytics'
import { reloadOnceForChunkError } from '@/lib/chunkReload'
import { reportFrontendError } from '@/lib/observability/reportFrontendError'

/**
 * App-level error boundary. Catches render/runtime errors thrown anywhere in the
 * app subtree, reports them to PostHog Error Tracking, and shows a recoverable
 * fallback with a retry. Replaces Next's bare default error screen.
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // Stale-deploy recovery: auto-reload once on a chunk error so users get the
    // new build instead of a broken page. Guarded by a short-lived sessionStorage
    // flag so a genuinely-missing chunk can't trap the user in a reload loop —
    // the second time through we fall through to reporting + the fallback UI.
    if (reloadOnceForChunkError(error)) return

    // Also to the admin Health dashboard (deduped, fire-and-forget, never throws).
    reportFrontendError(error)

    captureException(error, {
      boundary: 'app/error',
      digest: error?.digest,
      pathname: typeof window !== 'undefined' ? window.location.pathname : undefined,
    })
  }, [error])

  return (
    <div
      style={{
        minHeight: '60vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 16,
        padding: 24,
        textAlign: 'center',
      }}
    >
      <h2 style={{ fontSize: 20, fontWeight: 600 }}>Something went wrong</h2>
      <p style={{ opacity: 0.7, maxWidth: 420 }}>
        An unexpected error occurred. You can try again — if it keeps happening,
        please refresh the page.
      </p>
      <button
        onClick={reset}
        style={{
          padding: '8px 20px',
          borderRadius: 9999,
          background: '#5627ff',
          color: '#fff',
          fontWeight: 600,
        }}
      >
        Try again
      </button>
    </div>
  )
}
