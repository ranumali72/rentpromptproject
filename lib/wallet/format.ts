// Number, date and label formatting for the wallet dashboard. Pure; no framework imports.

/** 1234567.891 -> "12,34,567.89" (Indian grouping, at most 2 decimals) — the grouping this product's users read. */
export function fmtJoules(n: number | null | undefined, maxDigits = 2): string {
  let v = Number(n)
  if (!Number.isFinite(v)) return '0'
  // Round first: a tiny negative that rounds to zero (or a literal -0) must read "0", never "-0".
  v = Number(v.toFixed(maxDigits))
  if (v === 0) v = 0
  return v.toLocaleString('en-IN', { maximumFractionDigits: maxDigits })
}

/** 12,345 -> "12.3K"; 1,250,000 -> "12.5L" would confuse, so use the international compact form. */
export function fmtCompact(n: number | null | undefined): string {
  const v = Number(n)
  if (!Number.isFinite(v)) return '0'
  return new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(v)
}

/** A KPI tile value: whole Joules below 1,000,000, compact (12.5M) from there. Put the exact value in title / aria-label. */
export function fmtKpi(n: number | null | undefined): string {
  const v = Number(n)
  if (!Number.isFinite(v)) return '0'
  return Math.abs(v) < 1_000_000 ? fmtJoules(v, 0) : fmtCompact(v)
}

/** "+1,200" / "-300" / "0" — the sign is always explicit, so direction never depends on colour alone. */
export function fmtSigned(n: number | null | undefined, maxDigits = 2): string {
  const raw = Number(n)
  if (!Number.isFinite(raw)) return '0'
  // Round BEFORE choosing a sign: -0.001 at two decimals is zero, and must not print as "-0".
  const v = Number(raw.toFixed(maxDigits))
  if (v === 0) return '0'
  return `${v > 0 ? '+' : '-'}${fmtJoules(Math.abs(v), maxDigits)}`
}

/** "admin_grant" -> "Admin Grant". */
export const humanize = (s: string | null | undefined): string =>
  (s ?? '').replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())

const FLOW_LABELS: Record<string, string> = {
  issuance: 'Given to user',
  consumption: 'Spent',
  commission: 'Platform earning',
  redemption: 'Cash-out',
  transfer: 'Between users',
  adjustment: 'Correction',
  mint: 'New Joules created',
}

const FUNDED_BY_LABELS: Record<string, string> = {
  cash: 'Paid with money',
  free: 'Free / bonus',
  internal: 'Platform internal',
  treasury: 'Platform reserve',
}

/** Plain-English name of a ledger flow id; unknown ids fall back to a readable form. */
export const flowLabel = (id: string | null | undefined): string => FLOW_LABELS[id ?? ''] ?? (humanize(id) || '—')

/** Plain-English name of a funding source id. */
export const fundedByLabel = (id: string | null | undefined): string => FUNDED_BY_LABELS[id ?? ''] ?? (humanize(id) || '—')

/** 45 -> "45s", 190 -> "3m", 7500 -> "2h 5m", 200000 -> "2d 7h". */
export function fmtAge(seconds: number | null | undefined): string {
  const s = Math.max(0, Math.round(Number(seconds) || 0))
  if (s < 60) return `${s}s`
  const m = Math.floor(s / 60)
  if (m < 60) return `${m}m`
  const h = Math.floor(m / 60)
  if (h < 24) return m % 60 ? `${h}h ${m % 60}m` : `${h}h`
  const d = Math.floor(h / 24)
  return h % 24 ? `${d}d ${h % 24}h` : `${d}d`
}

/** "03 Oct 2026, 11:30:05 pm" in a given zone. Returns "—" for a missing or invalid date rather than "Invalid Date". */
export function fmtDateTime(value: string | Date | null | undefined, tz: string): string {
  if (!value) return '—'
  const d = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(d.getTime())) return '—'
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: tz,
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    }).format(d)
  } catch {
    return d.toISOString()
  }
}

/** Date only, "03 Oct 2026". */
export function fmtDate(value: string | Date | null | undefined, tz: string): string {
  if (!value) return '—'
  const d = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(d.getTime())) return '—'
  try {
    return new Intl.DateTimeFormat('en-GB', { timeZone: tz, day: '2-digit', month: 'short', year: 'numeric' }).format(d)
  } catch {
    return d.toISOString().slice(0, 10)
  }
}

/** Percentage of part in total, or "—" when there is no total. */
export const fmtPct = (part: number, total: number, digits = 0): string => {
  if (!(total > 0)) return '—'
  const pct = (part / total) * 100
  // A real but tiny share must not read as "0%" — that says "none".
  if (part > 0 && Number(pct.toFixed(digits)) === 0) return `<${(1 / 10 ** digits).toFixed(digits)}%`
  return `${pct.toFixed(digits)}%`
}

/** Shorten the middle of a long identifier for display: "order:6a1f...c9d2:credit". */
export function middleEllipsis(s: string | null | undefined, keep = 14): string {
  const v = s ?? ''
  if (v.length <= keep * 2 + 1) return v
  return `${v.slice(0, keep)}…${v.slice(-keep)}`
}


// ── series ──────────────────────────────────────────────────────

// Shaping the time-series response for the charts, and keeping the chart honest. Pure.

export interface Bucket {
  label: string
  issuedPaid: number
  issuedFree: number
  consumed: number
  commission: number
  redeemed: number
  minted: number
  adjustments: number
  transferred: number
  netCirculation: number
  entries: number
}

export type SeriesGranularity = 'day' | 'week' | 'month'

export interface ChartPoint {
  /** What the shared TrendChart reads: 'YYYY-MM-DD' for days and weeks, 'YYYY-MM' for months. */
  date: string
  issued: number
  issuedPaid: number
  issuedFree: number
  consumed: number
  commission: number
  redeemed: number
  minted: number
  netCirculation: number
  entries: number
}

