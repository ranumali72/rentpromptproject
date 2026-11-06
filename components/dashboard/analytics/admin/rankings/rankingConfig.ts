/**
 * Per-category configuration for the admin ranking tables (purchasers, spenders, apps, assets ...).
 * Pure: no React and no path aliases, so it is unit-tested with plain node (tests/admin-rankings.test.mjs).
 * Sort keys and field names mirror the server allow-list in payload-backend admin/rankings.ts.
 */
// (no imports on purpose: node's test runner loads this file directly)

const parseSort = (s: string) => (s.startsWith('-') ? { key: s.slice(1), dir: 'desc' as const } : { key: s, dir: 'asc' as const })
/** Same rule as adminTable.fmtJoules: whole numbers above 100, up to 2 decimals below. */
const fmtJoules = (n: number): string => (Number.isFinite(n) ? n.toLocaleString('en-US', { maximumFractionDigits: Math.abs(n) >= 100 ? 0 : 2 }) : '0')

export const RANK_CATEGORIES = [
  'purchasers', 'spenders', 'creators', 'community_earners', 'referrers',
  'apps', 'assets', 'prompts', 'courses', 'workshops', 'blogs', 'battles', 'remixes', 'search',
] as const
export type RankCategory = (typeof RANK_CATEGORIES)[number]

export const isRankCategory = (v: unknown): v is RankCategory => typeof v === 'string' && (RANK_CATEGORIES as readonly string[]).includes(v)

export type CellKind = 'name' | 'int' | 'joules' | 'money' | 'date' | 'text'

export interface RankColumn {
  /** Server sort key (also the aria-sort identity). Undefined = display only. */
  sort?: string
  /** Field on the row object. */
  field: string
  label: string
  kind: CellKind
  title?: string
  align?: 'left' | 'right'
}

export interface RankKpi {
  key: string
  label: string
  kind: 'int' | 'joules' | 'money'
  sub?: string
}

export interface RankConfig {
  label: string
  searchLabel: string
  /** Default server sort (what the API applies when none is sent). */
  defaultSort: string
  columns: RankColumn[]
  kpis: RankKpi[]
  /** Row -> in-app link, or null. */
  link: (row: Record<string, any>) => string | null
  /** Shown under the name for item rows. */
  emptyText: string
}

const userLink = (r: Record<string, any>) => (r.user_name ? `/users/${r.user_name}` : null)
const slugLink = (base: string) => (r: Record<string, any>) => (r.slug ? `${base}/${r.slug}` : null)

const USER_TAIL: RankColumn[] = [
  { sort: 'avg', field: 'avg', label: 'Average', kind: 'joules', align: 'right', title: 'Total divided by count' },
  { field: 'topCategory', label: 'Top category', kind: 'text', title: 'The category with the most Joules in the window' },
  { sort: 'first', field: 'firstAt', label: 'First', kind: 'date', align: 'right', title: 'First activity in the window' },
  { sort: 'last', field: 'lastAt', label: 'Last', kind: 'date', align: 'right', title: 'Most recent activity in the window' },
  { field: 'balance', label: 'Balance', kind: 'joules', align: 'right', title: 'Current wallet balance (live, not a window figure)' },
]

const userConfig = (label: string, countLabel: string, totalLabel: string, searchLabel: string, emptyText: string): RankConfig => ({
  label,
  searchLabel,
  defaultSort: '-total',
  columns: [
    { sort: 'name', field: 'name', label: 'User', kind: 'name' },
    { sort: 'count', field: 'count', label: countLabel, kind: 'int', align: 'right' },
    { sort: 'total', field: 'total', label: totalLabel, kind: 'joules', align: 'right' },
    ...USER_TAIL,
  ],
  kpis: [
    { key: 'users', label: 'Users', kind: 'int' },
    { key: 'count', label: countLabel, kind: 'int' },
    { key: 'total', label: totalLabel, kind: 'joules' },
    { key: 'avg', label: 'Average', kind: 'joules', sub: 'Per transaction' },
  ],
  link: userLink,
  emptyText,
})

