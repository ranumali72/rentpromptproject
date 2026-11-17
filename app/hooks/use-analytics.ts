import { useCallback, useEffect, useMemo } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useQuery, useInfiniteQuery, keepPreviousData } from '@tanstack/react-query'
import axios from 'axios'

const API_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL

export const useAnalyticsStats = (range: string = 'all', options?: { statsOnly?: boolean; enabled?: boolean; tz?: string; from?: string; to?: string }) => {
  // Creator windows are bucketed in the viewer's zone (UTC on the server when no tz is sent).
  const tz = options?.tz || browserTz()
  const custom = range === 'custom' && options?.from && options?.to ? { from: options.from, to: options.to } : {}
  return useQuery({
    queryKey: ['analytics-stats', range, tz, custom, options?.statsOnly],
    queryFn: async () => {
      const { data } = await axios.get(`${API_URL}/api/analytics/dashboard`, {
          params: {
              range,
              tz,
              ...custom,
              statsOnly: options?.statsOnly
          },
          withCredentials: true
      })
      return data
    },
    retry: false,
    enabled: options?.enabled ?? true,
  })
}

export const useAnalyticsList = (
  type: string,
  limit: number = 10,
  options?: {
    enabled?: boolean,
    mode?: 'admin' | 'creator',
    range?: string,  // Creator mode only: '7d', '30d', '90d', '365d', 'all', 'custom'. Admin mode follows the shared filter.
    sort?: string    // Sort key (e.g. 'views', 'earnings', 'runs')
    dir?: 'asc' | 'desc' // Creator mode: sort direction (the server sorts the FULL list, not just loaded rows)
    search?: string  // Creator mode: title search over the full list, server side
    tz?: string      // Creator mode: viewer zone (defaults to the browser's)
    from?: string    // Creator mode, range 'custom' only
    to?: string
  }
) => {
  const filter = useAnalyticsFilter()
  const isAdmin = options?.mode === 'admin'
  // Admin lists follow the shared filter (range/from/to/tz); creator lists keep their own preset,
  // always with the viewer's zone so day boundaries match the overview.
  const creatorRange = options?.range || 'all'
  const windowQ = isAdmin
    ? windowParams(filter)
    : {
        range: creatorRange,
        tz: options?.tz || filter.tz,
        ...(creatorRange === 'custom' && options?.from && options?.to ? { from: options.from, to: options.to } : {}),
      }
  const extraQ = isAdmin ? {} : { dir: options?.dir, search: options?.search || undefined }
  return useInfiniteQuery({
    queryKey: ['analytics-list', type, options?.mode, windowQ, options?.sort, extraQ], // Include window + sort in cache key
    queryFn: async ({ pageParam }) => {
      const endpoint = isAdmin ? `${API_URL}/api/analytics/admin` : `${API_URL}/api/analytics/dashboard`
      const { data } = await axios.get(endpoint, {
        params: {
            type: type,
            page: pageParam,
            limit,
            ...windowQ,
            ...extraQ,
            sort: options?.sort // Pass sort to backend
        },
        withCredentials: true
      })
      return data
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      return lastPage.hasNextPage ? lastPage.nextPage : undefined
    },
    // A new search / sort keeps showing the rows already loaded until the new list arrives (no empty flash). Each list
    // has its own hook instance, so a placeholder never comes from another tab's list.
    placeholderData: keepPreviousData,
    retry: false,
    refetchOnWindowFocus: false,
    enabled: options?.enabled !== undefined ? options.enabled : true
  })
}


// allow generic params to pass 'where', 'sort', etc.
export const useTransactionHistory = (page = 1, limit = 10, queryParams: any = {}) => {
  return useQuery({
    queryKey: ['transaction-history', page, limit, JSON.stringify(queryParams)],
    queryFn: async () => {
    // Determine if queryParams is a string (legacy/manual query building) or object
    const params = typeof queryParams === 'string'
        ? new URLSearchParams(queryParams) // won't work easily with complex nesting unless handled manually
        : { page, limit, ...queryParams }

    // If queryParams is a string like "&where[foo]=bar", we need to append it.
    // Best practice: let the component pass an object.

    const { data } = await axios.get(`${API_URL}/api/analytics/history`, {
      params,
      withCredentials: true
    })
    return data
    },
    placeholderData: keepPreviousData,
    retry: false,
  })
}

