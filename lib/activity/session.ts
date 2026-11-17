/**
 * Activity session: a random id kept in sessionStorage, rotated after 30 minutes of inactivity, and mirrored to a
 * short-lived cookie (`rp_sid`) so server-side events (runs, purchases) can be attributed to the same visit.
 * Only ever touched after analytics consent. The pure helpers are separated from the browser shell for testing.
 */

export const SESSION_STORAGE_KEY = 'rp_sid_v1'
export const SESSION_COOKIE = 'rp_sid'
export const SESSION_IDLE_MS = 30 * 60 * 1000

export interface StoredSession {
  id: string
  /** Epoch ms of the last activity in this session. */
  last: number
  /** Campaign (utm_source|utm_medium|utm_campaign) the session was opened by, if any. */
  campaign?: string
}

export const newSessionId = (): string => `s_${crypto.randomUUID()}`

export function parseStoredSession(raw: string | null): StoredSession | null {
  try {
    const v = raw ? JSON.parse(raw) : null
    if (!(v && typeof v.id === 'string' && /^s_[0-9a-f-]{36}$/.test(v.id) && Number.isFinite(v.last))) return null
    return { id: v.id, last: v.last, ...(typeof v.campaign === 'string' && v.campaign.length <= 200 ? { campaign: v.campaign } : {}) }
  } catch {
    return null
  }
}

/**
 * Continues the stored session unless it is missing, idle for 30+ minutes, or the visitor arrives through a DIFFERENT
 * campaign link (`campaign`, only passed on page entry) — like Google Analytics, a new campaign starts a new session so
 * the campaign gets the visit. Arriving without campaign parameters never ends a session.
 */
export function rotateSession(
  stored: StoredSession | null,
  now: number,
  makeId: () => string = newSessionId,
  campaign?: string | null,
): { session: StoredSession; isNew: boolean } {
  const fresh = stored && now - stored.last < SESSION_IDLE_MS && now >= stored.last
  const newCampaign = !!campaign && campaign !== stored?.campaign
  if (stored && fresh && !newCampaign) return { session: { ...stored, last: now }, isNew: false }
  return { session: { id: makeId(), last: now, ...(campaign ? { campaign } : {}) }, isNew: true }
}

/** The campaign of a URL query (`utm_source|utm_medium|utm_campaign`, lower-cased), or null when it has none. */
export function campaignKey(search: string): string | null {
  try {
    const p = new URLSearchParams(search)
    const parts = ['utm_source', 'utm_medium', 'utm_campaign'].map((k) => (p.get(k) ?? '').trim().toLowerCase().slice(0, 60))
    return parts.some(Boolean) ? parts.join('|') : null
  } catch {
    return null
  }
}

/**
 * `rp_sid` Set-Cookie value. `domain` (NEXT_PUBLIC_ACTIVITY_COOKIE_DOMAIN, set in production only) is honoured only when
 * the current host sits under it, so local/preview hosts fall back to a host-only cookie instead of being rejected.
 */
export function buildSessionCookie(id: string, opts: { domain?: string; hostname: string; secure: boolean; maxAge?: number }): string {
  const domain = opts.domain?.trim().toLowerCase()
  const bare = domain?.replace(/^\./, '')
  const useDomain = !!bare && (opts.hostname === bare || opts.hostname.endsWith(`.${bare}`))
  return [
    `${SESSION_COOKIE}=${id}`,
    'Path=/',
    `Max-Age=${opts.maxAge ?? SESSION_IDLE_MS / 1000}`,
    'SameSite=Lax',
    ...(useDomain ? [`Domain=${domain}`] : []),
    ...(opts.secure ? ['Secure'] : []),
  ].join('; ')
}

// ── session_start metadata ────────────────────────────────────────────────────

type Entry = 'direct' | 'internal' | 'external' | 'search_engine' | 'social' | 'campaign'

