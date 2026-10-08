import { useQuery, keepPreviousData } from '@tanstack/react-query'
import axios from 'axios'
import { takeAdminRefresh } from '@/app/hooks/use-analytics'
import { cleanParams, type Params } from '../adminTable'

const API_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL

export interface AdminRankingsResponse {
  category: string
  docs: Record<string, any>[]
  totalDocs: number
  totalPages: number
  page: number
  limit: number
  sort?: string
  summary: Record<string, number | null>
  window?: { range?: string; tz?: string; from?: string | null; to?: string | null }
  generatedAt?: string
  dataNotes?: string[]
}

/** One page of a ranking / per-item table (GET /analytics/admin/rankings). Key starts with "admin" so Refresh covers it. */
export function useAdminRankings(params: Params) {
  const p = cleanParams(params)
  return useQuery({
    queryKey: ['admin-rankings', p],
    queryFn: async () => {
      const { data } = await axios.get<AdminRankingsResponse>(`${API_URL}/api/analytics/admin/rankings`, {
        params: takeAdminRefresh('rankings') ? { ...p, refresh: '1' } : p,
        withCredentials: true,
      })
      return data
    },
    retry: false,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
    refetchOnWindowFocus: false,
  })
}
