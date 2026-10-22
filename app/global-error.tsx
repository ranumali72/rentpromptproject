'use client'

import { useEffect } from 'react'
import { captureException } from '@/lib/analytics'
import { reportFrontendError } from '@/lib/observability/reportFrontendError'

/**
 * Root error boundary — the last line of defense. Catches errors thrown in the
 * root layout itself (which app/error.tsx cannot). Must render its own
 * <html>/<body>. Reports to PostHog Error Tracking before showing a fallback.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    reportFrontendError(error)
    captureException(error, { boundary: 'app/global-error', digest: error?.digest })
  }, [error])

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 16,
          background: '#070010',
          color: '#e8e4f7',
          fontFamily: 'system-ui, sans-serif',
          textAlign: 'center',
          padding: 24,
        }}
      >
        <h2 style={{ fontSize: 22, fontWeight: 700 }}>Something went wrong</h2>
        <p style={{ opacity: 0.7, maxWidth: 440 }}>
          A critical error occurred. Please try again or refresh the page.
        </p>
        <button
          onClick={reset}
          style={{
            padding: '8px 20px',
            borderRadius: 9999,
            background: '#5627ff',
            color: '#fff',
            fontWeight: 600,
            border: 'none',
            cursor: 'pointer',
          }}
        >
          Try again
        </button>
      </body>
    </html>
  )
}