const SEARCH_HOSTS = /(^|\.)(google|bing|duckduckgo|yahoo|baidu|yandex|ecosia|brave|startpage|perplexity)\./i
const SOCIAL_HOSTS = /(^|\.)(facebook|instagram|twitter|linkedin|reddit|youtube|pinterest|whatsapp|telegram|threads|quora)\.|(^|\.)(t\.co|x\.com|lnkd\.in|t\.me|fb\.com|wa\.me)$/i

/** Named traffic sources the admin live feed shows ("· Instagram"). Must match the catalog's `source` enum (backend + catalog.client). */
export const TRAFFIC_SOURCES = [
  'google', 'bing', 'duckduckgo', 'yahoo', 'yandex', 'baidu', 'ecosia', 'brave', 'perplexity', 'chatgpt', 'gemini', 'claude', 'copilot',
  'facebook', 'instagram', 'whatsapp', 'linkedin', 'x', 'youtube', 'reddit', 'telegram', 'pinterest', 'quora', 'threads', 'github', 'email', 'other',
] as const
export type TrafficSource = (typeof TRAFFIC_SOURCES)[number]

// Ordered: the specific products of a company (Gemini, Copilot) before the company's search engine.
const SOURCE_RULES: Array<[RegExp, TrafficSource]> = [
  [/(^|[.-])(chatgpt|openai)([.-]|$)/, 'chatgpt'],
  [/(^|[.-])gemini([.-]|$)|bard\.google/, 'gemini'],
  [/(^|[.-])claude([.-]|$)|anthropic/, 'claude'],
  [/(^|[.-])copilot([.-]|$)/, 'copilot'],
  [/(^|[.-])perplexity([.-]|$)/, 'perplexity'],
  [/(^|[.-])instagram([.-]|$)|(^|[.-])ig$/, 'instagram'],
  [/(^|[.-])(facebook|fb)([.-]|$)|(^|\.)fb\.me$/, 'facebook'],
  [/(^|[.-])whatsapp([.-]|$)|(^|\.)wa\.me$|(^|[.-])wa$/, 'whatsapp'],
  [/(^|[.-])linkedin([.-]|$)|(^|\.)lnkd\.in$/, 'linkedin'],
  [/(^|[.-])(twitter)([.-]|$)|(^|\.)(t\.co|x\.com)$|^x$/, 'x'],
  [/(^|[.-])youtube([.-]|$)|(^|\.)youtu\.be$|^yt$/, 'youtube'],
  [/(^|[.-])reddit([.-]|$)/, 'reddit'],
  [/(^|[.-])telegram([.-]|$)|(^|\.)t\.me$/, 'telegram'],
  [/(^|[.-])pinterest([.-]|$)|(^|\.)pin\.it$/, 'pinterest'],
  [/(^|[.-])quora([.-]|$)/, 'quora'],
  [/(^|[.-])threads([.-]|$)/, 'threads'],
  [/(^|[.-])github([.-]|$)/, 'github'],
  [/(^|[.-])google([.-]|$)/, 'google'],
  [/(^|[.-])bing([.-]|$)/, 'bing'],
  [/(^|[.-])duckduckgo([.-]|$)/, 'duckduckgo'],
  [/(^|[.-])yahoo([.-]|$)/, 'yahoo'],
  [/(^|[.-])yandex([.-]|$)/, 'yandex'],
  [/(^|[.-])baidu([.-]|$)/, 'baidu'],
  [/(^|[.-])ecosia([.-]|$)/, 'ecosia'],
  [/(^|[.-])brave([.-]|$)/, 'brave'],
  [/(^|[.-])(e?mail|newsletter|gmail|outlook)([.-]|$)/, 'email'],
]

/** A referrer host ("l.instagram.com", "com.google.android.gm") or a utm_source value ("ig", "chatgpt.com") as a named source. */
export function trafficSourceOf(token: string | null | undefined): TrafficSource | undefined {
  const t = token?.trim().toLowerCase()
  if (!t) return undefined
  for (const [re, source] of SOURCE_RULES) if (re.test(t)) return source
  return undefined
}

