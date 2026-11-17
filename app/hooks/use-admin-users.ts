import { keepPreviousData, useInfiniteQuery, useMutation, useQuery, type QueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { useAnalyticsFilter, useWindowParams } from '@/app/hooks/use-analytics'
import { cleanParams } from '@/components/dashboard/analytics/admin/adminTable'
import type {
  AdminActivityResponse,
  AdminLiveFeedResponse,
  LiveFeedFilter,
  AdminRevealResponse,
  AdminUserDetail,
  AdminUserInsights,
  AdminUserListResponse,
} from '@/components/dashboard/analytics/admin/users/activityTypes'
import {
  toActivityParams,
  toListParams,
  USER_REF_RE,
  type ActivityFilters,
  type UsersState,
} from '@/components/dashboard/analytics/admin/users/usersTable'

const API_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL
const BASE = `${API_URL}/api/analytics/admin/users`

// Every key starts with "admin" so the page's Refresh button and spinner cover these queries (isAdminAnalyticsQuery).

type Section = 'usage' | 'purchases' | 'creations'

const userUrl = (ref: string, suffix = '') => `${BASE}/${encodeURIComponent(ref)}${suffix}`

const fetchUser = async (ref: string, tz: string) => {
  const { data } = await axios.get<AdminUserDetail>(userUrl(ref), { params: { tz }, withCredentials: true })
  return data
}

/** One page of the users / guests table. The cursor comes from the pager's stack; the previous page stays on screen while the next loads. */
export function useAdminUsers(state: UsersState, cursor: string | null, limit: number) {
  const win = useWindowParams()
  const p = cleanParams(toListParams(state, cursor, limit, win))
  return useQuery({
    queryKey: ['admin-users', p],
    queryFn: async () => {
      const { data } = await axios.get<AdminUserListResponse>(BASE, { params: p, withCredentials: true })
      return data
    },
    retry: false,
    placeholderData: keepPreviousData,
    staleTime: 15_000,
    refetchOnWindowFocus: false,
  })
}

/** Profile, milestones, charts and drop-off analysis for the drawer (`ref` = 24-hex user id or `g_` guest key). */
export function useAdminUser(ref: string | null) {
  const { tz } = useAnalyticsFilter()
  return useQuery({
    queryKey: ['admin-user', ref, tz],
    queryFn: () => fetchUser(ref as string, tz),
    enabled: !!ref && USER_REF_RE.test(ref),
    retry: false,
    staleTime: 30_000,
    refetchOnWindowFocus: false,
  })
}

/** Row hover: warms the drawer's detail request so opening it feels instant. */
export function prefetchAdminUser(qc: QueryClient, ref: string, tz: string) {
  if (!USER_REF_RE.test(ref)) return
  return qc.prefetchQuery({ queryKey: ['admin-user', ref, tz], queryFn: () => fetchUser(ref, tz), staleTime: 30_000 })
}

/** Newest-first timeline, keyset-paged by the server's cursor. */
export function useAdminUserActivity(ref: string, filters: ActivityFilters) {
  const win = useWindowParams()
  return useInfiniteQuery({
    queryKey: ['admin-user-activity', ref, filters, win],
    queryFn: async ({ pageParam }) => {
      const params = cleanParams(toActivityParams(filters, win, pageParam))
      const { data } = await axios.get<AdminActivityResponse>(userUrl(ref, '/activity'), { params, withCredentials: true })
      return data
    },
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    enabled: USER_REF_RE.test(ref),
    retry: false,
    staleTime: 10_000,
    refetchOnWindowFocus: false,
  })
}

/** Usage / purchases / creations aggregates; each tab asks for its own section only when opened. */
export function useAdminUserInsights<S extends Section>(ref: string, section: S) {
  const win = useWindowParams()
  return useQuery({
    queryKey: ['admin-user-insights', ref, section, win],
    queryFn: async () => {
      const { data } = await axios.get<AdminUserInsights>(userUrl(ref, '/insights'), { params: { ...win, section }, withCredentials: true })
      return data.data as Extract<AdminUserInsights, { section: S }>['data']
    },
    enabled: USER_REF_RE.test(ref),
    retry: false,
    staleTime: 30_000,
    refetchOnWindowFocus: false,
  })
}

export interface RevealRequest {
  ref: string
  fields: Array<'email' | 'phone'>
  reason: string
  code: string
}

/** Reveals masked contact details. A mutation with no cache retention: the values live only in the caller's state. */
export function useRevealUserField() {
  return useMutation({
    mutationKey: ['admin-user-reveal'],
    gcTime: 0,
    retry: false,
    mutationFn: async ({ ref, fields, reason, code }: RevealRequest) => {
      const { data } = await axios.post<AdminRevealResponse>(userUrl(ref, '/reveal'), { fields, reason, code }, { withCredentials: true, headers: { 'Content-Type': 'application/json' } })
      return data
    },
  })
}

/**
 * The admin live feed: newest meaningful events across everyone. Polls every 10 s while `live` is on and the tab is
 * visible (react-query pauses interval refetches in background tabs); the previous result stays on screen meanwhile.
 */
export function useAdminLiveFeed(opts: { filter: LiveFeedFilter; staff: boolean; limit: number; live: boolean }) {
  const { tz } = useAnalyticsFilter()
  const params = { filter: opts.filter, staff: opts.staff ? '1' : '0', limit: opts.limit, tz }
  return useQuery({
    queryKey: ['admin-live-feed', params],
    queryFn: async () => {
      const { data } = await axios.get<AdminLiveFeedResponse>(`${API_URL}/api/analytics/admin/live`, { params, withCredentials: true })
      return data
    },
    retry: 1,
    placeholderData: keepPreviousData,
    staleTime: 5_000,
    refetchInterval: opts.live ? 10_000 : false,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: opts.live,
  })
}
