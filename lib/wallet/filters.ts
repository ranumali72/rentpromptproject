// Filter state for the wallet dashboard and the query strings it produces. Pure and dependency-free so it can be tested
// on its own. The server validates every parameter strictly (unknown or malformed ones are a 400), so this module's job is
// to never send one — and to catch a bad date range in the form, before a request is wasted on it. The rules mirrored here
// are the server's: calendar days in a time zone, both ends inclusive, at most 366 days, never starting in the future.

export const RANGE_PRESETS = [
  { id: '24h', label: '24 hours' },
  { id: '7d', label: '7 days' },
  { id: '30d', label: '30 days' },
  { id: '90d', label: '90 days' },
  { id: '365d', label: '1 year' },
  { id: 'all', label: 'All time' },
] as const

export type PresetId = (typeof RANGE_PRESETS)[number]['id']

export type RangeState =
  | { kind: 'preset'; preset: PresetId }
  | { kind: 'custom'; from: string; to: string }

export const MAX_CUSTOM_DAYS = 366

export const FLOW_OPTIONS = [
  { id: 'issuance', label: 'Given to user' },
  { id: 'consumption', label: 'Spent' },
  { id: 'commission', label: 'Platform earning' },
  { id: 'redemption', label: 'Cash-out' },
  { id: 'transfer', label: 'Between users' },
  { id: 'adjustment', label: 'Correction' },
  { id: 'mint', label: 'New Joules created' },
] as const

export const FUNDED_BY_OPTIONS = [
  { id: 'cash', label: 'Paid with money' },
  { id: 'free', label: 'Free / bonus' },
  { id: 'internal', label: 'Platform internal' },
  { id: 'treasury', label: 'Platform reserve' },
] as const

export interface EntryFilters {
  range: RangeState
  category: string[]
  flow: string // '' = any
  fundedBy: string // '' = any
  direction: string // '' = any
  /** One box for "find it": an e-mail address, or an order / payout / bounty id or idempotency key. */
  search: string
  minAmount: string
  maxAmount: string
}

export const defaultFilters = (): EntryFilters => ({
  range: { kind: 'preset', preset: '30d' },
  category: [],
  flow: '',
  fundedBy: '',
  direction: '',
  search: '',
  minAmount: '',
  maxAmount: '',
})

/** The viewer's own time zone, so "today" means today where they are. Falls back to UTC if the runtime cannot say. */
export function browserTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  } catch {
    return 'UTC'
  }
}

/** Today's calendar date (YYYY-MM-DD) in a zone. */
export function todayInZone(tz: string, now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now)
  const g = (t: string) => parts.find((p) => p.type === t)!.value
  return `${g('year')}-${g('month')}-${g('day')}`
}

const YMD = /^(\d{4})-(\d{2})-(\d{2})$/

/** Is this a real calendar date? (2026-02-30 and 2026-13-01 are not.) */
export function isRealDate(value: string): boolean {
  const m = YMD.exec(value)
  if (!m) return false
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])]
  if (y < 2000) return false
  const t = new Date(Date.UTC(y, mo - 1, d))
  return t.getUTCFullYear() === y && t.getUTCMonth() === mo - 1 && t.getUTCDate() === d
}

const dayNumber = (ymd: string): number => {
  const m = YMD.exec(ymd)!
  return Math.floor(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])) / 86_400_000)
}

/**
 * Check a custom range before sending it. Returns a message for the form, or null when it is acceptable. Both ends may be
 * left empty (open-ended), but a given end must be a real date.
 */
export function validateCustomRange(from: string, to: string, today: string): string | null {
  if (!from && !to) return 'Choose a start date, an end date, or both.'
  if (from && !isRealDate(from)) return 'The start date is not a real date.'
  if (to && !isRealDate(to)) return 'The end date is not a real date.'
  // A reversed range is the more basic mistake, so it is reported before a future start.
  if (from && to) {
    if (from > to) return 'The start date must not be after the end date.'
    const span = dayNumber(to) - dayNumber(from) + 1
    if (span > MAX_CUSTOM_DAYS) return `A range can cover at most ${MAX_CUSTOM_DAYS} days.`
  }
  if (from && from > today && dayNumber(from) - dayNumber(today) > 1) return 'The start date is in the future.'
  return null
}

/** The date-related query parameters. */
export function rangeParams(range: RangeState, tz: string): Record<string, string> {
  if (range.kind === 'preset') return { range: range.preset, tz }
  const out: Record<string, string> = { tz }
  if (range.from) out.from = range.from
  if (range.to) out.to = range.to
  return out
}

