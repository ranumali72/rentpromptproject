/**
 * First-party activity tracker core: consent-gated queue, batching, client dedupe and transport, with every browser
 * dependency injected through `TrackerEnv` so the logic runs (and is tested) without a DOM. The browser wiring and the
 * public `trackActivity()` live in ./client.ts. Payload shape = POST /api/activity/track (payload-backend
 * src/endpoints/activity/track.ts).
 *
 * Privacy: nothing is queued without analytics consent; events carry whitelisted meta and normalized paths only
 * (see ./catalog.client.ts, ./normalize.ts) — never text input, emails, query strings or identities.
 */
import type { ClientActivityType, ClientMeta } from './catalog.client'

export const FLUSH_SIZE = 10
export const FLUSH_INTERVAL_MS = 5000
export const MAX_QUEUE = 100
export const MAX_BATCH_EVENTS = 20
export const DEDUPE_WINDOW_MS = 1500
export const RETRY_DELAY_MS = 2000

/** Dropped first when the queue overflows; mirrors the "minor" severity in the backend catalog. */
const MINOR_TYPES: ReadonlySet<ClientActivityType> = new Set<ClientActivityType>([
  'auth.signup_started', 'auth.login_started', 'auth.password_reset_requested', 'explore.page_view', 'search.filtered',
  'engage.cta_clicked', 'engage.output_shared', 'engage.output_downloaded', 'create.started', 'create.draft_saved',
  'commerce.plan_selected', 'game.page_viewed', 'referral.link_copied',
])

export interface WireEvent {
  id: string
  t: ClientActivityType
  /** Client epoch ms; the server only uses it relative to `sent`. */
  at: number
  p?: string
  m?: ClientMeta
}

export interface QueuedEvent extends WireEvent {
  sid: string
}

export interface TrackBatch {
  v: 1
  sid: string
  sent: number
  consent: { analytics: boolean; v: number }
  ctx?: { tz?: string; app?: 'web' | 'pwa' }
  events: WireEvent[]
}

// ── Pure helpers ──────────────────────────────────────────────────────────────

/** Appends to the queue, keeping it within `max`: overflow evicts the oldest minor event, else the oldest; an incoming minor event is dropped when nothing minor can make room. */
export function enqueueBounded(queue: QueuedEvent[], event: QueuedEvent, max: number = MAX_QUEUE): QueuedEvent[] {
  if (queue.length < max) return [...queue, event]
  const minor = queue.findIndex((e) => MINOR_TYPES.has(e.t))
  if (minor >= 0) return [...queue.slice(0, minor), ...queue.slice(minor + 1), event]
  if (MINOR_TYPES.has(event.t)) return queue
  return [...queue.slice(1), event]
}

/** Splits off the next batch: leading events of one session, at most MAX_BATCH_EVENTS (the batch carries a single sid). */
export function takeBatch(queue: QueuedEvent[]): { batch: QueuedEvent[]; rest: QueuedEvent[] } {
  let n = 0
  while (n < queue.length && n < MAX_BATCH_EVENTS && queue[n].sid === queue[0].sid) n++
  return { batch: queue.slice(0, n), rest: queue.slice(n) }
}

export function buildBatch(events: QueuedEvent[], sent: number, consentVersion: number, ctx?: TrackBatch['ctx']): TrackBatch {
  return {
    v: 1,
    sid: events[0].sid,
    sent,
    consent: { analytics: true, v: consentVersion },
    ...(ctx ? { ctx } : {}),
    events: events.map(({ id, t, at, p, m }) => ({ id, t, at, ...(p ? { p } : {}), ...(m && Object.keys(m).length ? { m } : {}) })),
  }
}

/** Sent when analytics consent is withdrawn: tells the server to forget the browser (it expires its analytics cookie). */
export function buildRevokeBatch(sid: string, sent: number, consentVersion: number): TrackBatch {
  return { v: 1, sid, sent, consent: { analytics: false, v: consentVersion }, events: [] }
}

