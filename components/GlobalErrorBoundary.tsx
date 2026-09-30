'use client'

import React from 'react'
import { reloadOnceForChunkError } from '@/lib/chunkReload'

interface Props {
  children: React.ReactNode
}

interface State {
  hasError: boolean
}

/**
 * A React Error Boundary that catches uncaught Javascript crashes in the
 * component tree, preventing the "White Screen of Death".
 * 
 * It automatically sends the stack trace to the backend's observability pipeline
 * so it shows up in the Health Dashboard.
 */
export class GlobalErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(_: Error): State {
    return { hasError: true }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Stale deploy (old page asking for a chunk that no longer exists): reload once into the
    // new build instead of showing the crash screen — and don't report it as a crash.
    if (reloadOnceForChunkError(error)) return

    // Attempt to post the error to the backend
    try {
      const url = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL || 'http://localhost:3002'
      const route = typeof window !== 'undefined' ? window.location.pathname : '/web-unknown'
      
      // We don't block the UI thread waiting for this to finish
      fetch(`${url}/api/observability/ingest-frontend-error`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: error.message,
          stack: error.stack || errorInfo.componentStack,
          route,
        }),
      }).catch(console.error)
    } catch {
      // Must never throw inside the error boundary catch block
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background p-4">
          <div className="max-w-md w-full rounded-xl border border-border bg-card p-6 shadow-sm text-center space-y-4">
            <h2 className="text-xl font-semibold text-foreground">Something went wrong</h2>
            <p className="text-sm text-muted-foreground">
              We've encountered an unexpected error. Our engineering team has been notified.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 px-4 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-md hover:bg-primary/90 transition-colors"
            >
              Refresh Page
            </button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