const EMAIL = /^[^\s@<>"'`\\]+@[^\s@<>"'`\\]+\.[^\s@<>"'`\\]+$/

/** What a search box value means to the server: an e-mail lookup, or a source / key match. */
export function interpretSearch(raw: string): { param: 'counterpartyEmail' | 'source'; value: string } | { error: string } | null {
  const v = raw.trim()
  if (!v) return null
  if (v.length > 120) return { error: 'The search is too long.' }
  if (v.includes('@')) {
    return EMAIL.test(v) && v.length <= 254 ? { param: 'counterpartyEmail', value: v.toLowerCase() } : { error: 'That does not look like a full e-mail address.' }
  }
  return { param: 'source', value: v }
}

const DECIMAL = /^\d{1,12}(\.\d{1,6})?$/

/** Is this an amount the server will accept? (non-negative, at most 6 decimal places) */
export const isValidAmount = (v: string): boolean => DECIMAL.test(v.trim())

/** Problems with the current filters, for display next to the form. Empty when the filters can be sent. */
export function filterProblems(f: EntryFilters, today: string): string[] {
  const out: string[] = []
  if (f.range.kind === 'custom') {
    const e = validateCustomRange(f.range.from, f.range.to, today)
    if (e) out.push(e)
  }
  const s = interpretSearch(f.search)
  if (s && 'error' in s) out.push(s.error)
  if (f.minAmount.trim() && !isValidAmount(f.minAmount)) out.push('The minimum amount must be a number with at most 6 decimals.')
  if (f.maxAmount.trim() && !isValidAmount(f.maxAmount)) out.push('The maximum amount must be a number with at most 6 decimals.')
  if (f.minAmount.trim() && f.maxAmount.trim() && isValidAmount(f.minAmount) && isValidAmount(f.maxAmount) && Number(f.minAmount) > Number(f.maxAmount)) {
    out.push('The minimum amount must not exceed the maximum.')
  }
  return out
}

/**
 * The query parameters for the statement and the export. Only fields with a value are sent; the same function builds both
 * so the file always matches the screen. Callers should check `filterProblems` first.
 */
export function entryParams(f: EntryFilters, tz: string): Record<string, string> {
  const out: Record<string, string> = { ...rangeParams(f.range, tz) }
  if (f.category.length) out.category = [...f.category].sort().join(',')
  if (f.flow) out.flow = f.flow
  if (f.fundedBy) out.fundedBy = f.fundedBy
  if (f.direction) out.direction = f.direction
  const s = interpretSearch(f.search)
  if (s && 'param' in s) out[s.param] = s.value
  if (f.minAmount.trim()) out.minAmount = f.minAmount.trim()
  if (f.maxAmount.trim()) out.maxAmount = f.maxAmount.trim()
  return out
}

/** A stable string for react-query keys: equal for equivalent filters. */
export const filtersKey = (f: EntryFilters, tz: string): string => JSON.stringify(Object.entries(entryParams(f, tz)).sort())

/** A short description of the range for headings and file names. */
export function describeRange(range: RangeState): string {
  if (range.kind === 'preset') return RANGE_PRESETS.find((p) => p.id === range.preset)?.label ?? range.preset
  if (range.from && range.to) return range.from === range.to ? range.from : `${range.from} to ${range.to}`
  if (range.from) return `from ${range.from}`
  return `until ${range.to}`
}

/** How many filters are active beyond the date range (for the "Filters (3)" badge). */
export function activeFilterCount(f: EntryFilters): number {
  return [f.category.length > 0, !!f.flow, !!f.fundedBy, !!f.direction, !!f.search.trim(), !!f.minAmount.trim(), !!f.maxAmount.trim()].filter(Boolean).length
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** "4 Sep" or "4 Sep 2026" from a YYYY-MM-DD string (the string already is the calendar day, so no zone maths). */
const dayLabel = (ymd: string, withYear: boolean): string => {
  const m = YMD.exec(ymd)
  if (!m) return ymd
  return `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]}${withYear ? ` ${m[1]}` : ''}`
}

const addDays = (ymd: string, days: number): string => {
  const m = YMD.exec(ymd)!
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]) + days))
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`
}

const spanLabel = (from: string, to: string): string => {
  if (from === to) return dayLabel(from, true)
  const sameYear = from.slice(0, 4) === to.slice(0, 4)
  return `${dayLabel(from, !sameYear)} – ${dayLabel(to, true)}`
}

/** The range as a person reads it: "4 Sep – 3 Oct 2026". Presets show the days they cover, ending today in the zone. */
export function describeRangeLong(range: RangeState, tz: string, now: Date = new Date()): string {
  if (range.kind === 'custom') {
    if (range.from && range.to) return spanLabel(range.from, range.to)
    if (range.from) return `From ${dayLabel(range.from, true)}`
    if (range.to) return `Until ${dayLabel(range.to, true)}`
    return 'All time'
  }
  if (range.preset === 'all') return 'All time'
  if (range.preset === '24h') return 'Last 24 hours'
  const days = { '7d': 7, '30d': 30, '90d': 90, '365d': 365 }[range.preset]
  const today = todayInZone(tz, now)
  return spanLabel(addDays(today, -(days - 1)), today)
}

export interface QuickRange {
  id: 'today' | 'yesterday' | 'this-month' | 'last-month' | 'this-year'
  label: string
  from: string
  to: string
}

/** Shortcuts for the custom-date popover, as whole days in the zone. Nothing ends after today. */
export function quickRanges(tz: string, now: Date = new Date()): QuickRange[] {
  const today = todayInZone(tz, now)
  const monthStart = `${today.slice(0, 7)}-01`
  const lastMonthEnd = addDays(monthStart, -1)
  return [
    { id: 'today', label: 'Today', from: today, to: today },
    { id: 'yesterday', label: 'Yesterday', from: addDays(today, -1), to: addDays(today, -1) },
    { id: 'this-month', label: 'This month', from: monthStart, to: today },
    { id: 'last-month', label: 'Last month', from: `${lastMonthEnd.slice(0, 7)}-01`, to: lastMonthEnd },
    { id: 'this-year', label: 'This year', from: `${today.slice(0, 4)}-01-01`, to: today },
  ]
}