export const useInfiniteTransactionHistory = (limit = 10, queryParams: any = {}) => {
  return useInfiniteQuery({
    queryKey: ['transaction-history-infinite', limit, JSON.stringify(queryParams)],
    queryFn: async ({ pageParam }) => {
      const params = typeof queryParams === 'string'
        ? new URLSearchParams(queryParams)
        : { page: pageParam, limit, ...queryParams }

      if (typeof queryParams === 'string') {
          // If string, we assume it's properly formatted query string parts but we can't easily merge page
          // Ideally components should pass objects.
          // For now, let's assume object usage for new infinite hook.
      } else {
        params.page = pageParam
      }

      const { data } = await axios.get(`${API_URL}/api/analytics/history`, {
        params,
        withCredentials: true
      })
      return data
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      return lastPage.hasNextPage ? lastPage.nextPage : undefined
    },
    retry: false,
    refetchOnWindowFocus: false,
  })
}


export const useInfiniteOrders = (limit = 10, queryParams: any = {}) => {
  return useInfiniteQuery({
    queryKey: ['orders-history-infinite', limit, JSON.stringify(queryParams)],
    queryFn: async ({ pageParam }) => {
      const { data } = await axios.get(`${API_URL}/api/orders/get-user-orders`, {
        params: { page: pageParam, limit, ...queryParams },
        withCredentials: true
      })
      return data
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      return lastPage.hasNextPage ? lastPage.nextPage : undefined
    },
    retry: false,
    refetchOnWindowFocus: false,
  })
}

/** Viewer's IANA zone. Default for the analytics timezone selector. */
/** Legacy IANA names some browsers still report, mapped to the canonical zone the rest of the app lists. */
const TZ_ALIASES: Record<string, string> = {
  'Asia/Calcutta': 'Asia/Kolkata',
  'Asia/Katmandu': 'Asia/Kathmandu',
  'Asia/Rangoon': 'Asia/Yangon',
  'Asia/Saigon': 'Asia/Ho_Chi_Minh',
  'Asia/Dacca': 'Asia/Dhaka',
  'Asia/Thimbu': 'Asia/Thimphu',
  'Asia/Ulan_Bator': 'Asia/Ulaanbaatar',
  'Asia/Macao': 'Asia/Macau',
  'Europe/Kiev': 'Europe/Kyiv',
  'America/Buenos_Aires': 'America/Argentina/Buenos_Aires',
  'Pacific/Truk': 'Pacific/Chuuk',
  'Atlantic/Faeroe': 'Atlantic/Faroe',
}

/** Same zone, canonical name (Asia/Calcutta -> Asia/Kolkata); unknown names pass through unchanged. */
export const canonicalTz = (tz: string): string => {
  const alias = TZ_ALIASES[tz]
  return alias && isValidTz(alias) ? alias : tz
}

export const browserTz = (): string => {
  try {
    return canonicalTz(Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC')
  } catch {
    return 'UTC'
  }
}

// ───────────────────────── Shared analytics filter (range / from / to / tz) ─────────────────────────

export const ANALYTICS_RANGES = ['24h', '7d', '30d', '60d', '90d', '180d', '365d', 'all', 'custom'] as const
export type AnalyticsRange = (typeof ANALYTICS_RANGES)[number]
export const DEFAULT_RANGE: AnalyticsRange = '30d'
export const MAX_CUSTOM_DAYS = 731

export const isAnalyticsRange = (v: unknown): v is AnalyticsRange =>
  typeof v === 'string' && (ANALYTICS_RANGES as readonly string[]).includes(v)

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/

/** True for a real calendar day written YYYY-MM-DD (rejects 2026-02-31). */
export const isDay = (v: unknown): v is string => {
  if (typeof v !== 'string' || !DAY_RE.test(v)) return false
  const [y, m, d] = v.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d))
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d
}

export const isValidTz = (tz: unknown): tz is string => {
  if (typeof tz !== 'string' || !tz) return false
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz })
    return true
  } catch {
    return false
  }
}

/** Calendar day (YYYY-MM-DD) of an instant in the given zone. */
export const dayInTz = (date: Date | number | string, tz: string): string =>
  new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(date))

