'use client'

import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { saveAs } from 'file-saver'
import { entryParams, rangeParams, type EntryFilters, type RangeState } from '@/lib/wallet/filters'
import { filenameFromDisposition, shouldRetry } from '@/lib/wallet/format';
import type { SeriesGranularity } from '@/lib/wallet/format';
import type {
  EntriesPage,
  MintRequestsPage,
  NegativeIntegrity,
  OrphanIntegrity,
  OutboxIntegrity,
  Reconciliations,
  StuckEscrowIntegrity,
  TwoFactorAttemptsPage,
  TwoFactorOverview,
  UserLookup,
  WalletOverview,
  WalletSeries,
} from './types'

const API = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL

type Params = Record<string, string | number | undefined>

/** One GET with the session cookie, cancellable. Empty values are dropped so the server never sees `x=`. */
async function get<T>(path: string, params: Params, signal?: AbortSignal): Promise<T> {
  const clean = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== ''))
  const res = await axios.get<T>(`${API}/api/analytics/${path}`, { params: clean, withCredentials: true, signal })
  return res.data
}

/**
 * Shared behaviour for every wallet query: don't retry client errors or rate limits, keep the previous data on screen
 * while a new filter loads (no flash of empty), and don't poll while the tab is hidden.
 */
const common = {
  retry: shouldRetry,
  placeholderData: keepPreviousData,
  refetchOnWindowFocus: false,
  refetchIntervalInBackground: false,
} as const

export const useWalletOverview = (range: RangeState, tz: string) =>
  useQuery({
    queryKey: ['wallet', 'overview', rangeParams(range, tz)],
    queryFn: ({ signal }) => get<WalletOverview>('wallet-overview', rangeParams(range, tz), signal),
    staleTime: 20_000,
    refetchInterval: 60_000, // the headline numbers stay current without the admin pressing refresh
    ...common,
  })

export const useWalletSeries = (range: RangeState, tz: string, granularity: SeriesGranularity | 'auto') =>
  useQuery({
    queryKey: ['wallet', 'series', rangeParams(range, tz), granularity],
    queryFn: ({ signal }) => get<WalletSeries>('wallet-timeseries', { ...rangeParams(range, tz), granularity }, signal),
    staleTime: 30_000,
    refetchInterval: 90_000,
    ...common,
  })

export const useReconciliations = (range: RangeState, tz: string) =>
  useQuery({
    queryKey: ['wallet', 'reconciliations', rangeParams(range, tz)],
    queryFn: ({ signal }) => get<Reconciliations>('wallet-reconciliations', { ...rangeParams(range, tz), limit: 400 }, signal),
    staleTime: 60_000,
    ...common,
  })

/** The statement, paged by cursor: "Load more" fetches exactly the next page, with no skipping or repeats. */
export const useWalletEntries = (filters: EntryFilters, tz: string, enabled: boolean) =>
  useInfiniteQuery({
    queryKey: ['wallet', 'entries', entryParams(filters, tz)],
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam, signal }) =>
      get<EntriesPage>('wallet-entries', { ...entryParams(filters, tz), limit: 25, cursor: pageParam, withTotal: pageParam ? undefined : 1 }, signal),
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    enabled,
    staleTime: 10_000,
    ...common,
  })

export const useMintRequests = (range: RangeState, tz: string, status: string) =>
  useQuery({
    queryKey: ['wallet', 'mint-requests', rangeParams(range, tz), status],
    queryFn: ({ signal }) => get<MintRequestsPage>('wallet-mint-requests', { ...rangeParams(range, tz), status: status || undefined, limit: 20 }, signal),
    staleTime: 15_000,
    ...common,
  })

export const useTwoFactorOverview = () =>
  useQuery({
    queryKey: ['wallet', 'two-factor-overview'],
    queryFn: ({ signal }) => get<TwoFactorOverview>('two-factor-overview', {}, signal),
    staleTime: 20_000,
    ...common,
  })

export const useTwoFactorAttempts = (range: RangeState, tz: string, outcome: string) =>
  useInfiniteQuery({
    queryKey: ['wallet', 'two-factor-attempts', rangeParams(range, tz), outcome],
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam, signal }) =>
      get<TwoFactorAttemptsPage>('two-factor-attempts', { ...rangeParams(range, tz), outcome: outcome || undefined, limit: 15, cursor: pageParam }, signal),
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    staleTime: 15_000,
    ...common,
  })

export const useOutboxIntegrity = () =>
  useQuery({
    queryKey: ['wallet', 'integrity', 'outbox'],
    queryFn: ({ signal }) => get<OutboxIntegrity>('integrity/outbox', {}, signal),
    staleTime: 10_000,
    refetchInterval: 20_000,
    ...common,
  })

export const useOrphanIntegrity = (days: number) =>
  useQuery({
    queryKey: ['wallet', 'integrity', 'orphans', days],
    queryFn: ({ signal }) => get<OrphanIntegrity>('integrity/orphans', { days }, signal),
    staleTime: 60_000,
    ...common,
  })

export const useNegativeIntegrity = (days: number) =>
  useQuery({
    queryKey: ['wallet', 'integrity', 'negative', days],
    queryFn: ({ signal }) => get<NegativeIntegrity>('integrity/negative-balance', { days }, signal),
    staleTime: 60_000,
    ...common,
  })

export const useStuckEscrow = (minDays: number) =>
  useQuery({
    queryKey: ['wallet', 'integrity', 'stuck-escrow', minDays],
    queryFn: ({ signal }) => get<StuckEscrowIntegrity>('integrity/stuck-escrow', { minDays }, signal),
    staleTime: 60_000,
    ...common,
  })

/** `email` must already be valid (the form checks); a lookup is only made when one is given. */
export const useUserLookup = (email: string) =>
  useInfiniteQuery({
    queryKey: ['wallet', 'user-lookup', email],
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam, signal }) => get<UserLookup>('wallet-user-lookup', { email, limit: 25, cursor: pageParam }, signal),
    getNextPageParam: (last) => last.entries?.nextCursor ?? undefined,
    enabled: email.length > 0,
    staleTime: 10_000,
    ...common,
  })

/**
 * Download the statement as a CSV with the SAME filters as on screen. The server streams the file, enforces its own row
 * cap, rate limit and audit, and neutralises spreadsheet formulas; this just saves it. A refusal (too many rows, rate
 * limited) arrives as a JSON error inside a blob, so it is read back to show the real reason.
 */
export async function downloadStatementCsv(filters: EntryFilters, tz: string): Promise<{ filename: string }> {
  try {
    const res = await axios.get<Blob>(`${API}/api/analytics/wallet-export`, {
      params: entryParams(filters, tz),
      withCredentials: true,
      responseType: 'blob',
    })
    const filename = filenameFromDisposition(res.headers['content-disposition'])
    saveAs(res.data, filename)
    return { filename }
  } catch (err: any) {
    // With responseType 'blob' an error body is a Blob too; turn it back into the JSON the server sent.
    const blob = err?.response?.data
    if (blob instanceof Blob) {
      try {
        err.response.data = JSON.parse(await blob.text())
      } catch {
        /* leave as is */
      }
    }
    throw err
  }
}
