import { useQuery, useInfiniteQuery, keepPreviousData } from '@tanstack/react-query'
import axios from 'axios'

const API_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL

export const useAnalyticsStats = (range: string = 'all', options?: { statsOnly?: boolean; enabled?: boolean }) => {
  return useQuery({
    queryKey: ['analytics-stats', range, options?.statsOnly],
    queryFn: async () => {
      const { data } = await axios.get(`${API_URL}/api/analytics/dashboard`, {
          params: { 
              range,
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
    range?: string,  // Date range filter: '7d', '30d', '90d', '365d', 'all'
    sort?: string    // Sort key (e.g. 'views', 'earnings', 'runs')
  }
) => {
  return useInfiniteQuery({
    queryKey: ['analytics-list', type, options?.mode, options?.range, options?.sort], // Include sort in cache key
    queryFn: async ({ pageParam }) => {
      const endpoint = options?.mode === 'admin' ? `${API_URL}/api/analytics/admin` : `${API_URL}/api/analytics/dashboard`
      const { data } = await axios.get(endpoint, {
        params: { 
            type: type, 
            page: pageParam, 
            limit,
            range: options?.range || 'all',  // Pass range to backend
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

export const useAdminStats = (range: string = 'all') => {
  return useQuery({
    queryKey: ['admin-stats', range],
    queryFn: async () => {
      const { data } = await axios.get(`${API_URL}/api/analytics/admin`, {
          params: { range },
          withCredentials: true
      })
      return data
    },
    retry: false, // Don't retry if 403 (not admin)
    // Keep the previous range on screen while the next one loads (no skeleton flash).
    placeholderData: keepPreviousData,
    staleTime: 30_000, // matches the server's 30s fresh window
  })
}

// Platform time series (daily up to ~3 months, monthly beyond) for the admin charts.
export const useAdminTrends = (range: string = 'all') => {
  return useQuery({
    queryKey: ['admin-trends', range],
    queryFn: async () => {
      const { data } = await axios.get(`${API_URL}/api/analytics/admin`, {
          params: { type: 'trends', range },
          withCredentials: true
      })
      return data as {
        granularity: 'day' | 'month'
        points: { date: string; gmv: number; orders: number; signups: number; spend: number; actions: number }[]
      }
    },
    retry: false,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  })
}

// Last coupons + summary for the revenue tab (date-filtered usage).
export const useAdminCoupons = (range: string = 'all', limit = 7) => {
  return useQuery({
    queryKey: ['admin-coupons-preview', range, limit],
    queryFn: async () => {
      const { data } = await axios.get(`${API_URL}/api/analytics/coupons`, {
          params: { range, page: 1, limit, sort: 'recent' },
          withCredentials: true
      })
      return data
    },
    retry: false,
    staleTime: 30_000,
  })
}

// Top bounty hunters (date-filtered) from the bounty analytics endpoint.
export const useAdminTopHunters = (range: string = 'all') => {
  return useQuery({
    queryKey: ['admin-top-hunters', range],
    queryFn: async () => {
      const { data } = await axios.get(`${API_URL}/api/bounties/admin-analytics`, {
          params: { page: 1, limit: 1, range, listingsLimit: 1, listingsPage: 1 },
          withCredentials: true
      })
      return Array.isArray(data?.topHunters) ? data.topHunters : []
    },
    retry: false,
    staleTime: 30_000,
  })
}

// Cookie-consent summary + 14-day trend.
export const useAdminConsentStats = (range: string = 'all') => {
  return useQuery({
    queryKey: ['admin-consent-stats', range],
    queryFn: async () => {
      const { data } = await axios.get(`${API_URL}/api/analytics/consent/admin-stats`, {
          params: { range },
          withCredentials: true
      })
      return data
    },
    retry: false,
    staleTime: 30_000,
  })
}

export const useAdminOrders = (limit = 10, queryParams: any = {}) => {
  return useInfiniteQuery({
    queryKey: ['admin-orders-infinite', limit, JSON.stringify(queryParams)],
    queryFn: async ({ pageParam }) => {
      const { data } = await axios.get(`${API_URL}/api/orders/admin-orders`, {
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

export const useAdminPayouts = (limit = 10, queryParams: any = {}) => {
  return useInfiniteQuery({
    queryKey: ['admin-payouts-infinite', limit, JSON.stringify(queryParams)],
    queryFn: async ({ pageParam }) => {
      const { data } = await axios.get(`${API_URL}/api/analytics/admin`, {
        params: { 
            type: 'payouts',
            page: pageParam, 
            limit, 
            ...queryParams 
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