/** "2026-10-05 14:03:09" of an instant as seen in `tz` (never the browser's zone). */
export const dateTimeInTz = (date: Date | number | string, tz: string): string => {
  const d = new Date(date)
  if (isNaN(d.getTime())) return ''
  const parts: Record<string, string> = {}
  for (const p of new Intl.DateTimeFormat('en-CA', {
    timeZone: tz,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(d)) {
    parts[p.type] = p.value
  }
  return `${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute}:${parts.second}`
}

/**
 * Pages through a paginated endpoint until it reports no next page (safety cap: `maxPages`),
 * so CSV exports are complete even though the server clamps `limit`. `capped` is true when the
 * cap stopped the loop with more data still available.
 */
export async function fetchAllPages<T = any>(
  fetchPage: (page: number) => Promise<any>,
  getDocs: (res: any) => T[] | undefined,
  hasNext: (res: any) => boolean,
  maxPages = 500,
): Promise<{ docs: T[]; capped: boolean }> {
  const docs: T[] = []
  for (let page = 1; page <= maxPages; page++) {
    const res = await fetchPage(page)
    const batch = getDocs(res) ?? []
    docs.push(...batch)
    if (!hasNext(res) || batch.length === 0) return { docs, capped: false }
  }
  return { docs, capped: true }
}

const dayToUtcMs = (day: string): number => {
  const [y, m, d] = day.split('-').map(Number)
  return Date.UTC(y, m - 1, d)
}

export const addDays = (day: string, n: number): string => new Date(dayToUtcMs(day) + n * 86_400_000).toISOString().slice(0, 10)

/** Inclusive number of calendar days from..to. */
export const inclusiveDays = (from: string, to: string): number => Math.round((dayToUtcMs(to) - dayToUtcMs(from)) / 86_400_000) + 1

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** "5 Oct 2026" from YYYY-MM-DD, with no timezone shifting. */
export const formatDay = (day: string): string => {
  if (!isDay(day)) return day
  const [y, m, d] = day.split('-').map(Number)
  return `${d} ${MONTHS[m - 1]} ${y}`
}

/** Short zone abbreviation for an instant in a zone, e.g. "IST", "GMT+1". */
export const tzAbbr = (tz: string, at: Date | number | string = new Date()): string => {
  try {
    const part = new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'short' }).formatToParts(new Date(at)).find((p) => p.type === 'timeZoneName')
    return part?.value || tz
  } catch {
    return tz
  }
}

export interface AnalyticsFilter {
  range: AnalyticsRange
  /** Inclusive start day (only when range === 'custom'). */
  from?: string
  /** Inclusive end day (only when range === 'custom'). */
  to?: string
  tz: string
  /** Admin: leave staff (role admin) accounts out of the figures. Default false: staff are charged like any user. */
  excludeStaff?: boolean
}

/** Normalises raw (URL) values: whitelist the range, validate custom days, clamp to today / 731 days in `tz`. */
export function resolveFilter(rawRange?: string | null, rawFrom?: string | null, rawTo?: string | null, rawTz?: string | null): AnalyticsFilter {
  const tz = isValidTz(rawTz) ? canonicalTz(rawTz) : browserTz()
  const range = isAnalyticsRange(rawRange) ? rawRange : DEFAULT_RANGE
  if (range !== 'custom') return { range, tz }
  if (isDay(rawFrom) && isDay(rawTo)) {
    const today = dayInTz(new Date(), tz)
    let from: string = rawFrom
    let to: string = rawTo
    // A zone change can put `to` in the future for that zone: clamp it and shift `from` with it.
    if (to > today) to = today
    if (from > to) from = to
    if (inclusiveDays(from, to) > MAX_CUSTOM_DAYS) from = addDays(to, -(MAX_CUSTOM_DAYS - 1))
    return { range, from, to, tz }
  }
  return { range: DEFAULT_RANGE, tz }
}

/** Query params every admin analytics endpoint understands. */
export const windowParams = (f: AnalyticsFilter): { range: string; tz: string; from?: string; to?: string; excludeStaff?: string } => ({
  ...(f.range === 'custom' && f.from && f.to ? { range: 'custom', from: f.from, to: f.to, tz: f.tz } : { range: f.range, tz: f.tz }),
  ...(f.excludeStaff ? { excludeStaff: '1' } : {}),
})