export const RANK_CONFIG: Record<RankCategory, RankConfig> = {
  purchasers: {
    label: 'Top purchasers',
    searchLabel: 'Search users by name or email',
    defaultSort: '-total',
    columns: [
      { sort: 'name', field: 'name', label: 'User', kind: 'name' },
      { sort: 'count', field: 'count', label: 'Orders', kind: 'int', align: 'right' },
      { sort: 'total', field: 'total', label: 'Joules bought', kind: 'joules', align: 'right' },
      { sort: 'amount', field: 'amount', label: 'Paid', kind: 'money', align: 'right', title: 'Money charged on the orders' },
      { sort: 'avg', field: 'avg', label: 'Avg order', kind: 'joules', align: 'right' },
      { sort: 'first', field: 'firstAt', label: 'First', kind: 'date', align: 'right' },
      { sort: 'last', field: 'lastAt', label: 'Last', kind: 'date', align: 'right' },
      { field: 'balance', label: 'Balance', kind: 'joules', align: 'right', title: 'Current wallet balance (live, not a window figure)' },
    ],
    kpis: [
      { key: 'users', label: 'Buyers', kind: 'int' },
      { key: 'count', label: 'Orders', kind: 'int' },
      { key: 'total', label: 'Joules bought', kind: 'joules' },
      { key: 'amount', label: 'Paid', kind: 'money', sub: 'Money received' },
    ],
    link: userLink,
    emptyText: 'No completed orders in this period.',
  },
  spenders: userConfig('Top spenders', 'Actions', 'Spent', 'Search users by name or email', 'No spending in this period.'),
  creators: userConfig('Top creators', 'Payments', 'Earned', 'Search creators by name or email', 'No creator earnings in this period.'),
  community_earners: userConfig('Community earners', 'Rewards', 'Earned', 'Search users by name or email', 'No battle or remix rewards in this period.'),
  referrers: userConfig('Top referrers', 'Referrals', 'Earned', 'Search users by name or email', 'No referral rewards in this period.'),
  apps: {
    label: 'Top apps',
    searchLabel: 'Search apps by name',
    defaultSort: '-runs',
    columns: [
      { sort: 'name', field: 'name', label: 'App', kind: 'name' },
      { sort: 'runs', field: 'runs', label: 'Runs', kind: 'int', align: 'right' },
      { sort: 'users', field: 'users', label: 'Runners', kind: 'int', align: 'right', title: 'Distinct users who ran the app' },
      { sort: 'charged', field: 'charged', label: 'Charged', kind: 'joules', align: 'right', title: 'Joules runners paid (includes the creator fee and platform commission)' },
      { sort: 'earnings', field: 'earnings', label: 'Creator earnings', kind: 'joules', align: 'right', title: 'Joules credited to the creator' },
      { sort: 'commission', field: 'commission', label: 'Commission', kind: 'joules', align: 'right', title: 'Platform commission recorded in the wallet ledger' },
      { sort: 'views', field: 'views', label: 'Views', kind: 'int', align: 'right' },
      { field: 'price', label: 'Price', kind: 'joules', align: 'right' },
    ],
    kpis: [
      { key: 'items', label: 'Apps', kind: 'int', sub: 'With activity' },
      { key: 'runs', label: 'Runs', kind: 'int' },
      { key: 'users', label: 'Runners', kind: 'int', sub: 'Distinct users' },
      { key: 'charged', label: 'Charged', kind: 'joules' },
      { key: 'earnings', label: 'Creator earnings', kind: 'joules' },
      { key: 'commission', label: 'Commission', kind: 'joules' },
    ],
    link: slugLink('/ai-apps'),
    emptyText: 'No app runs in this period.',
  },
  assets: itemConfig('Top assets', 'Asset', '/product', 'sales', 'No asset sales in this period.'),
  prompts: itemConfig('Top prompts', 'Prompt', '/ai-apps', 'sales', 'No prompt sales in this period.'),
  courses: {
    label: 'Top courses',
    searchLabel: 'Search courses by name',
    defaultSort: '-sales',
    columns: [
      { sort: 'name', field: 'name', label: 'Course', kind: 'name' },
      { sort: 'sales', field: 'sales', label: 'Sales', kind: 'int', align: 'right' },
      { sort: 'users', field: 'users', label: 'Buyers', kind: 'int', align: 'right' },
      { sort: 'card', field: 'card', label: 'Card orders', kind: 'int', align: 'right' },
      { sort: 'joule', field: 'joule', label: 'Joule buys', kind: 'int', align: 'right' },
      { sort: 'cardRevenue', field: 'cardRevenue', label: 'Card revenue', kind: 'money', align: 'right', title: 'Order base amount excluding gateway fee, in the order currency' },
      { sort: 'paid', field: 'paid', label: 'Paid in Joules', kind: 'joules', align: 'right' },
      { sort: 'views', field: 'views', label: 'Views', kind: 'int', align: 'right' },
      { sort: 'price', field: 'price', label: 'Price', kind: 'money', align: 'right' },
    ],
    kpis: [
      { key: 'items', label: 'Courses', kind: 'int' },
      { key: 'sales', label: 'Sales', kind: 'int' },
      { key: 'users', label: 'Buyers', kind: 'int', sub: 'Distinct users' },
      { key: 'cardRevenue', label: 'Card revenue', kind: 'money' },
      { key: 'paid', label: 'Paid in Joules', kind: 'joules' },
      { key: 'views', label: 'Views', kind: 'int' },
    ],
    link: slugLink('/ai-academy/course'),
    emptyText: 'No course sales or views in this period.',
  },
  workshops: {
    label: 'Top workshops',
    searchLabel: 'Search workshops by name',
    defaultSort: '-sales',
    columns: [
      { sort: 'name', field: 'name', label: 'Workshop', kind: 'name' },
      { sort: 'sales', field: 'sales', label: 'Sales', kind: 'int', align: 'right' },
      { sort: 'users', field: 'users', label: 'Buyers', kind: 'int', align: 'right' },
      { sort: 'cardRevenue', field: 'cardRevenue', label: 'Revenue', kind: 'money', align: 'right' },
      { sort: 'views', field: 'views', label: 'Views', kind: 'int', align: 'right' },
    ],
    kpis: [
      { key: 'items', label: 'Workshops', kind: 'int' },
      { key: 'sales', label: 'Sales', kind: 'int' },
      { key: 'users', label: 'Buyers', kind: 'int' },
      { key: 'cardRevenue', label: 'Revenue', kind: 'money' },
      { key: 'views', label: 'Views', kind: 'int' },
    ],
    link: slugLink('/ai-academy/workshop'),
    emptyText: 'No workshop sales or views in this period.',
  },
  blogs: {
    label: 'Top blogs',
    searchLabel: 'Search blogs by title',
    defaultSort: '-views',
    columns: [
      { sort: 'name', field: 'name', label: 'Blog', kind: 'name' },
      { sort: 'views', field: 'views', label: 'Views', kind: 'int', align: 'right' },
      { sort: 'users', field: 'users', label: 'Unique viewers', kind: 'int', align: 'right', title: 'Distinct logged-in viewers plus distinct anonymous fingerprints' },
    ],
    kpis: [
      { key: 'items', label: 'Blogs', kind: 'int', sub: 'Listed' },
      { key: 'views', label: 'Views', kind: 'int' },
    ],
    link: slugLink('/blog'),
    emptyText: 'No blog views in this period.',
  },
  battles: {
    label: 'Top battles',
    searchLabel: 'Search battles by prompt',
    defaultSort: '-wins',
    columns: [
      { sort: 'name', field: 'name', label: 'Battle', kind: 'name' },
      { sort: 'wins', field: 'wins', label: 'Wins', kind: 'int', align: 'right' },
      { sort: 'battles', field: 'battles', label: 'Battles', kind: 'int', align: 'right' },
      { sort: 'earnings', field: 'earnings', label: 'Earnings', kind: 'joules', align: 'right' },
    ],
    kpis: [
      { key: 'items', label: 'Entries', kind: 'int' },
      { key: 'wins', label: 'Wins', kind: 'int' },
      { key: 'battles', label: 'Battles', kind: 'int' },
      { key: 'earnings', label: 'Earnings', kind: 'joules' },
    ],
    link: () => null,
    emptyText: 'No battle rewards in this period.',
  },
  remixes: {
    label: 'Top remixes',
    searchLabel: 'Search remixes by prompt',
    defaultSort: '-remixes',
    columns: [
      { sort: 'name', field: 'name', label: 'Creation', kind: 'name' },
      { sort: 'remixes', field: 'remixes', label: 'Rewarded remixes', kind: 'int', align: 'right' },
      { sort: 'likes', field: 'likes', label: 'Likes', kind: 'int', align: 'right' },
      { sort: 'earnings', field: 'earnings', label: 'Earnings', kind: 'joules', align: 'right' },
    ],
    kpis: [
      { key: 'items', label: 'Entries', kind: 'int' },
      { key: 'remixes', label: 'Rewarded remixes', kind: 'int' },
      { key: 'earnings', label: 'Earnings', kind: 'joules' },
    ],
    link: () => null,
    emptyText: 'No remix rewards in this period.',
  },
  search: {
    label: 'Top searches',
    searchLabel: 'Filter search terms',
    defaultSort: '-searches',
    columns: [
      { sort: 'name', field: 'name', label: 'Search term', kind: 'text' },
      { sort: 'searches', field: 'searches', label: 'Searches', kind: 'int', align: 'right' },
      { sort: 'users', field: 'users', label: 'Searchers', kind: 'int', align: 'right', title: 'Distinct logged-in users' },
      { sort: 'last', field: 'lastAt', label: 'Last searched', kind: 'date', align: 'right' },
    ],
    kpis: [
      { key: 'queries', label: 'Distinct terms', kind: 'int' },
      { key: 'searches', label: 'Searches', kind: 'int' },
    ],
    link: () => null,
    emptyText: 'No searches in this period.',
  },
}