/** True when `key` was already seen within `windowMs`; records it otherwise. */
export function createDeduper(windowMs: number = DEDUPE_WINDOW_MS) {
  const seen = new Map<string, number>()
  return {
    isDuplicate(key: string, now: number): boolean {
      seen.forEach((at, k) => {
        if (now - at >= windowMs) seen.delete(k)
      })
      if (seen.has(key)) return true
      seen.set(key, now)
      return false
    },
    clear: () => seen.clear(),
  }
}

export interface PageView {
  path: string
  route: string
  ref: 'internal' | 'external' | 'direct'
  /** Visible (foreground) time only. */
  dwellMs: number
  scrollPct: number
  /** Wall-clock epoch ms the page was entered: the event is placed there on the timeline, not when it was left. */
  enteredAt?: number
  /** The rest of a page after a checkpoint (login / logout on the same page), not a new visit to it. */
  continued?: boolean
}

/** A continued page view shorter than this is just the redirect after a login/logout: it is not reported. */
export const CONTINUATION_MIN_MS = 3000

/** Times one page: counts foreground time only and keeps the deepest scroll. `finish()` is single-shot. */
export function createPageTimer(now: () => number) {
  let page: { path: string; route: string; ref: PageView['ref'] } | null = null
  let dwell = 0
  let since: number | null = null
  let scroll = 0
  let enteredAt = 0
  let continued = false
  const pause = () => {
    if (since !== null) dwell += now() - since
    since = null
  }
  return {
    start(next: { path: string; route: string; ref: PageView['ref'] } | null, visible: boolean, opts: { continued?: boolean } = {}) {
      page = next
      dwell = 0
      scroll = 0
      enteredAt = now()
      continued = !!opts.continued
      since = visible ? now() : null
    },
    /** The page being timed right now (null between pages). */
    current: () => page,
    hide: pause,
    show() {
      if (page && since === null) since = now()
    },
    scroll(pct: number) {
      if (Number.isFinite(pct)) scroll = Math.max(scroll, Math.min(100, Math.max(0, Math.round(pct))))
    },
    finish(): PageView | null {
      if (!page) return null
      pause()
      const view: PageView = { ...page, dwellMs: Math.min(Math.round(dwell), 3_600_000), scrollPct: scroll, enteredAt, ...(continued ? { continued } : {}) }
      page = null
      return view
    },
  }
}

// ── Tracker ───────────────────────────────────────────────────────────────────

export interface TrackerEnv {
  now(): number
  uuid(): string
  hasConsent(): boolean
  /** Kill switch (NEXT_PUBLIC_ACTIVITY_TRACKING=off) or automation (navigator.webdriver). */
  disabled(): boolean
  consentVersion: number
  ctx?(): TrackBatch['ctx']
  /** `campaign` is only given on page entry: a different campaign than the session's starts a new session. */
  touchSession(opts?: { campaign?: string | null }): { id: string; isNew: boolean }
  /** Campaign key of the page being entered (see session.ts campaignKey). */
  campaign?(): string | null
  clearSession(): void
  /** Meta for `explore.session_start` (entry, landingRoute, utm*), unsanitized. */
  sessionStartMeta(): Record<string, unknown>
  /** Path of the page being viewed right now, if it is trackable. */
  currentPath(): string | undefined
  sanitize(type: ClientActivityType, meta: unknown): ClientMeta
  /** Resolves true when the request was delivered or must not be retried (HTTP 4xx), false on network/5xx failure. */
  send(body: string, mode: 'fetch' | 'beacon'): Promise<boolean>
  setTimer(fn: () => void, ms: number): unknown
  clearTimer(handle: unknown): void
}

