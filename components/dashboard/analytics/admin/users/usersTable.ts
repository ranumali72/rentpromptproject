/**
 * Pure logic behind the admin "All users" table and its drawer (no runtime imports: unit-tested with plain node).
 * Column layout, URL state, cursor paging, request params and small formatters live here so the components stay thin.
 */
import type { ActivityCategory, AdminUserSort, AuthMethod } from './activityTypes'

// ───────────────────────── Table state ─────────────────────────

export type ActorView = 'users' | 'guests'
export type ProviderFilter = 'all' | AuthMethod
export type StatusFilter = 'all' | 'active' | 'suspended' | 'blocked'
export type VerifiedFilter = 'all' | 'yes' | 'no'
/** `customers`: everyone except staff (role admin). */
export type RoleFilter = 'all' | 'customers' | 'user' | 'admin'
export type ScopeFilter = 'all' | 'signedUp' | 'active'

export interface UsersState {
  actor: ActorView
  q: string
  provider: ProviderFilter
  status: StatusFilter
  verified: VerifiedFilter
  role: RoleFilter
  scope: ScopeFilter
  sort: AdminUserSort
}

export const PROVIDERS: readonly AuthMethod[] = ['google', 'github', 'email', 'phone']
export const STATUSES: readonly Exclude<StatusFilter, 'all'>[] = ['active', 'suspended', 'blocked']
export const VERIFIED: readonly Exclude<VerifiedFilter, 'all'>[] = ['yes', 'no']
export const ROLES: readonly Exclude<RoleFilter, 'all'>[] = ['customers', 'user', 'admin']
export const ROLE_LABEL: Record<Exclude<RoleFilter, 'all'>, string> = { customers: 'Customers (no staff)', user: 'User', admin: 'Admin (staff)' }
const SCOPES: Record<ActorView, readonly ScopeFilter[]> = { users: ['all', 'signedUp', 'active'], guests: ['all', 'active'] }

/** Sorts each view supports (the backend serves guests from the activity summary only), with their menu labels. */
export const SORT_OPTIONS: Record<ActorView, ReadonlyArray<{ value: AdminUserSort; label: string }>> = {
  users: [
    { value: 'newest', label: 'Newest signups' },
    { value: 'oldest', label: 'Oldest signups' },
    { value: 'lastSeen', label: 'Recently active' },
    { value: 'mostActive', label: 'Most active' },
    { value: 'mostRuns', label: 'Most runs' },
    { value: 'topSpend', label: 'Top spenders (₹, lifetime)' },
    { value: 'balance', label: 'Highest balance' },
    { value: 'lastLogin', label: 'Latest login' },
  ],
  guests: [
    { value: 'lastSeen', label: 'Recently active' },
    { value: 'mostActive', label: 'Most active' },
    { value: 'mostRuns', label: 'Most runs' },
    { value: 'topSpend', label: 'Top spenders (₹, lifetime)' },
  ],
}

/**
 * Lifetime Joule spend: offered next to the rupee ordering wherever activity orderings are (rupees and Joules are never
 * converted, so "top spender" exists in each unit). Kept out of SORT_OPTIONS / sortOptionsFor so their documented lists
 * stay as they are; `sortChoicesFor` is what the UI, the URL parser and withValidSort use.
 */
const JOULE_SPEND_SORT = { value: 'topSpendJoules', label: 'Top spenders (Joules, lifetime)' } as const

export const defaultSort = (actor: ActorView): AdminUserSort => (actor === 'guests' ? 'lastSeen' : 'newest')

const ACCOUNT_SORTS: readonly AdminUserSort[] = ['newest', 'oldest', 'balance', 'lastLogin']

/**
 * Orderings that keep the list's meaning (mirrors the backend): "signed up in the period" is read from the accounts,
 * so it orders by account fields; "active in the period" is tracked activity, so it orders by activity.
 */