function itemConfig(label: string, noun: string, base: string, _default: string, emptyText: string): RankConfig {
  return {
    label,
    searchLabel: `Search ${noun.toLowerCase()}s by name`,
    defaultSort: '-sales',
    columns: [
      { sort: 'name', field: 'name', label: noun, kind: 'name' },
      { sort: 'sales', field: 'sales', label: 'Sales', kind: 'int', align: 'right' },
      { sort: 'users', field: 'users', label: 'Buyers', kind: 'int', align: 'right', title: 'Distinct users who bought it' },
      { sort: 'value', field: 'value', label: 'Sale value', kind: 'joules', align: 'right', title: 'Joules credited to the creator for these sales (the sale price)' },
      { sort: 'paid', field: 'paid', label: 'Paid in Joules', kind: 'joules', align: 'right', title: 'Joules debited from buyers; lower than the sale value when sales were paid by card' },
      { sort: 'views', field: 'views', label: 'Views', kind: 'int', align: 'right' },
      { sort: 'price', field: 'price', label: 'Price', kind: 'joules', align: 'right' },
    ],
    kpis: [
      { key: 'items', label: `${noun}s`, kind: 'int', sub: 'With activity' },
      { key: 'sales', label: 'Sales', kind: 'int' },
      { key: 'users', label: 'Buyers', kind: 'int', sub: 'Distinct users' },
      { key: 'value', label: 'Sale value', kind: 'joules' },
      { key: 'paid', label: 'Paid in Joules', kind: 'joules' },
      { key: 'views', label: 'Views', kind: 'int' },
    ],
    link: slugLink(base),
    emptyText,
  }
}

