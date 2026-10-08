import { useQuery, keepPreviousData } from '@tanstack/react-query'
import axios from 'axios'
import { takeAdminRefresh } from '@/app/hooks/use-analytics'
import { cleanParams, type Params } from '../adminTable'
import type { AdminTxnResponse } from '../adminTypes'

const API_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL

/** One page of the platform-wide transactions ledger (E3). Key starts with "admin" so Refresh covers it. */
export function useAdminTransactions(params: Params) {
  const p = cleanParams(params)
  return useQuery({
    queryKey: ['admin-transactions', p],
    queryFn: async () => {
      const { data } = await axios.get<AdminTxnResponse>(`${API_URL}/api/analytics/admin/transactions`, { params: takeAdminRefresh('transactions') ? { ...p, refresh: '1' } : p, withCredentials: true })
      return data
    },
    retry: false,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
    refetchOnWindowFocus: false,
  })
}