const rangeWord = (range: string): string => {
  if (range === 'all') return 'All time'
  if (range === '24h') return 'Last 24 hours'
  if (range === 'custom') return 'Custom range'
  return `Last ${range.replace('d', '')} days`
}

export interface ServerWindow {
  range?: string
  tz?: string
  from?: string | null
  to?: string | null
  /** 'utc-day' = the numbers are bucketed in UTC days regardless of `tz` (e.g. announcements). */
  bucketing?: string
}

/**
 * Human text for the window a response covers, e.g.
 * "5 Oct 2026 – 6 Oct 2026 · Asia/Kolkata (00:00–24:00)". Prefers the server's resolved
 * `window`; falls back to the requested filter when a response has none yet.
 * `zone: false` leaves the time zone out (panels under a header that already states it); UTC-day
 * bucketing is still called out because it differs from the header's zone.
 */
export function windowText(filter: AnalyticsFilter, window?: ServerWindow | null, opts: { zone?: boolean } = {}): string {
  const tz = window?.tz || filter.tz
  const from = window?.from ?? (filter.range === 'custom' ? filter.from : undefined)
  const to = window?.to ?? (filter.range === 'custom' ? filter.to : undefined)
  const range = window?.range || filter.range
  const dayOf = (v: string) => (isDay(v) ? v : dayInTz(v, tz))
  // UTC-bucketed data (announcements) must not claim the selected zone: its days are UTC days.
  const utc = window?.bucketing === 'utc-day'
  const zone = utc ? 'UTC days' : tz
  const z = utc || opts.zone !== false ? ` · ${zone}` : ''
  if (range === '24h') return utc ? `Today (UTC) · ${zone}` : `Last 24 hours${opts.zone === false ? '' : ` · ${tz}`}`
  if (from && to) {
    // Presets (7d, 30d, ...) end at "now", only a custom range covers whole days up to 24:00.
    const tail = range === 'custom' ? (utc ? '(00:00–24:00 UTC)' : '(00:00–24:00)') : '(today until now)'
    return `${formatDay(dayOf(from))} – ${formatDay(dayOf(to))}${z} ${tail}`
  }
  if (range === 'all') return to ? `All time up to ${formatDay(dayOf(to))}${z}` : `All time${z}`
  return `${rangeWord(range)}${z}`
}

// ───────────────────────── URL-backed params ─────────────────────────

/**
 * The query string most recently requested by a change the router has not applied yet.
 * router.replace() lands asynchronously, so two quick changes built on the rendered params
 * would overwrite each other; changes build on this instead and it clears once the URL catches up.
 */
let pendingQuery: { pathname: string; query: string } | null = null

export function useUrlParams() {
  const params = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const current = params?.toString() ?? ''
  useEffect(() => {
    if (pendingQuery && (pendingQuery.pathname !== pathname || pendingQuery.query === current)) pendingQuery = null
  }, [current, pathname])
  const setParams = useCallback(
    (changes: Record<string, string | null | undefined>) => {
      const base = pendingQuery?.pathname === pathname ? pendingQuery.query : current
      const next = new URLSearchParams(base)
      for (const [key, value] of Object.entries(changes)) {
        if (value === null || value === undefined || value === '') next.delete(key)
        else next.set(key, value)
      }
      pendingQuery = { pathname, query: next.toString() }
      router.replace(`${pathname}?${next.toString()}`, { scroll: false })
    },
    [current, pathname, router],
  )
  return { params, setParams }
}

/**
 * The one analytics filter every admin view shares, persisted in the URL as
 * ?range=&from=&to=&tz=. Hooks in this file read it themselves, so changing it refetches
 * every query that is mounted (the values are part of each react-query key).
 */
