/**
 * Shared async-prediction poller for `/api/checkPrediction/:id`.
 *
 * This consolidates FIVE near-identical hand-rolled polling loops
 * (videomodelpage, audiomodelpage, MultiGenChatbot, RentForm, TestRunPanel).
 * Their genuine differences (interval, max attempts, wait-vs-fetch ordering,
 * 404 handling, race tolerance, failed-status set, auth header) are preserved
 * exactly via config — nothing is flattened.
 *
 * It is PURE async logic: it returns a discriminated result and performs NO UI
 * side effects (toasts stay in the caller, mapped from `reason`). `fetchImpl`
 * and `sleepImpl` are injectable so tests run instantly and deterministically.
 */

/**
 * Result of a poll. A FLAT interface (not a discriminated union) on purpose:
 * the frontend app compiles with `strictNullChecks: false`, where discriminated
 * unions do NOT narrow — so `outcome.reason` on a union would be a type error.
 * Flat + optional fields reads cleanly under both strict and non-strict configs.
 *
 * reason (only when ok=false):
 * - `failed`      : provider status was failed/canceled/error/cancelled
 * - `notFound`    : HTTP 404 (surfaces that stop immediately)
 * - `expired`     : JSON { success:false, error:'not found'/'expired' } past the race budget
 * - `jsonError`   : JSON { success:false, error } (non-expired)
 * - `networkError`: consecutive fetch/parse errors exhausted the race budget
 * - `timedOut`    : ran out of attempts
 * - `cancelled`   : caller signalled cancellation
 */
export interface PollOutcome {
  ok: boolean
  url?: string
  /**
   * Full ordered output list for multi-output generations (e.g. an image model
   * asked for 4 images). Always populated on success — single-output runs get a
   * 1-element array — so callers can render every result instead of only the
   * first. `url` remains `urls[0]` for back-compat.
   */
  urls?: string[]
  reason?: 'failed' | 'notFound' | 'expired' | 'jsonError' | 'networkError' | 'timedOut' | 'cancelled'
  error?: string
}

export interface PollPredictionConfig {
  baseUrl: string
  predictionId: string
  intervalMs: number
  maxAttempts: number
  /** true → sleep before each fetch (RentForm/TestRunPanel); false → fetch then sleep (video/audio). */
  waitFirst?: boolean
  /** Sent as `Authorization` when present (TestRunPanel uses `JWT <token>`). */
  authHeader?: string
  /** Send `{ 'Content-Type': 'application/json' }` (video/audio do; others don't). */
  sendJsonContentType?: boolean
  /** HTTP 404 ends polling immediately as `notFound` (video/audio). */
  stopOnHttp404?: boolean
  /**
   * Check `response.ok` before parsing (video/audio). When false (RentForm/
   * TestRunPanel), the JSON body is parsed unconditionally — a non-JSON error
   * page then throws and is handled as a network/soft error. Default true.
   */
  checkResponseOk?: boolean
  /** Statuses treated as terminal failure. Default ['failed','canceled']. */
  failedStatuses?: string[]
  /**
   * Consecutive "soft" errors tolerated before giving up: JSON `not found`/`expired`
   * bodies and (unless swallowed) network errors. RentForm uses 3; others 0.
   */
  raceTolerance?: number
  /**
   * Swallow network/parse errors and keep polling without counting them
   * (video/audio/TestRunPanel). When false, they count toward `raceTolerance`
   * (RentForm). Default false.
   */
  swallowNetworkErrors?: boolean
  /**
   * Interpret a `{ success:false, error }` JSON body as a soft/terminal failure
   * (RentForm only). When false (video/audio/TestRunPanel/chatbot), such a body
   * is ignored and polling continues. Default false.
   */
  handleJsonFailureBody?: boolean
  /** Caller cancellation check (MultiGenChatbot's isCancelledRef). */
  isCancelled?: () => boolean
  fetchImpl?: typeof fetch
  sleepImpl?: (ms: number) => Promise<void>
}

const defaultSleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

export const pollPrediction = async (config: PollPredictionConfig): Promise<PollOutcome> => {
  const {
    baseUrl,
    predictionId,
    intervalMs,
    maxAttempts,
    waitFirst = false,
    authHeader,
    sendJsonContentType = false,
    stopOnHttp404 = false,
    failedStatuses = ['failed', 'canceled'],
    raceTolerance = 0,
    swallowNetworkErrors = false,
    handleJsonFailureBody = false,
    checkResponseOk = true,
    isCancelled,
    fetchImpl = fetch,
    sleepImpl = defaultSleep,
  } = config

  const headers: Record<string, string> = {}
  if (sendJsonContentType) headers['Content-Type'] = 'application/json'
  if (authHeader) headers['Authorization'] = authHeader

  let softErrors = 0

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    if (isCancelled?.()) return { ok: false, reason: 'cancelled' }

    if (waitFirst) await sleepImpl(intervalMs)

    try {
      const res = await fetchImpl(`${baseUrl}/api/checkPrediction/${predictionId}`, {
        headers,
        credentials: 'include',
      })

      if (checkResponseOk) {
        if (stopOnHttp404 && res.status === 404) {
          return { ok: false, reason: 'notFound' }
        }
        if (!res.ok) {
          // Non-404 HTTP error on the response-ok-checking surfaces: keep polling.
          if (!waitFirst) await sleepImpl(intervalMs)
          continue
        }
      }

      // May throw on a non-JSON body — caught below (counts as a soft/network error).
      const data: any = await res.json()
      softErrors = 0 // a clean response resets the race budget (matches RentForm)

      if (data.status === 'succeeded' && data.url) {
        // `urls` is sent by providers that can return several assets from one
        // generation (Kie's resultUrls). Providers that return a single asset
        // omit it, so fall back to a 1-element list — no behaviour change.
        const urls: string[] =
          Array.isArray(data.urls) && data.urls.length > 0 ? data.urls : [data.url]
        return { ok: true, url: data.url, urls }
      }

      if (typeof data.status === 'string' && failedStatuses.includes(data.status)) {
        return { ok: false, reason: 'failed', error: data.error }
      }

      // JSON body signalling a soft/terminal failure (RentForm's shape only).
      if (handleJsonFailureBody && data.success === false && data.error) {
        const err = String(data.error)
        if (err.includes('not found') || err.includes('expired')) {
          softErrors++
          if (softErrors >= raceTolerance) return { ok: false, reason: 'expired', error: data.error }
          // else: brief race — keep polling
        } else {
          return { ok: false, reason: 'jsonError', error: data.error }
        }
      }

      // starting / processing / queued / pending → keep polling
    } catch (err) {
      if (!swallowNetworkErrors) {
        softErrors++
        if (softErrors >= raceTolerance) return { ok: false, reason: 'networkError' }
      }
      // swallow → keep polling
    }

    if (!waitFirst) await sleepImpl(intervalMs)
  }

  return { ok: false, reason: 'timedOut' }
}
