import { useQuery, useInfiniteQuery } from '@tanstack/react-query'
import axios from 'axios'

const API_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL

export const useAnalyticsStats = (range: string = 'all') => {
  return useQuery(['analytics-stats', range], async () => {
    const { data } = await axios.get(`${API_URL}/api/analytics/dashboard`, {
        params: { range },
        withCredentials: true
    })
    return data
  }, {
    refetchInterval: 30000 
  })
}

// allow generic params to pass 'where', 'sort', etc.
export const useTransactionHistory = (page = 1, limit = 10, queryParams: any = {}) => {
  return useQuery(['transaction-history', page, limit, JSON.stringify(queryParams)], async () => {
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
  }, {
      keepPreviousData: true
  })
}

export const useInfiniteTransactionHistory = (limit = 10, queryParams: any = {}) => {
  return useInfiniteQuery(
    ['transaction-history-infinite', limit, JSON.stringify(queryParams)],
    async ({ pageParam = 1 }) => {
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
    {
      getNextPageParam: (lastPage) => {
        return lastPage.hasNextPage ? lastPage.nextPage : undefined
      },
    }
  )
}


export const useInfiniteOrders = (limit = 10, queryParams: any = {}) => {
  return useInfiniteQuery(
    ['orders-history-infinite', limit, JSON.stringify(queryParams)],
    async ({ pageParam = 1 }) => {
      const { data } = await axios.get(`${API_URL}/api/orders/get-user-orders`, {
        params: { page: pageParam, limit, ...queryParams },
        withCredentials: true
      })
      return data
    },
    {
      getNextPageParam: (lastPage) => {
        return lastPage.hasNextPage ? lastPage.nextPage : undefined
      },
    }
  )
}

export const useAdminStats = (range: string = 'all') => {
  return useQuery(['admin-stats', range], async () => {
    const { data } = await axios.get(`${API_URL}/api/analytics/admin`, {
        params: { range },
        withCredentials: true
    })
    return data
  }, {
    refetchInterval: 60000,
    retry: false // Don't retry if 403 (not admin)
  })
}