export function useAnalyticsFilter() {
  const { params, setParams } = useUrlParams()
  const rawRange = params?.get('range') ?? null
  const rawFrom = params?.get('from') ?? null
  const rawTo = params?.get('to') ?? null
  const rawTz = params?.get('tz') ?? null
  const excludeStaff = params?.get('staff') === 'exclude'
  const filter = useMemo(() => ({ ...resolveFilter(rawRange, rawFrom, rawTo, rawTz), ...(excludeStaff ? { excludeStaff: true } : {}) }), [rawRange, rawFrom, rawTo, rawTz, excludeStaff])
  const setFilter = useCallback(
    (next: { range?: string; from?: string | null; to?: string | null; tz?: string; excludeStaff?: boolean }) => {
      const changes: Record<string, string | null | undefined> = {}
      if (next.excludeStaff !== undefined) changes.staff = next.excludeStaff ? 'exclude' : null
      if (next.range !== undefined) {
        changes.range = isAnalyticsRange(next.range) ? next.range : DEFAULT_RANGE
        if (next.range !== 'custom') {
          changes.from = null
          changes.to = null
        }
      }
      if (next.from !== undefined) changes.from = next.from
      if (next.to !== undefined) changes.to = next.to
      if (next.tz !== undefined) changes.tz = isValidTz(next.tz) ? next.tz : browserTz()
      setParams(changes)
    },
    [setParams],
  )
  return { ...filter, setFilter }
}

/** Query params for the selected window; a stable object per filter value. */
export function useWindowParams() {
  const { range, from, to, tz, excludeStaff } = useAnalyticsFilter()
  return useMemo(() => windowParams({ range, from, to, tz, excludeStaff }), [range, from, to, tz, excludeStaff])
}

// ───────────────────────── Admin hooks ─────────────────────────

export interface AdminWindow {
  range: string
  tz: string
  from: string | null
  to: string | null
}

// One-shot flag: the next admin-stats request asks the server to bypass its SWR cache (refresh=1).
let forceAdminRefresh = false
let refreshEpoch = 0
const seenRefreshEpoch: Record<string, number> = {}
export const requestAdminStatsRefresh = () => {
  forceAdminRefresh = true
  refreshEpoch += 1
}
/**
 * True ONCE per Refresh click for each consumer id ('models', 'model-runs', 'transactions', 'rankings'): that request adds
 * refresh=1 so the server drops its cached body instead of serving the stale one. (The stats request also clears the
 * whole analytics cache family server-side; this covers the race where a list refetches first.)
 */
export const takeAdminRefresh = (id: string): boolean => {
  if ((seenRefreshEpoch[id] ?? 0) >= refreshEpoch) return false
  seenRefreshEpoch[id] = refreshEpoch
  return true
}

export const useAdminStats = () => {
  const w = useWindowParams()
  return useQuery({
    queryKey: ['admin-stats', w],
    queryFn: async () => {
      const refresh = forceAdminRefresh
      forceAdminRefresh = false
      const { data } = await axios.get(`${API_URL}/api/analytics/admin`, {
          params: refresh ? { ...w, refresh: 1 } : w,
          withCredentials: true
      })
      return data
    },
    retry: false, // Don't retry if 403 (not admin)
    // Keep the previous window on screen while the next one loads (no skeleton flash).
    placeholderData: keepPreviousData,
    staleTime: 30_000, // matches the server's 30s fresh window
  })
}

export interface TrendPoint {
  date: string
  gmv: number
  orders: number
  signups: number
  spend: number
  actions: number
}

export interface TrendsResponse {
  granularity: 'day' | 'month'
  tz: string
  window?: AdminWindow
  generatedAt?: string
  totals: { gmv: number; orders: number; signups: number; spend: number; actions: number }
  points: TrendPoint[]
}

// Platform time series (daily up to ~3 months, monthly beyond) for the admin charts.
export const useAdminTrends = () => {
  const w = useWindowParams()
  return useQuery({
    queryKey: ['admin-trends', w],
    queryFn: async () => {
      const { data } = await axios.get(`${API_URL}/api/analytics/admin`, {
          params: { type: 'trends', ...w },
          withCredentials: true
      })
      return data as TrendsResponse
    },
    retry: false,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  })
}

// Last coupons + summary for the revenue tab (date-filtered usage).
export const useAdminCoupons = (limit = 7) => {
  const w = useWindowParams()
  return useQuery({
    queryKey: ['admin-coupons-preview', w, limit],
    queryFn: async () => {
      const { data } = await axios.get(`${API_URL}/api/analytics/coupons`, {
          params: { ...w, page: 1, limit, sort: 'recent' },
          withCredentials: true
      })
      return data
    },
    retry: false,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  })
}

