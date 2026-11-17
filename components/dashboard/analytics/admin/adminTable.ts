/**
 * Pure helpers shared by the admin models / transactions tables (no imports: unit-tested with plain node).
 */

export const PAGE_SIZE = 20

// ───────────────────────── Pagination ─────────────────────────

/** Page numbers to render: 1 … 4 5 6 … 20 (null = ellipsis). Always includes first, last and the current neighbours. */
export function pageWindow(page: number, totalPages: number, siblings = 1): (number | null)[] {
  const total = Math.max(1, Math.floor(totalPages) || 1)
  const cur = Math.min(Math.max(1, Math.floor(page) || 1), total)
  const shown = new Set<number>([1, total])
  for (let p = cur - siblings; p <= cur + siblings; p++) if (p >= 1 && p <= total) shown.add(p)
  // Avoid an ellipsis that would hide a single page: show the page instead.
  const sorted = Array.from(shown).sort((a, b) => a - b)
  const out: (number | null)[] = []
  for (let i = 0; i < sorted.length; i++) {
    if (i > 0) {
      const gap = sorted[i] - sorted[i - 1]
      if (gap === 2) out.push(sorted[i] - 1)
      else if (gap > 2) out.push(null)
    }
    out.push(sorted[i])
  }
  return out
}

/** "21–40 of 1,234" (or "of 10,000+" when the server's count is capped). */
export function rangeSummary(page: number, limit: number, totalDocs: number, capped = false): string {
  if (!totalDocs) return '0 results'
  const start = (page - 1) * limit + 1
  const end = Math.min(page * limit, totalDocs)
  return `${start.toLocaleString('en-US')}–${end.toLocaleString('en-US')} of ${totalDocs.toLocaleString('en-US')}${capped ? '+' : ''}`
}

/** Positive integer from a URL value, else the fallback. */
export function parsePage(v: string | null | undefined, fallback = 1): number {
  const n = Number(v)
  return Number.isInteger(n) && n >= 1 && n <= 100000 ? n : fallback
}

// ───────────────────────── Sorting ─────────────────────────

export type SortDir = 'asc' | 'desc'

/** "-runs" -> { key: 'runs', dir: 'desc' }. */
export function parseSort(sort: string): { key: string; dir: SortDir } {
  return sort.startsWith('-') ? { key: sort.slice(1), dir: 'desc' } : { key: sort, dir: 'asc' }
}

/**
 * Next sort value when a column header is clicked: a new column starts in its natural direction
 * (text ascending, numbers descending); clicking the active column flips it.
 */
export function nextSort(current: string, key: string, textColumns: readonly string[] = ['name']): string {
  const cur = parseSort(current)
  if (cur.key === key) return cur.dir === 'desc' ? key : `-${key}`
  return textColumns.includes(key) ? key : `-${key}`
}

export function ariaSort(current: string, key: string): 'ascending' | 'descending' | 'none' {
  const cur = parseSort(current)
  if (cur.key !== key) return 'none'
  return cur.dir === 'asc' ? 'ascending' : 'descending'
}

/** Transactions use named sorts; the date and amount columns each toggle between a pair. */
export type TxnSortValue = 'newest' | 'oldest' | 'largest' | 'smallest'
export const TXN_SORTS: readonly TxnSortValue[] = ['newest', 'oldest', 'largest', 'smallest']
export const isTxnSort = (v: unknown): v is TxnSortValue => typeof v === 'string' && (TXN_SORTS as readonly string[]).includes(v)

export function nextTxnSort(current: TxnSortValue, column: 'date' | 'amount'): TxnSortValue {
  if (column === 'date') return current === 'newest' ? 'oldest' : 'newest'
  return current === 'largest' ? 'smallest' : 'largest'
}

export function txnAriaSort(current: TxnSortValue, column: 'date' | 'amount'): 'ascending' | 'descending' | 'none' {
  if (column === 'date') return current === 'newest' ? 'descending' : current === 'oldest' ? 'ascending' : 'none'
  return current === 'largest' ? 'descending' : current === 'smallest' ? 'ascending' : 'none'
}

// ───────────────────────── Query building ─────────────────────────

export type Params = Record<string, string | number | undefined | null | boolean>

