/**
 * Browser-side mirror of the backend activity catalog (payload-backend/src/lib/activity/catalog.ts), limited to the
 * event types the browser may send. The server re-validates everything; this copy only keeps the payload small and
 * clean before it leaves the device. tests/activity-catalog.test.mjs fails if the two lists drift.
 *
 * Self-contained on purpose (no imports) so it can be unit-tested directly under node.
 */

type FieldSpec =
  | { k: 'slug'; max: number }
  | { k: 'route' }
  | { k: 'int'; min: number; max: number }
  | { k: 'num'; min: number; max: number }
  | { k: 'enum'; values: readonly string[] }

const slug = (max = 40): FieldSpec => ({ k: 'slug', max })
const route = (): FieldSpec => ({ k: 'route' })
const int = (min = 0, max = 1e9): FieldSpec => ({ k: 'int', min, max })
const num = (min = 0, max = 1e9): FieldSpec => ({ k: 'num', min, max })
const oneOf = (...values: string[]): FieldSpec => ({ k: 'enum', values })

const KIND = oneOf('app', 'private_app', 'product', 'course', 'workshop', 'bounty', 'blog', 'community_generation', 'multigen_chat', 'shared_chat', 'media')
const OUTPUT_KIND = oneOf('image', 'text', 'video', 'audio', 'chat')
const PURCHASE = oneOf('joules', 'product', 'app', 'app_prompt', 'private_app', 'course', 'workshop', 'game', 'storage', 'bounty_package')
const METHOD_OR_ONE_TAP = oneOf('email', 'google', 'github', 'phone', 'one_tap')

/** Event types the browser may send, with the meta fields each one may carry. Keep in step with the backend catalog. */
export const CLIENT_EVENT_SPECS = {
  'auth.signup_started': { method: METHOD_OR_ONE_TAP },
  'auth.login_started': { method: METHOD_OR_ONE_TAP },
  'auth.password_reset_requested': {},
  'explore.session_start': { entry: oneOf('direct', 'internal', 'external', 'search_engine', 'social', 'campaign'), landingRoute: route(), utmSource: slug(40), utmMedium: slug(40), utmCampaign: slug(60), source: oneOf('google', 'bing', 'duckduckgo', 'yahoo', 'yandex', 'baidu', 'ecosia', 'brave', 'perplexity', 'chatgpt', 'gemini', 'claude', 'copilot', 'facebook', 'instagram', 'whatsapp', 'linkedin', 'x', 'youtube', 'reddit', 'telegram', 'pinterest', 'quora', 'threads', 'github', 'email', 'other') },
  'explore.page_view': { route: route(), dwellMs: int(0, 3_600_000), scrollPct: int(0, 100), ref: oneOf('internal', 'external', 'direct'), cont: int(0, 1) },
  'search.filtered': { surface: oneOf('apps', 'models', 'products', 'bounties', 'blogs', 'courses', 'prompts', 'other'), qLen: int(0, 200), results: int(0, 10_000) },
  'engage.cta_clicked': { cta: oneOf('generate', 'run_app', 'buy_joules', 'plan_select', 'signup_prompt', 'create_app', 'create_bounty', 'create_product', 'create_blog', 'apply_bounty', 'play_game', 'share', 'download', 'contact') },
  'engage.paywall_shown': { reason: oneOf('insufficient_balance', 'free_tier_exhausted', 'guest_limit', 'premium_only') },
  'engage.auth_wall_shown': { route: route() },
  'engage.error_shown': { code: oneOf('generation_failed', 'payment_failed', 'rate_limited', 'upload_failed', 'network') },
  'engage.output_shared': { kind: OUTPUT_KIND },
  'engage.output_downloaded': { kind: OUTPUT_KIND },
  'engage.onboarding_step': { step: oneOf('started', 'profile', 'interests', 'completed', 'skipped') },
  'create.started': { kind: KIND },
  'create.draft_saved': { kind: KIND },
  'commerce.checkout_started': { purchase: PURCHASE, value: num(0, 1e7) },
  'commerce.plan_selected': { plan: slug(40) },
  'game.page_viewed': { game: oneOf('image_guess', 'daily_challenge', 'prompt_debugger') },
  'referral.link_copied': {},
} as const satisfies Record<string, Record<string, FieldSpec>>

export type ClientActivityType = keyof typeof CLIENT_EVENT_SPECS
export const CLIENT_ACTIVITY_TYPES = Object.keys(CLIENT_EVENT_SPECS) as ClientActivityType[]

export const isClientActivityType = (t: unknown): t is ClientActivityType =>
  typeof t === 'string' && Object.prototype.hasOwnProperty.call(CLIENT_EVENT_SPECS, t)

export const CLIENT_META_MAX_BYTES = 512

export type ClientMeta = Record<string, string | number | boolean>

const SLUG_RE = /^[a-z0-9][a-z0-9_-]*$/i
const ROUTE_RE = /^\/[A-Za-z0-9\-_./\[\]:~]{0,119}$/

