/**
 * Poller for the game's async image-generation status endpoints
 * (/api/game/start-status, /api/game/generate-status).
 *
 * A small standalone loop rather than a lib/modelRun/pollPrediction.ts
 * config addition — that shared poller is GET-only against
 * `/api/checkPrediction/:id` and returns a single-asset `{status, url}`
 * shape, reused by 5 existing callers. The game's endpoints are POST with a
 * JSON body and return a whole-round payload
 * (targetImageUrl/timeLimit/startedAt, or userImageUrl) — widening that
 * shared contract for one new caller risked regressing the other five, so
 * this mirrors its interval/attempt-budget/cancellation conventions with
 * its own explicit shape instead.
 */

export interface GameStatusResponse {
  success: boolean
  status: string
  error?: string
  [key: string]: unknown
}

export interface GamePollOutcome<T extends GameStatusResponse> {
  ok: boolean
  data?: T
  reason?: 'failed' | 'timedOut' | 'cancelled'
  error?: string
}

export interface GamePollConfig<T extends GameStatusResponse> {
  /** Calls the status endpoint once (e.g. () => checkStartStatus(roundId, guestToken)). */
  fetchStatus: () => Promise<T>
  /** The status value that means "still working" — everything else is terminal. */
  inProgressStatus: string
  intervalMs: number
  maxAttempts: number
  isCancelled?: () => boolean
  sleepImpl?: (ms: number) => Promise<void>
}

const defaultSleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

export async function pollGameStatus<T extends GameStatusResponse>(
  config: GamePollConfig<T>,
): Promise<GamePollOutcome<T>> {
  const { fetchStatus, inProgressStatus, intervalMs, maxAttempts, isCancelled, sleepImpl = defaultSleep } = config

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    if (isCancelled?.()) return { ok: false, reason: 'cancelled' }

    try {
      const data = await fetchStatus()
      if (data.status !== inProgressStatus) {
        return data.success ? { ok: true, data } : { ok: false, reason: 'failed', error: data.error, data }
      }
      // still in progress — fall through and wait before the next attempt
    } catch {
      // gameService.ts throws on a network/HTTP error — treat as a
      // transient hiccup and keep polling rather than failing the whole
      // round on one dropped request; bounded by maxAttempts below.
    }

    if (isCancelled?.()) return { ok: false, reason: 'cancelled' }
    await sleepImpl(intervalMs)
  }

  return { ok: false, reason: 'timedOut' }
}