/** Drops empty values and stringifies, so params never carry "undefined" or blank filters. */
export function cleanParams(p: Params): Record<string, string> {
  const out: Record<string, string> = {}
  for (const [k, v] of Object.entries(p)) {
    if (v === undefined || v === null || v === '' || v === false) continue
    out[k] = v === true ? '1' : String(v)
  }
  return out
}

export const toQueryString = (p: Params): string => new URLSearchParams(cleanParams(p)).toString()

/** Number the admin typed in an amount box: finite and >= 0, else undefined (so a stray "abc" is never sent). */
export function parseAmount(v: string | null | undefined): number | undefined {
  if (v === null || v === undefined || v.trim() === '') return undefined
  const n = Number(v)
  return Number.isFinite(n) && n >= 0 ? n : undefined
}

/** Comma list of ids -> array (empty entries dropped, de-duplicated). */
export function parseCsvList(v: string | null | undefined): string[] {
  return Array.from(new Set((v ?? "").split(",").map((s) => s.trim()).filter(Boolean)))
}

// ───────────────────────── Money / cost display ─────────────────────────

/** Joules: whole numbers above 100, up to 2 decimals below (matches the creator history table). */
export function fmtJoules(n: number | null | undefined): string {
  const v = Number(n)
  if (!Number.isFinite(v)) return '0'
  return v.toLocaleString('en-US', { maximumFractionDigits: Math.abs(v) >= 100 ? 0 : 2 })
}

/** Provider cost with its unit: USD as $1.234, Kie credits as "12.5 cr", mixed flagged, unknown as an em dash. */
export function fmtProviderCost(cost: number | null | undefined, unit: 'usd' | 'credits' | 'mixed' | null | undefined): string {
  if (cost === null || cost === undefined || !Number.isFinite(Number(cost))) return '—'
  const v = Number(cost)
  if (unit === 'usd') return `$${v.toLocaleString('en-US', { minimumFractionDigits: v !== 0 && Math.abs(v) < 1 ? 3 : 2, maximumFractionDigits: Math.abs(v) < 1 ? 4 : 2 })}`
  const num = v.toLocaleString('en-US', { maximumFractionDigits: 2 })
  if (unit === 'credits') return `${num} credits`
  if (unit === 'mixed') return `${num} (mixed)`
  return num
}

export const providerCostTitle = (unit: 'usd' | 'credits' | 'mixed' | null | undefined): string =>
  unit === 'usd'
    ? 'Provider cost in US dollars'
    : unit === 'credits'
      ? 'Provider cost in provider credits (not dollars)'
      : unit === 'mixed'
        ? 'Mixed units: some runs in USD, some in provider credits'
        : 'Provider cost not recorded'

/** Signed display for a ledger amount: credits +, debits -. Uses the absolute value (the server may send either sign). */
export function signedAmount(type: string, amount: number): { sign: '+' | '−'; text: string } {
  return { sign: type === 'credit' ? '+' : '−', text: fmtJoules(Math.abs(Number(amount) || 0)) }
}

/** "image" -> "Image", "ai_generation" -> "Ai generation" fallback label when the server sent none. */
export function humanize(s: string | null | undefined): string {
  if (!s) return ''
  const t = s.replace(/[_-]+/g, ' ').trim()
  return t.charAt(0).toUpperCase() + t.slice(1)
}

/** "154.8 Kie credits", "$1.20", or both joined with " + " when a model was billed in more than one unit; an em dash when nothing was recorded. */
export function fmtCostBreakdown(parts: Array<{ unit: string; provider?: string; amount: number }> | null | undefined): string {
  if (!parts?.length) return '—'
  const by = new Map<string, number>()
  for (const p of parts) {
    const k = p.unit === 'usd' ? 'usd' : `credits:${p.provider ? p.provider[0].toUpperCase() + p.provider.slice(1) : ''}`
    by.set(k, (by.get(k) ?? 0) + (Number(p.amount) || 0))
  }
  return Array.from(by.entries())
    .map(([k, v]) => (k === 'usd' ? fmtProviderCost(v, 'usd') : `${v.toLocaleString('en-US', { maximumFractionDigits: 2 })} ${k.slice(8) ? k.slice(8) + ' ' : ''}credits`))
    .join(' + ')
}

/** Joules, or an em dash when the figure is unavailable (null), never 0. */
export function fmtJoulesOrDash(n: number | null | undefined): string {
  return n === null || n === undefined ? '—' : fmtJoules(n)
}
