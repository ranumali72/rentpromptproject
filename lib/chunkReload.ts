/**
 * A ChunkLoadError means the browser is holding an OLD page that's requesting a
 * JS chunk that no longer exists on the CDN (it 404s after a fresh deploy). The
 * user just sees a broken screen until they manually refresh — a pure,
 * avoidable bounce. We detect it and hard-reload ONCE to pull the new build.
 */
export function isChunkLoadError(error?: { name?: string; message?: string } | null): boolean {
  if (!error) return false
  return (
    error.name === 'ChunkLoadError' ||
    /ChunkLoadError|Loading chunk [\w-]+ failed|Loading CSS chunk/i.test(error.message ?? '')
  )
}

const RELOAD_KEY = 'rp_chunk_reload_at'

/**
 * Reloads once for a chunk error and returns true if it did. Guarded by a short-lived
 * sessionStorage flag so a genuinely-missing chunk can't trap the user in a reload loop.
 * Storage can be blocked (sandboxed iframes, strict privacy modes — reading it THROWS
 * "Access is denied"); then we can't guard against a loop, so we don't auto-reload.
 */
export function reloadOnceForChunkError(error?: { name?: string; message?: string } | null): boolean {
  if (typeof window === 'undefined' || !isChunkLoadError(error)) return false
  try {
    // The storage guard in app/layout.tsx swaps blocked storage for an in-memory stand-in that
    // a reload wipes — the loop guard can't hold there, so treat it like blocked storage.
    if ((window.sessionStorage as any)?.__rpVolatile) return false
    const last = Number(window.sessionStorage.getItem(RELOAD_KEY) || 0)
    if (Date.now() - last <= 10_000) return false
    window.sessionStorage.setItem(RELOAD_KEY, String(Date.now()))
  } catch {
    return false
  }
  window.location.reload()
  return true
}