// ───────────────────────── helpers ─────────────────────────

/** Sort keys the server accepts for a category. */
export const sortableKeys = (cat: RankCategory): string[] => RANK_CONFIG[cat].columns.map((c) => c.sort).filter((s): s is string => !!s)

/** A URL sort value if it is valid for the category, else the category default. Prevents a stale ?rsort= from another tab breaking the request. */
export function validRankSort(cat: RankCategory, s: string | null | undefined): string {
  const cfg = RANK_CONFIG[cat]
  if (!s) return cfg.defaultSort
  return sortableKeys(cat).includes(parseSort(s).key) ? s : cfg.defaultSort
}

/** Query params for GET /analytics/admin/rankings (no page/limit: the caller adds them; the export sends none). */
export function rankingParams(cat: RankCategory, o: { search?: string; sort?: string | null; window: Record<string, string | undefined> }) {
  return { ...o.window, category: cat, search: o.search || undefined, sort: validRankSort(cat, o.sort) }
}

const numFmt = (n: number, digits = 0) => n.toLocaleString('en-US', { maximumFractionDigits: digits })

/**
 * Currency of a money value. Uses the backend's tag when it sends one (`<field>Currency`, else `currency`; an array or
 * 'mixed' means several currencies were summed together), otherwise INR: orders are charged in rupees.
 */
