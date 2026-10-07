import type { Instrumentation } from 'next'

/**
 * Server-side request errors → the admin Health dashboard.
 *
 * Forwards server-to-server through ingest-frontend-metric with the internal
 * secret (so this server's own reports never hit the public per-IP limit of
 * ingest-frontend-error). Fire-and-forget, 2s timeout, never throws.
 *
 * Route-handler errors (routeType 'route') are skipped on purpose: every
 * route wrapped by withObservability / withPagesObservability already reports
 * its own 500 and rethrows, so forwarding here would count it twice. Render,
 * server-action and middleware/proxy errors have no other reporter.
 */
export const onRequestError: Instrumentation.onRequestError = async (err, request, context) => {
  try {
    if (context?.routeType === 'route') return
    const secret = process.env.INTERNAL_METRICS_SECRET
    const base = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL
    if (!secret || !base) return

    const error = err as { message?: unknown; digest?: unknown }
    const message = typeof error?.message === 'string' ? error.message : String(err)
    const path = (context?.routePath || request?.path || '/').split('?')[0]
    const route = path.startsWith('/') ? path : `/${path}`

    void fetch(`${base}/api/observability/ingest-frontend-metric`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-internal-metrics-secret': secret },
      body: JSON.stringify({
        route,
        method: request?.method || 'GET',
        status: 500,
        durationMs: 0,
        errorMessage: `[${context?.routeType ?? 'unknown'}] ${message}`.slice(0, 1800),
      }),
      signal: AbortSignal.timeout(2000),
    }).catch(() => {})
  } catch {
    // Never let monitoring throw out of the error hook.
  }
}