export function sortOptionsFor(actor: ActorView, scope: ScopeFilter): ReadonlyArray<{ value: AdminUserSort; label: string }> {
  const all = SORT_OPTIONS[actor]
  if (actor === 'guests' || scope === 'all') return all
  return all.filter((o) => (scope === 'signedUp' ? ACCOUNT_SORTS.includes(o.value) : !ACCOUNT_SORTS.includes(o.value)))
}

/** Every ordering the menu offers for a view and period: {@link sortOptionsFor} plus the Joule-spend ordering. */
export function sortChoicesFor(actor: ActorView, scope: ScopeFilter): ReadonlyArray<{ value: AdminUserSort; label: string }> {
  const options = sortOptionsFor(actor, scope)
  return options.some((o) => o.value === 'topSpend') ? [...options, JOULE_SPEND_SORT] : options
}

/** The state with a sort its scope supports (the first supported one when the current sort no longer fits). */
export function withValidSort(s: UsersState): UsersState {
  const options = sortChoicesFor(s.actor, s.scope)
  return options.some((o) => o.value === s.sort) ? s : { ...s, sort: options[0].value }
}

/**
 * Default period of the list. `windowed` = the page has a date range other than "All time": registered users then
 * default to the people who signed up in that window (what the "New users" card counts), so the table answers
 * "who came in this period" without opening Filters. Guests and the all-time view list everyone.
 */
export const defaultScope = (actor: ActorView, windowed = false): ScopeFilter => (actor === 'users' && windowed ? 'signedUp' : 'all')

/**
 * Default role filter. When the list defaults to "signed up in this window" it also leaves staff (role admin) out, as
 * the "New users" card does (metricDefinitions STAFF_ROLES), so the heading count equals the card. "Any role" stays one
 * click away (and is kept in the URL as urole=all).
 */
/** Staff are hidden by default only on the "signed up in this window" list, which must equal the New users card (staff
 *  excluded). Any other period (all time, active) lists every account unless the admin picks a role. */
export const defaultRole = (actor: ActorView, windowed = false, scope: ScopeFilter = defaultScope(actor, windowed)): RoleFilter =>
  actor === 'users' && scope === 'signedUp' ? 'customers' : 'all'

export const defaultUsersState = (actor: ActorView = 'users', windowed = false): UsersState => ({
  actor,
  q: '',
  provider: 'all',
  status: 'all',
  verified: 'all',
  role: defaultRole(actor, windowed),
  scope: defaultScope(actor, windowed),
  sort: defaultSort(actor),
})

/**
 * Number of filters that narrow the list (search, sort and the Users/Guests view are not counted). The default role of
 * the view (staff left out of a windowed signup list) is not counted: it is what the stat cards count too.
 */
export function activeFilterCount(s: UsersState, windowed = false): number {
  return [s.provider !== 'all', s.status !== 'all', s.verified !== 'all', s.role !== defaultRole(s.actor, windowed, s.scope), s.scope !== 'all'].filter(Boolean).length
}

/** Search text as the backend accepts it: control characters removed, at most 80 chars, at least 2 (else no search). */
export function normaliseQuery(q: string): string {
  const t = q.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 80)
  return t.length >= 2 ? t : ''
}

/**
 * A route template as an admin reads it: optional catch-alls disappear and dynamic segments become "…"
 * ("/generate/models/[[...filter]]" -> "/generate/models", "/generate/image/[slug]" -> "/generate/image/…").
 * Also applied to labels that embed a route ("Viewed /blog/[slug]").
 */
export function prettyRoute(text: string): string {
  const out = text
    .replace(/\/\[\[\.\.\.[^\]]+\]\]/g, '')
    .replace(/\[\.\.\.[^\]]+\]/g, '…')
    .replace(/\[[^\]]+\]/g, '…')
  return out === '' ? '/' : out
}

// ───────────────────────── Columns ─────────────────────────

export type ColumnId = 'user' | 'provider' | 'verified' | 'signedUp' | 'referred' | 'stage' | 'status' | 'lastSeen' | 'activity' | 'runs' | 'spend' | 'balance' | 'lastLogin' | 'logins' | 'country' | 'device'

