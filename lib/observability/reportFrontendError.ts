/**
 * Browser-side error reporter for the admin Health dashboard — ONE shared
 * path used by app/error.tsx, app/global-error.tsx and GlobalErrorBoundary.
 *
 * Isolation contract: never throws, never awaited by callers, no retries,
 * 2s abort, sends nothing when the backend URL is unset. Duplicate messages
 * within 30s are sent once; chunk-load errors (stale deploy, handled by an
 * auto-reload) are skipped. No userId is sent — the backend ignores it and
 * attaches the session's own id itself.
 */

const DEDUPE_WINDOW_MS = 30_000
const MAX_TRACKED = 50
const seen = new Map<string, number>()

function isChunkError(error: { name?: string; message?: string }): boolean {
  return (
    error.name === 'ChunkLoadError' ||
    /ChunkLoadError|Loading chunk [\w-]+ failed|Loading CSS chunk/i.test(error.message ?? '')
  )
}

/** Literal env reads so Next inlines them into the client bundle. */
function release(): string | undefined {
  return process.env.NEXT_PUBLIC_RELEASE || process.env.NEXT_PUBLIC_GIT_SHA || undefined
}

export function reportFrontendError(
  error: { name?: string; message?: string; stack?: string } | null | undefined,
  extra?: { fallbackStack?: string },
): void {
  try {
    if (typeof window === 'undefined' || !error) return
    const base = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL
    if (!base) return
    const message = String(error.message || 'Unknown Frontend Error').slice(0, 2000)
    if (isChunkError({ name: error.name, message })) return

    const now = Date.now()
    const last = seen.get(message)
    if (last !== undefined && now - last < DEDUPE_WINDOW_MS) return
    if (seen.size >= MAX_TRACKED) {
      seen.forEach((t, k) => {
        if (now - t >= DEDUPE_WINDOW_MS) seen.delete(k)
      })
      if (seen.size >= MAX_TRACKED) seen.clear()
    }
    seen.set(message, now)

    const pathname = window.location.pathname
    const userAgent = navigator.userAgent
    const rel = release()
    const body = JSON.stringify({
      message,
      stack: (error.stack || extra?.fallbackStack || '').slice(0, 8000) || undefined,
      route: pathname,
      // The backend reads url/userAgent/release from `context`; top-level copies are sent too in case that changes.
      url: pathname,
      userAgent,
      release: rel,
      context: { url: pathname, userAgent, release: rel },
    })
    void fetch(`${base}/api/observability/ingest-frontend-error`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
      signal: AbortSignal.timeout(2000),
    }).catch(() => {})
  } catch {
    // Monitoring must never throw into the app.
  }
}