export function moneyCurrency(src: unknown, field?: string): string {
  const o = (src ?? {}) as Record<string, unknown>
  const tag = (field ? o[`${field}Currency`] : undefined) ?? o.currency
  const list = Array.isArray(tag) ? tag.filter((c): c is string => typeof c === 'string') : typeof tag === 'string' ? [tag] : []
  const uniq = Array.from(new Set(list.map((c) => c.toUpperCase())))
  if (uniq.length > 1 || uniq[0] === 'MIXED') return 'MIXED'
  return uniq[0] && /^[A-Z]{3}$/.test(uniq[0]) ? uniq[0] : 'INR'
}

const fmtMoney = (n: number, currency: string): string => {
  const digits = { minimumFractionDigits: n % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 }
  if (currency === 'MIXED') return `${n.toLocaleString('en-US', digits)} (mixed currencies)`
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency, ...digits }).format(n)
  } catch {
    return `${n.toLocaleString('en-US', digits)} ${currency}`
  }
}

/** Display text for one cell; missing values are an em dash, never "0" or "NaN". Money carries its currency. */
export function formatCell(kind: CellKind, value: unknown, tz = 'UTC', currency = 'INR'): string {
  if (value === null || value === undefined || value === '') return '—'
  if (kind === 'date') {
    const d = new Date(String(value))
    if (isNaN(d.getTime())) return '—'
    try {
      return new Intl.DateTimeFormat('en-GB', { timeZone: tz, day: 'numeric', month: 'short', year: 'numeric' }).format(d)
    } catch {
      return d.toISOString().slice(0, 10)
    }
  }
  if (kind === 'text' || kind === 'name') return String(value)
  const n = Number(value)
  if (!Number.isFinite(n)) return '—'
  if (kind === 'int') return numFmt(n)
  if (kind === 'money') return fmtMoney(n, currency)
  return fmtJoules(n)
}

export function formatKpi(kind: RankKpi['kind'], value: unknown, currency = 'INR'): string {
  return formatCell(kind === 'int' ? 'int' : kind, value, 'UTC', currency)
}

export const humanizeCategory = (c: unknown): string => {
  if (typeof c !== 'string' || !c) return '—'
  const t = c.replace(/[_-]+/g, ' ').trim()
  return t.charAt(0).toUpperCase() + t.slice(1)
}