export interface ColumnDef {
  id: ColumnId
  label: string
  defaultVisible: boolean
  /** Always shown (the picker cannot hide it). */
  locked?: boolean
  actors: readonly ActorView[]
  align?: 'left' | 'right'
  /** Sortable columns: the backend sort a click selects, and the opposite direction when the server has one. */
  sort?: { desc: AdminUserSort; asc?: AdminUserSort }
}

const BOTH: readonly ActorView[] = ['users', 'guests']
const USERS_ONLY: readonly ActorView[] = ['users']

// Default layout is built for signup analysis — who joined, how, whether they verified, whether someone referred them
// and how far they got — plus the account's status and recency. Country and device stay opt-in: they describe where
// the person was LAST seen, not where they signed up, so showing them next to "Joined" would read as acquisition data.
export const COLUMNS: readonly ColumnDef[] = [
  { id: 'user', label: 'User', defaultVisible: true, locked: true, actors: BOTH },
  { id: 'provider', label: 'Sign-up method', defaultVisible: true, actors: USERS_ONLY },
  { id: 'verified', label: 'Verified', defaultVisible: true, actors: USERS_ONLY },
  { id: 'signedUp', label: 'Joined', defaultVisible: true, actors: USERS_ONLY, sort: { desc: 'newest', asc: 'oldest' } },
  { id: 'referred', label: 'Referred', defaultVisible: true, actors: USERS_ONLY },
  { id: 'stage', label: 'Stage', defaultVisible: true, actors: BOTH },
  { id: 'status', label: 'Status', defaultVisible: true, actors: USERS_ONLY },
  { id: 'lastSeen', label: 'Last seen', defaultVisible: true, actors: BOTH, sort: { desc: 'lastSeen' } },
  { id: 'activity', label: 'Activity', defaultVisible: false, actors: BOTH, sort: { desc: 'mostActive' } },
  { id: 'runs', label: 'Runs', defaultVisible: false, actors: BOTH, align: 'right', sort: { desc: 'mostRuns' } },
  // Lifetime totals, whatever the date range: the label says so.
  { id: 'spend', label: 'Spend (lifetime)', defaultVisible: false, actors: BOTH, align: 'right', sort: { desc: 'topSpend' } },
  { id: 'balance', label: 'Balance', defaultVisible: false, actors: USERS_ONLY, align: 'right', sort: { desc: 'balance' } },
  { id: 'lastLogin', label: 'Last login', defaultVisible: false, actors: USERS_ONLY, sort: { desc: 'lastLogin' } },
  { id: 'logins', label: 'Logins', defaultVisible: false, actors: USERS_ONLY, align: 'right' },
  { id: 'country', label: 'Country', defaultVisible: false, actors: BOTH },
  { id: 'device', label: 'Device', defaultVisible: false, actors: BOTH },
]

export const DEFAULT_VISIBLE: readonly ColumnId[] = COLUMNS.filter((c) => c.defaultVisible).map((c) => c.id)

const isColumnId = (v: unknown): v is ColumnId => typeof v === 'string' && COLUMNS.some((c) => c.id === v)

/** Columns to render for a view, in table order, from the admin's chosen ids. */
export const visibleColumns = (actor: ActorView, ids: readonly ColumnId[]): ColumnDef[] =>
  COLUMNS.filter((c) => c.actors.includes(actor) && (c.locked || ids.includes(c.id)))

/** aria-sort for a column header and the sort a click selects. */
export function columnSort(col: ColumnDef, current: AdminUserSort): { aria: 'ascending' | 'descending' | 'none'; next: AdminUserSort } | null {
  if (!col.sort) return null
  const { desc, asc } = col.sort
  const aria = current === desc ? 'descending' : asc && current === asc ? 'ascending' : 'none'
  return { aria, next: current === desc && asc ? asc : desc }
}

// ───────────────────────── Column preferences (ids only, never API data) ─────────────────────────

// v2: the default layout changed (signup analysis columns); bumping the key gives every admin the new defaults once.
export const COLUMN_PREFS_KEY = 'rp_admin_users_cols_v2'

type KeyValueStore = Pick<Storage, 'getItem' | 'setItem'>