// Partner referral offers: cost (Joules given) vs outcomes (purchases, spending) of the users each offer brought in.
export const useAdminReferralOffers = () => {
  const w = useWindowParams()
  return useQuery({
    queryKey: ['admin-referral-offers', w],
    queryFn: async () => {
      const { data } = await axios.get(`${API_URL}/api/analytics/admin/referral-offers`, {
        params: w,
        withCredentials: true,
      })
      return data as ReferralOffersReport
    },
    retry: false,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  })
}

export type ReferralOfferStatus = 'live' | 'scheduled' | 'paused' | 'ended' | 'used_up'

export interface ReferralOfferRow {
  id: string
  name: string
  status: ReferralOfferStatus
  partner: { id: string | null; name: string; email: string | null; referralCode: string | null }
  partnerType: string | null
  startsAt: string | null
  endsAt: string | null
  createdAt: string | null
  rewards: { referee: number; referrer: number }
  limits: { maxRedemptions: number | null; budgetJoules: number | null; budgetUsedPct: number | null; remaining: number | null }
  lifetime: { newUsers: number; joulesPaid: number }
  period: { newUsers: number; refereeJoules: number; partnerJoules: number; totalJoules: number; lastPaidAt: string | null }
  outcomes: {
    purchasers: number
    conversionPct: number
    orders: number
    revenueInr: number
    joulesBought: number
    spenders: number
    joulesSpent: number
    costPerJouleBought: number | null
  }
}

export interface ReferralOffersReport {
  summary: {
    offers: number
    liveOffers: number
    newUsers: number
    refereeJoules: number
    partnerJoules: number
    totalJoules: number
    purchasers: number
    conversionPct: number
    revenueInr: number
    joulesBought: number
  }
  offers: ReferralOfferRow[]
  generatedAt: string
  dataNotes: string[]
}

// Top bounty hunters (date-filtered) from the bounty analytics endpoint.
export const useAdminTopHunters = () => {
  const w = useWindowParams()
  return useQuery({
    queryKey: ['admin-top-hunters', w],
    queryFn: async () => {
      const { data } = await axios.get(`${API_URL}/api/bounties/admin-analytics`, {
          params: { page: 1, limit: 1, ...w, listingsLimit: 1, listingsPage: 1 },
          withCredentials: true
      })
      return Array.isArray(data?.topHunters) ? data.topHunters : []
    },
    retry: false,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  })
}

// Cookie-consent summary + trend.
export const useAdminConsentStats = () => {
  const w = useWindowParams()
  return useQuery({
    queryKey: ['admin-consent-stats', w],
    queryFn: async () => {
      const { data } = await axios.get(`${API_URL}/api/analytics/consent/admin-stats`, {
          params: w,
          withCredentials: true
      })
      return data
    },
    retry: false,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  })
}

// Orders / payouts: callers still pass their own filters (status, search...); the shared
// window always wins so the table can never disagree with the rest of the page.
export const useAdminOrders = (limit = 10, queryParams: any = {}) => {
  const w = useWindowParams()
  return useInfiniteQuery({
    queryKey: ['admin-orders-infinite', limit, JSON.stringify(queryParams), w],
    queryFn: async ({ pageParam }) => {
      const { data } = await axios.get(`${API_URL}/api/orders/admin-orders`, {
        params: { page: pageParam, limit, ...queryParams, ...w },
        withCredentials: true
      })
      return data
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      return lastPage.hasNextPage ? lastPage.nextPage : undefined
    },
    retry: false,
    refetchOnWindowFocus: false,
  })
}

export const useAdminPayouts = (limit = 10, queryParams: any = {}) => {
  const w = useWindowParams()
  return useInfiniteQuery({
    queryKey: ['admin-payouts-infinite', limit, JSON.stringify(queryParams), w],
    queryFn: async ({ pageParam }) => {
      const { data } = await axios.get(`${API_URL}/api/analytics/admin`, {
        params: {
            type: 'payouts',
            page: pageParam,
            limit,
            ...queryParams,
            ...w
        },
        withCredentials: true
      })
      return data
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      return lastPage.hasNextPage ? lastPage.nextPage : undefined
    },
    retry: false,
    refetchOnWindowFocus: false,
  })
}