export function createTracker(env: TrackerEnv) {
  let queue: QueuedEvent[] = []
  let timer: unknown = null
  let lastSid: string | null = null
  const deduper = createDeduper()

  const stopTimer = () => {
    if (timer !== null) env.clearTimer(timer)
    timer = null
  }
  const active = () => !env.disabled() && env.hasConsent()

  function push(type: ClientActivityType, meta: unknown, path: string | undefined, sid: string, at: number = env.now()) {
    const m = env.sanitize(type, meta)
    queue = enqueueBounded(queue, { id: env.uuid(), t: type, at, sid, ...(path ? { p: path } : {}), ...(Object.keys(m).length ? { m } : {}) })
  }

  /** Continues/rotates the session; a new one opens with `explore.session_start`. `entry`: a page is being entered (campaign-aware). */
  function ensureSession(entry = false): string {
    const { id, isNew } = env.touchSession(entry ? { campaign: env.campaign?.() ?? null } : undefined)
    lastSid = id
    if (isNew) push('explore.session_start', env.sessionStartMeta(), env.currentPath(), id)
    return id
  }

  function schedule() {
    if (queue.length >= FLUSH_SIZE) flush()
    else if (timer === null) timer = env.setTimer(() => flush(), FLUSH_INTERVAL_MS)
  }

  async function sendWithRetry(body: string) {
    if (await env.send(body, 'fetch')) return
    await new Promise<void>((resolve) => env.setTimer(resolve, RETRY_DELAY_MS))
    // Same body, same event ids: the server dedupes if the first attempt actually landed.
    if (env.hasConsent()) await env.send(body, 'fetch')
  }

  /** Sends everything queued. `unload` (page hide) uses sendBeacon, which survives navigation. */
  function flush(unload = false) {
    stopTimer()
    if (!active()) {
      queue = []
      return
    }
    while (queue.length) {
      const { batch, rest } = takeBatch(queue)
      queue = rest
      const body = JSON.stringify(buildBatch(batch, env.now(), env.consentVersion, env.ctx?.()))
      if (unload) void env.send(body, 'beacon')
      else void sendWithRetry(body)
    }
  }

  function track(type: ClientActivityType, meta?: unknown, path: string | undefined = env.currentPath()) {
    if (!active()) return
    if (deduper.isDuplicate(`${type}|${path ?? ''}`, env.now())) return
    push(type, meta, path, ensureSession())
    schedule()
  }

  return {
    track,
    /** Marks a page entry: starts the session (and its `session_start`) before any other event of the visit. */
    enter() {
      if (active()) ensureSession(true)
    },
    /**
     * `explore.page_view` for a page that was just left. It belongs to the session it was viewed in: leaving a page never
     * starts a new session (an idle-expired visit's last page stays in that visit, and the next page opens the new one).
     * Placed at the time the page was entered. The short remainder of a page after a login/logout is not a new view.
     */
    pageView(view: PageView) {
      if (!active()) return
      if (view.continued && view.dwellMs < CONTINUATION_MIN_MS) return
      if (deduper.isDuplicate(`explore.page_view|${view.path}`, env.now())) return
      const at = typeof view.enteredAt === 'number' && view.enteredAt > 0 && view.enteredAt <= env.now() ? view.enteredAt : env.now()
      push('explore.page_view', { route: view.route, dwellMs: view.dwellMs, scrollPct: view.scrollPct, ref: view.ref, ...(view.continued ? { cont: 1 } : {}) }, view.path, lastSid ?? ensureSession(), at)
      schedule()
    },
    flush,
    /** Consent withdrawn: drop the queue, tell the server to forget this browser, forget the session. */
    revoke() {
      stopTimer()
      queue = []
      deduper.clear()
      void env.send(JSON.stringify(buildRevokeBatch(lastSid ?? `s_${env.uuid()}`, env.now(), env.consentVersion)), 'beacon')
      lastSid = null
      env.clearSession()
    },
    /** Queue length, for tests. */
    size: () => queue.length,
  }
}

export type Tracker = ReturnType<typeof createTracker>