const browserStorage = (): KeyValueStore | null => {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage
  } catch {
    return null
  }
}

/** Saved visible column ids; anything missing, malformed or unknown falls back to the defaults. */
export function loadColumnPrefs(storage: KeyValueStore | null = browserStorage()): ColumnId[] {
  try {
    const parsed: unknown = JSON.parse(storage?.getItem(COLUMN_PREFS_KEY) ?? 'null')
    if (!Array.isArray(parsed)) return [...DEFAULT_VISIBLE]
    const ids = new Set<ColumnId>(parsed.filter(isColumnId))
    for (const c of COLUMNS) if (c.locked) ids.add(c.id)
    return COLUMNS.filter((c) => ids.has(c.id)).map((c) => c.id)
  } catch {
    return [...DEFAULT_VISIBLE]
  }
}

export function saveColumnPrefs(ids: readonly ColumnId[], storage: KeyValueStore | null = browserStorage()): void {
  try {
    storage?.setItem(COLUMN_PREFS_KEY, JSON.stringify(ids.filter(isColumnId)))
  } catch {
    // Private mode / quota: the choice just does not persist.
  }
}

// ───────────────────────── URL state ─────────────────────────

/** URL keys owned by the table and drawer; AdminAnalyticsView clears them when another section is opened. */
export const USERS_URL_KEYS = ['uq', 'uprov', 'ustatus', 'uverified', 'urole', 'uscope', 'usort', 'uactor', 'user', 'utab'] as const

type Getter = { get(key: string): string | null } | null | undefined

const pick = <T extends string>(raw: string | null | undefined, allowed: readonly T[], fallback: T): T => (allowed.includes(raw as T) ? (raw as T) : fallback)

/** `windowed`: the page has a date range other than "All time" (see `defaultScope`). */
export function parseUsersUrlState(params: Getter, windowed = false): UsersState {
  const get = (k: string) => params?.get(k) ?? null
  const actor: ActorView = get('uactor') === 'guests' ? 'guests' : 'users'
  const base = defaultUsersState(actor, windowed)
  const scope = pick(get('uscope'), SCOPES[actor], base.scope)
  const options = sortChoicesFor(actor, scope).map((o) => o.value)
  const sort = pick(get('usort'), options, options.includes(base.sort) ? base.sort : options[0])
  if (actor === 'guests') return { ...base, scope, sort }
  return {
    ...base,
    q: (get('uq') ?? '').slice(0, 80),
    provider: pick(get('uprov'), PROVIDERS, 'all'),
    status: pick(get('ustatus'), STATUSES, 'all'),
    verified: pick(get('uverified'), VERIFIED, 'all'),
    role: pick<RoleFilter>(get('urole'), ['all', ...ROLES], base.role),
    scope,
    sort,
  }
}

/** URL changes for a state: every key present, defaults as null so the URL stays clean. */
export function toUsersUrlState(s: UsersState, windowed = false): Record<string, string | null> {
  const d = defaultUsersState(s.actor, windowed)
  const diff = <T extends string>(v: T, def: T): string | null => (v === def ? null : v)
  return {
    uactor: s.actor === 'guests' ? 'guests' : null,
    uq: s.q || null,
    uprov: diff(s.provider, d.provider),
    ustatus: diff(s.status, d.status),
    uverified: diff(s.verified, d.verified),
    urole: diff(s.role, d.role),
    uscope: diff(s.scope, d.scope),
    usort: diff(s.sort, d.sort),
  }
}

export const DRAWER_TABS = ['overview', 'activity', 'usage', 'purchases', 'creations'] as const
export type DrawerTab = (typeof DRAWER_TABS)[number]

/** A drawer subject: a user's 24-hex id, or a guest's `g_` key. Nothing else is ever put in a request path. */
export const USER_REF_RE = /^(?:[a-f0-9]{24}|g_[a-f0-9]{32})$/
export const isGuestRef = (ref: string): boolean => ref.startsWith('g_')
/** The id a row opens the drawer with: a user's 24-hex id, or the guest key. */
export const rowRef = (r: { id: string | null; key: string }): string => r.id ?? r.key