const toSlug = (v: string | null, max: number): string | undefined => {
  const s = v?.trim().toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, max).replace(/-+$/, '')
  return s || undefined
}

function referrerHost(referrer: string): string | null {
  try {
    return referrer ? new URL(referrer).hostname.toLowerCase() : null
  } catch {
    return null
  }
}

/** How the visit arrived: campaign (any utm_*) beats referrer classification. Also used for `explore.page_view.ref`. */
export function classifyReferrer(referrer: string, ownHost: string): 'direct' | 'internal' | 'external' {
  const host = referrerHost(referrer)
  if (!host) return 'direct'
  const bare = (h: string) => h.toLowerCase().replace(/^www\./, '')
  return bare(host) === bare(ownHost) ? 'internal' : 'external'
}

export function deriveSessionStart(input: { referrer: string; ownHost: string; search: string; landingRoute?: string }): Record<string, string> {
  let params: URLSearchParams
  try {
    params = new URLSearchParams(input.search)
  } catch {
    params = new URLSearchParams()
  }
  const utmSource = toSlug(params.get('utm_source'), 40)
  const utmMedium = toSlug(params.get('utm_medium'), 40)
  const utmCampaign = toSlug(params.get('utm_campaign'), 60)

  const ref = classifyReferrer(input.referrer, input.ownHost)
  const host = referrerHost(input.referrer) ?? ''
  let entry: Entry
  if (utmSource || utmMedium || utmCampaign) entry = 'campaign'
  else if (ref !== 'external') entry = ref
  else if (SEARCH_HOSTS.test(host)) entry = 'search_engine'
  else if (SOCIAL_HOSTS.test(host)) entry = 'social'
  else entry = 'external'

  const out: Record<string, string> = { entry }
  if (input.landingRoute) out.landingRoute = input.landingRoute
  if (utmSource) out.utmSource = utmSource
  if (utmMedium) out.utmMedium = utmMedium
  if (utmCampaign) out.utmCampaign = utmCampaign
  // Named source. A campaign is named by its utm_source (an unknown one is 'other', and the admin feed then shows the
  // utm_source text itself); otherwise by the referring site, unknown sites being 'other'. Direct / internal visits: none.
  const utmRaw = params.get('utm_source')
  const source = utmSource ? trafficSourceOf(utmRaw) ?? 'other' : ref === 'external' ? trafficSourceOf(host) ?? 'other' : undefined
  if (source) out.source = source
  return out
}

// ── Browser shell ─────────────────────────────────────────────────────────────

/** Continues or rotates the session and refreshes the mirrored cookie (sliding 30 min). Storage failures degrade to a per-call id. */
export function touchSession(now: number = Date.now(), campaign?: string | null): { id: string; isNew: boolean } {
  let stored: StoredSession | null = null
  try {
    stored = parseStoredSession(window.sessionStorage.getItem(SESSION_STORAGE_KEY))
  } catch {
    /* storage blocked: every call looks like a new session, which the server dedupes by id anyway */
  }
  const { session, isNew } = rotateSession(stored, now, newSessionId, campaign)
  try {
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session))
  } catch {
    /* ignore */
  }
  try {
    document.cookie = buildSessionCookie(session.id, {
      domain: process.env.NEXT_PUBLIC_ACTIVITY_COOKIE_DOMAIN,
      hostname: location.hostname,
      secure: location.protocol === 'https:',
    })
  } catch {
    /* ignore */
  }
  return { id: session.id, isNew }
}

/** Forgets the session (consent withdrawn): drops the stored id and expires the mirrored cookie. */
export function clearSession(): void {
  try {
    window.sessionStorage.removeItem(SESSION_STORAGE_KEY)
  } catch {
    /* ignore */
  }
  try {
    document.cookie = buildSessionCookie('', {
      domain: process.env.NEXT_PUBLIC_ACTIVITY_COOKIE_DOMAIN,
      hostname: location.hostname,
      secure: location.protocol === 'https:',
      maxAge: 0,
    })
  } catch {
    /* ignore */
  }
}
