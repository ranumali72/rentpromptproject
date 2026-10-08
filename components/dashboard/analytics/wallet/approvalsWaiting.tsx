'use client'

import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { ArrowRight, BellRing, Hourglass } from 'lucide-react'
import { fmtJoules } from '@/lib/wallet/format'
import { useMe } from './governanceActions'
import type { MintRequest, MintRequestsPage } from './types'

const API = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL

export interface ApprovalsWaiting {
  /** Every open request (waiting for the requester's e-mail code or for approval), whatever the date range of the screen. */
  open: MintRequest[]
  /** Confirmed by someone else: this admin can approve (or reject) them. */
  forMe: { id: string; amount: number }[]
  /** This admin's own requests that still need their e-mail code. */
  mineToConfirm: { id: string; amount: number }[]
  /** This admin's own requests waiting for a different admin. */
  mineWaiting: { id: string; amount: number }[]
  /** Requests by others still waiting for their requester to confirm. */
  othersToConfirm: { id: string; amount: number }[]
  /** Requests that need an action from THIS admin right now. */
  attention: number
  /** Everything open, whoever it is waiting on. */
  total: number
  ready: boolean
}

const EMPTY: ApprovalsWaiting = { open: [], forMe: [], mineToConfirm: [], mineWaiting: [], othersToConfirm: [], attention: 0, total: 0, ready: false }

/**
 * Open mint requests, from the viewer's point of view. Polled once a minute (and on tab focus) so a request another admin
 * raises shows up here without a reload. Lives under the 'wallet' query key so every wallet refresh and every
 * confirm/approve/reject refreshes it too.
 */
export function useApprovalsWaiting(): ApprovalsWaiting {
  const me = useMe()
  const q = useQuery({
    queryKey: ['wallet', 'approvals', 'open'],
    queryFn: async ({ signal }) =>
      (await axios.get<MintRequestsPage>(`${API}/api/analytics/wallet-mint-requests`, { params: { range: 'all', limit: 50 }, withCredentials: true, signal })).data,
    staleTime: 15_000,
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
    retry: false,
  })

  if (!q.data || !me.data) return EMPTY
  const mine = (r: { requestedBy: { id: string } | null }) => r.requestedBy?.id === me.data!.id
  const slim = (r: { id: string; amount: number }) => ({ id: r.id, amount: r.amount })
  const open = q.data.docs.filter((r) => (r.status === 'confirmed' || r.status === 'pending') && !r.isExpired)
  const forMe = open.filter((r) => r.status === 'confirmed' && !mine(r)).map(slim)
  const mineToConfirm = open.filter((r) => r.status === 'pending' && mine(r)).map(slim)
  const mineWaiting = open.filter((r) => r.status === 'confirmed' && mine(r)).map(slim)
  const othersToConfirm = open.filter((r) => r.status === 'pending' && !mine(r)).map(slim)
  return { open, forMe, mineToConfirm, mineWaiting, othersToConfirm, attention: forMe.length + mineToConfirm.length, total: open.length, ready: true }
}

const sum = (xs: { amount: number }[]) => xs.reduce((s, x) => s + x.amount, 0)
const plural = (n: number, one: string, many: string) => (n === 1 ? one : many)

/** A strip shown on the other wallet screens when a request to create new Joules is waiting, so nobody has to open the tab to find out. */
export function ApprovalsNotice({ onOpen }: { onOpen: () => void }) {
  const w = useApprovalsWaiting()
  if (!w.ready || w.total === 0) return null

  let tone: 'warn' | 'info'
  let title: string
  let body: string
  let action: string
  if (w.forMe.length > 0) {
    tone = 'warn'
    title = `${w.forMe.length} ${plural(w.forMe.length, 'request to create new Joules needs', 'requests to create new Joules need')} your approval`
    body = `${fmtJoules(sum(w.forMe), 2)} Joules in total. Another admin asked for them and confirmed; a different admin (you) has to approve or reject.`
    action = 'Review and approve'
  } else if (w.mineToConfirm.length > 0) {
    tone = 'warn'
    title = `Your request for ${fmtJoules(sum(w.mineToConfirm), 2)} Joules needs your e-mail code`
    body = 'Open the e-mail we sent and paste its code to confirm. Without it nobody can approve the request.'
    action = 'Confirm now'
  } else if (w.mineWaiting.length > 0) {
    tone = 'info'
    title = `Your request for ${fmtJoules(sum(w.mineWaiting), 2)} Joules is waiting for another admin`
    body = 'A different admin has to approve it. You cannot approve your own request.'
    action = 'View request'
  } else {
    tone = 'info'
    title = `${w.othersToConfirm.length} ${plural(w.othersToConfirm.length, 'request is', 'requests are')} waiting for ${plural(w.othersToConfirm.length, 'its requester', 'their requesters')} to confirm`
    body = 'Nothing for you to do yet. It will need your approval once the requester has confirmed.'
    action = 'View'
  }

  const Icon = tone === 'warn' ? BellRing : Hourglass
  const cls = tone === 'warn' ? 'border-amber-500/40 bg-amber-500/10' : 'border-sky-500/30 bg-sky-500/10'
  const ic = tone === 'warn' ? 'text-amber-400' : 'text-sky-400'
  return (
    <div role={tone === 'warn' ? 'alert' : 'status'} className={`flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border p-3 sm:p-4 ${cls}`}>
      <Icon className={`h-5 w-5 shrink-0 ${ic}`} aria-hidden />
      <div className="min-w-0 flex-1 basis-56">
        <p className="text-sm font-semibold">{title}</p>
        <p className="text-xs text-muted-foreground">{body}</p>
      </div>
      <button
        type="button"
        onClick={onOpen}
        className="inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        {action} <ArrowRight className="h-4 w-4" aria-hidden />
      </button>
    </div>
  )
}

/** The little count on a tab: amber when this admin has something to do, grey when it is only waiting on others. */
export function ApprovalsBadge() {
  const w = useApprovalsWaiting()
  if (!w.ready || w.total === 0) return null
  const urgent = w.attention > 0
  const n = urgent ? w.attention : w.total
  return (
    <span
      className={`ml-1.5 inline-flex min-w-[1.25rem] items-center justify-center rounded-full px-1.5 text-xs font-semibold leading-5 ${urgent ? 'bg-amber-500 text-black' : 'bg-muted text-muted-foreground'}`}
      aria-label={urgent ? `${n} mint ${plural(n, 'request needs', 'requests need')} your action` : `${n} open mint ${plural(n, 'request', 'requests')}`}
      title={urgent ? `${n} ${plural(n, 'request needs', 'requests need')} your action` : `${n} open ${plural(n, 'request', 'requests')}`}
    >
      {n}
    </span>
  )
}