/** Guests have no orders or creations, so those tabs are not offered for them. */
export const drawerTabsFor = (ref: string): readonly DrawerTab[] => (isGuestRef(ref) ? ['overview', 'activity', 'usage'] : DRAWER_TABS)

export function parseDrawerUrl(params: Getter): { user: string | null; tab: DrawerTab } {
  const raw = params?.get('user') ?? null
  const user = raw && USER_REF_RE.test(raw) ? raw : null
  const tabs = user ? drawerTabsFor(user) : DRAWER_TABS
  return { user, tab: pick(params?.get('utab'), tabs, 'overview') }
}

// ───────────────────────── Request params (only what the backend documents) ─────────────────────────

export interface WindowParams {
  range: string
  tz: string
  from?: string
  to?: string
}

export type RawParams = Record<string, string | number | undefined>

export function toListParams(s: UsersState, cursor: string | null, limit: number, win: WindowParams): RawParams {
  const filtered = s.actor === 'users'
  return {
    actor: s.actor,
    q: filtered ? normaliseQuery(s.q) || undefined : undefined,
    provider: filtered && s.provider !== 'all' ? s.provider : undefined,
    status: filtered && s.status !== 'all' ? s.status : undefined,
    verified: filtered && s.verified !== 'all' ? s.verified : undefined,
    role: filtered && s.role !== 'all' ? s.role : undefined,
    scope: s.scope !== 'all' ? s.scope : undefined,
    sort: s.sort,
    limit,
    cursor: cursor ?? undefined,
    // The date window only matters when a scope uses it, so changing the range does not refetch an unscoped list.
    ...(s.scope !== 'all' ? win : {}),
  }
}

export interface ActivityFilters {
  categories: ActivityCategory[]
  /** Hide minor events (the server default). */
  keyOnly: boolean
  failsOnly: boolean
  includeGuest: boolean
}

export const DEFAULT_ACTIVITY_FILTERS: ActivityFilters = { categories: [], keyOnly: true, failsOnly: false, includeGuest: true }

export const ACTIVITY_PAGE_SIZE = 50
/** Rows loaded before infinite scroll hands over to a manual "Load more" button. */
export const AUTO_LOAD_LIMIT = 500

export function toActivityParams(f: ActivityFilters, win: WindowParams, cursor: string | null): RawParams {
  return {
    category: f.categories.length ? [...f.categories].sort().join(',') : undefined,
    minor: f.keyOnly ? undefined : 1,
    outcome: f.failsOnly ? 'fail' : undefined,
    includeGuest: f.includeGuest ? undefined : 0,
    limit: ACTIVITY_PAGE_SIZE,
    cursor: cursor ?? undefined,
    ...win,
  }
}

// ───────────────────────── Cursor pager ─────────────────────────

/** cursors[i] fetches page i + 1; the first page has no cursor. */
export type CursorStack = readonly (string | null)[]

export const FIRST_PAGE: CursorStack = [null]
export const currentCursor = (s: CursorStack): string | null => s[s.length - 1] ?? null
export const pageNumber = (s: CursorStack): number => s.length
export const pushCursor = (s: CursorStack, next: string | null): CursorStack => (next ? [...s, next] : s)
export const popCursor = (s: CursorStack): CursorStack => (s.length > 1 ? s.slice(0, -1) : s)

// ───────────────────────── Formatting ─────────────────────────

/** "just now", "5m ago", "3h ago", "2d ago", "3w ago", "4mo ago", "2y ago"; an em dash for a missing or invalid date. */
export function fmtRelative(iso: string | null | undefined, now: number = Date.now()): string {
  if (!iso) return '—'
  const t = new Date(iso).getTime()
  if (!Number.isFinite(t)) return '—'
  const sec = Math.max(0, Math.floor((now - t) / 1000))
  if (sec < 45) return 'just now'
  const min = Math.floor(sec / 60)
  if (min < 60) return `${Math.max(1, min)}m ago`
  const hr = Math.floor(min / 60)
  if (hr < 24) return `${hr}h ago`
  const day = Math.floor(hr / 24)
  if (day < 7) return `${day}d ago`
  if (day < 30) return `${Math.floor(day / 7)}w ago`
  if (day < 365) return `${Math.floor(day / 30)}mo ago`
  return `${Math.floor(day / 365)}y ago`
}

