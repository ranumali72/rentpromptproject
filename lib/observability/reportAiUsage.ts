/**
 * Fire-and-forget report of one AI model call made by THIS app's server
 * (e.g. the search agent) to payload-backend's ingest-ai-usage, so it shows
 * on the Health dashboard's AI panels next to backend traffic. See
 * payload-backend/src/endpoints/health/ingestAiUsage.ts.
 *
 * Same isolation contract as reportMetric.ts: never throws, never awaited on
 * a response path, 2s abort, no retries, silent when env is unset.
 */
export function reportAiUsage(params: {
  provider: string
  model: string
  feature: string
  durationMs: number
  ok: boolean
  tokensIn?: number
  tokensOut?: number
  error?: string
}): void {
  try {
    const secret = process.env.INTERNAL_METRICS_SECRET
    const base = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL
    if (!secret || !base) return
    void fetch(`${base}/api/observability/ingest-ai-usage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-internal-metrics-secret': secret },
      body: JSON.stringify({
        ...params,
        durationMs: Math.max(0, Math.round(params.durationMs)),
        error: params.error ? params.error.slice(0, 500) : undefined,
      }),
      signal: AbortSignal.timeout(2000),
    }).catch(() => {})
  } catch {
    // Monitoring must never throw into the route.
  }
}
