/**
 * Fire-and-forget report of one completed API request to payload-backend's
 * ingestion endpoint, so this app's own routes (login, search, payment
 * verification, ...) show up in the same System Health Endpoints table the
 * backend already populates — see
 * payload-backend/src/endpoints/health/ingestFrontendMetric.ts and
 * payload-backend/src/lib/observability/recorder.ts (the pipeline this feeds).
 *
 * Never throws and never delays the response it's reporting on. A dead or
 * slow backend must not become a reason THIS app's own request is slow —
 * the whole point of a monitoring layer is that it cannot make things worse.
 */
export function reportApiMetric(params: {
  route: string
  method: string
  status: number
  durationMs: number
  timedOut?: boolean
  errorMessage?: string
}): void {
  try {
    const secret = process.env.INTERNAL_METRICS_SECRET
    const base = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL
    // Not configured — silently skip rather than report to nowhere or throw.
    // Matches how the backend's own resend-webhook.ts fails closed (503) when
    // its secret is unset, just from the sending side instead of receiving.
    if (!secret || !base) return

    void fetch(`${base}/api/observability/ingest-frontend-metric`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-internal-metrics-secret': secret,
      },
      body: JSON.stringify(params),
      // A hung backend must never hold this open indefinitely.
      signal: AbortSignal.timeout(2000),
    }).catch(() => {
      // Best-effort. A broken metrics pipe is not this request's problem.
    })
  } catch {
    // Never let a monitoring call be the reason a route throws.
  }
}