/** "123" -> "1h 02m"-style duration for session lengths. */
export function fmtDuration(sec: number | null | undefined): string {
  if (sec === null || sec === undefined || !Number.isFinite(sec) || sec < 0) return '—'
  if (sec < 60) return `${Math.round(sec)}s`
  const m = Math.floor(sec / 60)
  if (m < 60) return `${m}m ${String(Math.round(sec % 60)).padStart(2, '0')}s`
  return `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m`
}

/** "recentSessions" / "cost_joules" -> "Recent sessions". */
export function labelize(key: string): string {
  const t = key.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/[_-]+/g, ' ').trim().toLowerCase()
  return t.charAt(0).toUpperCase() + t.slice(1)
}

export function fmtMetaValue(v: string | number | boolean | null | string[]): string {
  if (v === null || v === undefined) return '—'
  if (typeof v === 'boolean') return v ? 'Yes' : 'No'
  if (typeof v === 'number') return v.toLocaleString('en-US', { maximumFractionDigits: 2 })
  if (Array.isArray(v)) return v.length ? v.join(', ') : '—'
  return String(v)
}

// ───────────────────────── Timeline grouping ─────────────────────────

export interface SessionGroup<E> {
  sessionId: string | null
  events: E[]
}
export interface DayGroup<E> {
  day: string
  count: number
  sessions: SessionGroup<E>[]
}

/**
 * Newest-first events -> day -> session groups. Order is preserved; a session group is a run of
 * consecutive events of one session on one day (so it never reorders the server's timeline).
 */
export function groupEvents<E extends { ts: string; sessionId: string | null }>(events: readonly E[], dayOf: (iso: string) => string): DayGroup<E>[] {
  const days: DayGroup<E>[] = []
  for (const e of events) {
    const day = dayOf(e.ts)
    let d = days[days.length - 1]
    if (!d || d.day !== day) {
      d = { day, count: 0, sessions: [] }
      days.push(d)
    }
    d.count += 1
    const last = d.sessions[d.sessions.length - 1]
    if (last && last.sessionId === e.sessionId) last.events.push(e)
    else d.sessions.push({ sessionId: e.sessionId, events: [e] })
  }
  return days
}

/**
 * Total spend in the units it was paid in: rupees through a gateway and Joules from the wallet are never added together
 * or converted. "₹1,200 · 340 J", "88 J", "₹499" or "—".
 */
export function spendLabel(t: { spendInr: number; spendJoules: number }): string {
  const f = (n: number) => n.toLocaleString('en-IN', { maximumFractionDigits: n < 100 ? 2 : 0 })
  const parts = [t.spendInr > 0 ? `₹${f(t.spendInr)}` : null, t.spendJoules > 0 ? `${f(t.spendJoules)} J` : null].filter(Boolean)
  return parts.length ? parts.join(' · ') : '—'
}

/** Display names of the named traffic sources recorded on a first visit (backend catalog TRAFFIC_SOURCE). */
export const SOURCE_NAME: Record<string, string> = {
  google: 'Google', bing: 'Bing', duckduckgo: 'DuckDuckGo', yahoo: 'Yahoo', yandex: 'Yandex', baidu: 'Baidu', ecosia: 'Ecosia',
  brave: 'Brave Search', perplexity: 'Perplexity', chatgpt: 'ChatGPT', gemini: 'Gemini', claude: 'Claude', copilot: 'Copilot',
  facebook: 'Facebook', instagram: 'Instagram', whatsapp: 'WhatsApp', linkedin: 'LinkedIn', x: 'X (Twitter)', youtube: 'YouTube',
  reddit: 'Reddit', telegram: 'Telegram', pinterest: 'Pinterest', quora: 'Quora', threads: 'Threads', github: 'GitHub', email: 'Email',
}
