'use client'

import { useEffect } from 'react'
import { captureException } from '@/lib/analytics'

/**
 * A ChunkLoadError means the browser is holding an OLD page that's requesting a
 * JS chunk that no longer exists on the CDN (it 404s after a fresh deploy). The
 * user just sees a broken screen until they manually refresh — a pure,
 * avoidable bounce. We detect it and hard-reload ONCE to pull the new build.
 */
function isChunkLoadError(error?: { name?: string; message?: string }): boolean {
  if (!error) return false
  return (
    error.name === 'ChunkLoadError' ||
    /ChunkLoadError|Loading chunk [\w-]+ failed|Loading CSS chunk/i.test(error.message ?? '')
  )
}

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
    if (isChunkLoadError(error) && typeof window !== 'undefined') {
      const KEY = 'rp_chunk_reload_at'
      const last = Number(window.sessionStorage.getItem(KEY) || 0)
      if (Date.now() - last > 10_000) {
        window.sessionStorage.setItem(KEY, String(Date.now()))
        window.location.reload()
        return
      }
    }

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
