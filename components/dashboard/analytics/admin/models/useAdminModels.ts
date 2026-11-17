import { useQuery, keepPreviousData } from '@tanstack/react-query'
import axios from 'axios'
import { takeAdminRefresh } from '@/app/hooks/use-analytics'
import { cleanParams, type Params } from '../adminTable'
import type { AdminModelRunsResponse, AdminModelsResponse } from '../adminTypes'

const API_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL

/** Readable message from an axios failure (403 -> access, else the server's own error text). */
export function apiErrorMessage(e: unknown): string {
  const err = e as { response?: { status?: number; data?: { error?: string; message?: string } }; message?: string }
  const status = err?.response?.status
  if (status === 401 || status === 403) return 'You need an admin account to view this.'
  return err?.response?.data?.error || err?.response?.data?.message || err?.message || 'Request failed'
}

// Query keys start with "admin" so the page's Refresh button and spinner cover them (isAdminAnalyticsQuery).

/** One page of models with run/charge/cost figures for the window (E1). */
export function useAdminModels(params: Params) {
  const p = cleanParams(params)
  return useQuery({
    queryKey: ['admin-models', p],
    queryFn: async () => {
      const { data } = await axios.get<AdminModelsResponse>(`${API_URL}/api/analytics/admin/models`, { params: takeAdminRefresh('models') ? { ...p, refresh: '1' } : p, withCredentials: true })
      return data
    },
    retry: false,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
    refetchOnWindowFocus: false,
  })
}

/** One page of runs for a single model (E2); disabled until a model is picked. */
export function useAdminModelRuns(params: Params, enabled: boolean) {
  const p = cleanParams(params)
  return useQuery({
    queryKey: ['admin-model-runs', p],
    queryFn: async () => {
      const { data } = await axios.get<AdminModelRunsResponse>(`${API_URL}/api/analytics/admin/models/runs`, { params: takeAdminRefresh('model-runs') ? { ...p, refresh: '1' } : p, withCredentials: true })
      return data
    },
    enabled,
    retry: false,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
    refetchOnWindowFocus: false,
  })
}
