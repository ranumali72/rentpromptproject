import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'

const API = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL
const opts = { withCredentials: true } as const

/** The message the server gave for a refused action (2FA endpoints send `error`, Payload collections send `errors[0].message`). */
export function actionError(e: any, fallback = 'Something went wrong. Try again.'): string {
  const d = e?.response?.data
  if (e?.response?.status === 429 && !d?.error) return 'Too many attempts. Wait a moment and try again.'
  const msg = d?.error ?? d?.errors?.[0]?.message ?? d?.message
  if (typeof msg === 'string' && msg.trim() && msg.length < 300) return msg
  if (e?.code === 'ERR_NETWORK') return 'Cannot reach the server. Check your connection.'
  return fallback
}

/** Who is signed in. Used only to decide which button to show; the server enforces every rule again. */
export const useMe = () =>
  useQuery({
    queryKey: ['wallet', 'me'],
    queryFn: async ({ signal }) => (await axios.get<{ user: { id: string; email?: string } | null }>(`${API}/api/users/me`, { ...opts, signal })).data.user,
    staleTime: 5 * 60_000,
    retry: false,
    refetchOnWindowFocus: false,
  })

export interface MyTwoFactor {
  enabled: boolean
  /** false when the server can no longer read the saved secret (its encryption key changed). Absent on older servers. */
  readable?: boolean
  enrolledAt: string | null
  lastUsedAt: string | null
}

export const useMyTwoFactor = () =>
  useQuery({
    queryKey: ['wallet', 'my-two-factor'],
    queryFn: async ({ signal }) => (await axios.get<MyTwoFactor>(`${API}/api/admin/2fa/status`, { ...opts, signal })).data,
    staleTime: 10_000,
    retry: false,
    refetchOnWindowFocus: false,
  })

/** Every governance action changes what the readiness list, the request list and the supply show. */
function useRefreshWallet() {
  const qc = useQueryClient()
  return () => qc.invalidateQueries({ queryKey: ['wallet'] })
}

export const useStartEnrolment = () =>
  useMutation({
    // `code` is only needed to replace a device that is already enabled.
    mutationFn: async (code?: string) =>
      (await axios.post<{ qrCodeDataUri: string; otpAuthUri: string }>(`${API}/api/admin/2fa/enroll`, code ? { code } : {}, opts)).data,
  })

export const useConfirmEnrolment = () => {
  const refresh = useRefreshWallet()
  return useMutation({
    mutationFn: async (code: string) => (await axios.post(`${API}/api/admin/2fa/confirm`, { code }, opts)).data,
    onSuccess: refresh,
  })
}

/** The way out when the saved secret cannot be read any more: proves identity with the account password and clears the record. */
export const useResetUnreadableTwoFactor = () => {
  const refresh = useRefreshWallet()
  return useMutation({
    mutationFn: async (password: string) => (await axios.post(`${API}/api/admin/2fa/reset-unreadable`, { password }, opts)).data,
    onSuccess: refresh,
  })
}

export const useDisableTwoFactor = () => {
  const refresh = useRefreshWallet()
  return useMutation({
    mutationFn: async (code: string) => (await axios.post(`${API}/api/admin/2fa/disable`, { code }, opts)).data,
    onSuccess: refresh,
  })
}

export const useCreateMint = () => {
  const refresh = useRefreshWallet()
  return useMutation({
    mutationFn: async (v: { amount: number; reason: string }) => (await axios.post(`${API}/api/wallet-mint-requests`, v, opts)).data,
    onSuccess: refresh,
  })
}

type MintChange =
  | { id: string; status: 'confirmed'; confirmationToken: string }
  | { id: string; status: 'approved'; totpCode: string }
  | { id: string; status: 'rejected'; rejectionReason: string }

/** Confirm / approve / reject all are one PATCH; the server's hooks decide who may do which. */
export const useChangeMint = () => {
  const qc = useQueryClient()
  const refresh = useRefreshWallet()
  return useMutation({
    mutationFn: async ({ id, ...data }: MintChange) => (await axios.patch(`${API}/api/wallet-mint-requests/${id}`, data, opts)).data as { doc?: { id: string; status?: string } },
    onSuccess: (res, vars) => {
      // Show the new state at once; the refetch below then fills in everything the server computes (who, when, supply).
      const status = res?.doc?.status ?? vars.status
      const apply = (list: any) =>
        list?.docs
          ? { ...list, docs: list.docs.map((r: any) => (r.id === vars.id ? { ...r, status, isExpired: false } : r)) }
          : list
      qc.setQueriesData({ queryKey: ['wallet', 'mint-requests'] }, apply)
      qc.setQueriesData({ queryKey: ['wallet', 'approvals', 'open'] }, (list: any) =>
        list?.docs ? { ...list, docs: list.docs.map((r: any) => (r.id === vars.id ? { ...r, status, isExpired: false } : r)) } : list,
      )
      return refresh()
    },
  })
}

export interface WalletCheckResult {
  status: 'balanced' | 'drift' | 'error'
  gap: number
  pendingCount: number
  outboxStalled: boolean
  /** Users whose balance moved with no wallet entry behind it; only when there is a gap. */
  suspects: Array<{ userId: string; name: string | null; unexplained: number; matchesGap: boolean }>
  error: string | null
}

/** "Run check now": the same check as the scheduled one, no emails. Refreshes every wallet number when it finishes. */
export const useRunWalletCheck = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async () => (await axios.post<WalletCheckResult>(`${API}/api/analytics/wallet-run-check`, {}, opts)).data,
    // Only what a check changes: the headline overview, the check history and the outbox. Not every wallet query (that would re-run the heavy balance scans).
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['wallet', 'overview'] })
      qc.invalidateQueries({ queryKey: ['wallet', 'reconciliations'] })
      qc.invalidateQueries({ queryKey: ['wallet', 'integrity', 'outbox'] })
    },
  })
}