/** The shared chart only knows day and month ticks; a week is drawn as a day (its Monday). */
export const chartGranularity = (g: SeriesGranularity): 'day' | 'month' => (g === 'month' ? 'month' : 'day')

const r6 = (n: number) => Math.round(n * 1e6) / 1e6

export function toChartPoints(buckets: Bucket[] | undefined, g: SeriesGranularity): ChartPoint[] {
  return (buckets ?? []).map((b) => ({
    date: g === 'month' ? b.label.slice(0, 7) : b.label,
    issued: r6(b.issuedPaid + b.issuedFree),
    issuedPaid: b.issuedPaid,
    issuedFree: b.issuedFree,
    consumed: b.consumed,
    commission: b.commission,
    redeemed: b.redeemed,
    minted: b.minted,
    netCirculation: b.netCirculation,
    entries: b.entries,
  }))
}

/** Is there anything to draw? A chart of all zeros is an empty state, not a flat line that looks like data. */
export const hasActivity = (points: ChartPoint[]): boolean => points.some((p) => p.entries > 0)

export interface SeriesOption {
  key: 'issued' | 'consumed' | 'commission' | 'redeemed' | 'netCirculation'
  label: string
  color: string
}

/** Colours are the shared palette; each measure keeps the same colour everywhere it appears. */
export const SERIES_OPTIONS: SeriesOption[] = [
  { key: 'issued', label: 'Given out', color: '#6366f1' },
  { key: 'consumed', label: 'Spent', color: '#f59e0b' },
  { key: 'commission', label: 'Platform earnings', color: '#22c55e' },
  { key: 'redeemed', label: 'Cashed out', color: '#ef4444' },
  { key: 'netCirculation', label: 'Net change', color: '#06b6d4' },
]

/** The totals the chart's points add up to, so a number beside the chart can be checked against it. */
export function sumPoints(points: ChartPoint[]): Record<SeriesOption['key'] | 'entries', number> {
  const t = { issued: 0, consumed: 0, commission: 0, redeemed: 0, netCirculation: 0, entries: 0 }
  for (const p of points) {
    t.issued += p.issued
    t.consumed += p.consumed
    t.commission += p.commission
    t.redeemed += p.redeemed
    t.netCirculation += p.netCirculation
    t.entries += p.entries
  }
  return {
    issued: r6(t.issued),
    consumed: r6(t.consumed),
    commission: r6(t.commission),
    redeemed: r6(t.redeemed),
    netCirculation: r6(t.netCirculation),
    entries: t.entries,
  }
}

export interface SupplySlice {
  name: string
  value: number
  color: string
}

/** Where every Joule is: the four places a Joule can be. Slices with nothing in them are dropped. */
export function supplySlices(s: { wallet: number; outstanding: number; escrow: number } | undefined): SupplySlice[] {
  if (!s) return []
  return [
    { name: 'Held by users', value: s.outstanding, color: '#6366f1' },
    { name: 'Held for bounties', value: s.escrow, color: '#f59e0b' },
    { name: 'Platform reserve', value: s.wallet, color: '#22c55e' },
  ].filter((x) => Number.isFinite(x.value) && x.value > 0)
}


// ── errors ──────────────────────────────────────────────────────

// Turning a failed request into something an admin can act on. Pure; accepts an axios-shaped error without importing axios.

export interface HttpErrorLike {
  response?: { status?: number; data?: unknown; headers?: Record<string, string> | { get?: (n: string) => string | null } }
  code?: string
  message?: string
}

const retryAfter = (e: HttpErrorLike): number | null => {
  const h: any = e.response?.headers
  const raw = h?.get ? h.get('retry-after') : (h?.['retry-after'] ?? h?.['Retry-After'])
  const n = Number(raw)
  return Number.isFinite(n) && n > 0 ? Math.ceil(n) : null
}

/** A server-supplied validation message, if the body carries one. */
const serverMessage = (data: unknown): string | null => {
  if (data && typeof data === 'object' && typeof (data as any).error === 'string') return (data as any).error
  return null
}

export function friendlyError(e: HttpErrorLike | null | undefined, what = 'the wallet data'): string {
  const status = e?.response?.status
  if (status === 429) {
    const wait = e ? retryAfter(e) : null
    return wait ? `Too many requests. Try again in ${wait} second${wait === 1 ? '' : 's'}.` : 'Too many requests. Wait a moment and try again.'
  }
  if (status === 403 || status === 401) return 'You need to be signed in as an admin to see this.'
  if (status === 400) return serverMessage(e?.response?.data) ?? 'That request was not valid. Check the filters.'
  if (status === 503) return 'The wallet service is temporarily unavailable. Try again shortly.'
  if (status && status >= 500) return `Could not load ${what}. Try again shortly.`
  if (e?.code === 'ERR_NETWORK' || e?.message === 'Network Error') return 'Cannot reach the server. Check your connection.'
  return `Could not load ${what}.`
}

/** Should react-query retry? Never for a client error or a rate limit — repeating those makes it worse. */
export function shouldRetry(failureCount: number, e: HttpErrorLike | null | undefined): boolean {
  const status = e?.response?.status
  if (status && status >= 400 && status < 500) return false
  return failureCount < 2
}

/** Pull a safe filename from a Content-Disposition header. */
export function filenameFromDisposition(header: string | null | undefined, fallback = 'wallet-ledger.csv'): string {
  const m = /filename="?([^";]+)"?/i.exec(header ?? '')
  const name = (m?.[1] ?? '').replace(/[^A-Za-z0-9._-]+/g, '_').replace(/\.{2,}/g, '.').replace(/^\.+/, '')
  return name || fallback
}