function cleanField(spec: FieldSpec, v: unknown): string | number | undefined {
  switch (spec.k) {
    case 'slug':
      return typeof v === 'string' && v.length <= spec.max && SLUG_RE.test(v) ? v : undefined
    case 'route':
      return typeof v === 'string' && v.length <= 120 && ROUTE_RE.test(v) ? v : undefined
    case 'int': {
      if (typeof v !== 'number' || !Number.isFinite(v)) return undefined
      const n = Math.round(v)
      return n >= spec.min && n <= spec.max ? n : undefined
    }
    case 'num': {
      if (typeof v !== 'number' || !Number.isFinite(v)) return undefined
      const n = Math.round(v * 100) / 100
      return n >= spec.min && n <= spec.max ? n : undefined
    }
    case 'enum':
      return typeof v === 'string' && spec.values.includes(v) ? v : undefined
  }
}

/** Keeps only the declared, valid meta fields for `type`; drops everything (empty object) if it would exceed 512 B. */
export function sanitizeClientMeta(type: ClientActivityType, meta: unknown): ClientMeta {
  const specs = CLIENT_EVENT_SPECS[type] as Record<string, FieldSpec>
  const out: ClientMeta = {}
  if (!meta || typeof meta !== 'object' || Array.isArray(meta)) return out
  const src = meta as Record<string, unknown>
  for (const key of Object.keys(specs)) {
    if (!Object.prototype.hasOwnProperty.call(src, key)) continue
    const v = cleanField(specs[key], src[key])
    if (v !== undefined) out[key] = v
  }
  return JSON.stringify(out).length > CLIENT_META_MAX_BYTES ? {} : out
}

// ── Legacy analytics hub → activity events ────────────────────────────────────

type Props = Record<string, unknown>

export interface LegacyMapping {
  type: ClientActivityType
  /** Builds the (unsanitized) meta from the legacy event's props; only whitelisted values may be returned. */
  pick: (props: Props) => Props
}

const str = (v: unknown): string | undefined => (typeof v === 'string' ? v : undefined)
const toSlug = (v: unknown): string | undefined => {
  const s = str(v)?.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40)
  return s || undefined
}
const OUTPUT_KINDS: Record<string, string> = { image: 'image', text: 'text', video: 'video', audio: 'audio', chat: 'chat' }
const PURCHASES: Record<string, string> = { joules: 'joules', product: 'product', app: 'app', app_prompt: 'app_prompt', private_app: 'private_app', course: 'course', workshop: 'workshop', game: 'game', storage: 'storage', bounty_package: 'bounty_package' }
const outputKind = (p: Props) => ({ kind: OUTPUT_KINDS[str(p.output_type) ?? ''] })
const createKind = (kind: string) => () => ({ kind })

/**
 * Legacy `track()` event name → activity event. Events the server already records (CONTENT_LIKED, USER_FOLLOWED,
 * PAYOUT_REQUESTED, GAME_ROUND_SUBMITTED, DAILY_CHALLENGE_STARTED/COMPLETED/FORFEITED, CONTACT_FORM_SUBMITTED) are
 * deliberately absent.
 */
export const LEGACY_EVENT_MAP: Record<string, LegacyMapping> = {
  AUTH_SIGNUP_STARTED: { type: 'auth.signup_started', pick: () => ({}) },
  AUTH_LOGIN_STARTED: { type: 'auth.login_started', pick: () => ({}) },
  AUTH_PASSWORD_RESET_REQUESTED: { type: 'auth.password_reset_requested', pick: () => ({}) },
  GENERATE_CLICKED: { type: 'engage.cta_clicked', pick: () => ({ cta: 'generate' }) },
  CHECKOUT_STARTED: { type: 'commerce.checkout_started', pick: (p) => ({ purchase: PURCHASES[str(p.purchase_type) ?? ''], value: typeof p.value === 'number' ? p.value : undefined }) },
  PLAN_SELECTED: { type: 'commerce.plan_selected', pick: (p) => ({ plan: toSlug(p.plan_name) ?? toSlug(p.plan_id) }) },
  OUTPUT_SHARED: { type: 'engage.output_shared', pick: outputKind },
  OUTPUT_DOWNLOADED: { type: 'engage.output_downloaded', pick: outputKind },
  REFERRAL_LINK_COPIED: { type: 'referral.link_copied', pick: () => ({}) },
  ONBOARDING_STARTED: { type: 'engage.onboarding_step', pick: () => ({ step: 'started' }) },
  ONBOARDING_COMPLETED: { type: 'engage.onboarding_step', pick: () => ({ step: 'completed' }) },
  PRODUCT_CREATE_STARTED: { type: 'create.started', pick: createKind('product') },
  BLOG_CREATE_STARTED: { type: 'create.started', pick: createKind('blog') },
  BOUNTY_CREATE_STARTED: { type: 'create.started', pick: createKind('bounty') },
  AI_APP_CREATE_STARTED: { type: 'create.started', pick: createKind('app') },
  BOUNTY_DRAFT_SAVED: { type: 'create.draft_saved', pick: createKind('bounty') },
  SEARCH_PERFORMED: { type: 'search.filtered', pick: (p) => ({ surface: 'other', qLen: typeof p.query_length === 'number' ? p.query_length : undefined }) },
  DAILY_CHALLENGE_PAGE_VIEWED: { type: 'game.page_viewed', pick: () => ({ game: 'daily_challenge' }) },
  DAILY_CHALLENGE_PLAY_CLICKED: { type: 'engage.cta_clicked', pick: () => ({ cta: 'play_game' }) },
}
