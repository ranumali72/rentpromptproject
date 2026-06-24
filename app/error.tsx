'use client'

import { useEffect } from 'react'
import { captureException } from '@/lib/analytics'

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
