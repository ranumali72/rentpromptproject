'use client'

import { Coin } from '../admin/ui'
import { useState } from 'react'
import { Loader2, Plus } from 'lucide-react'
import { fmtJoules } from '@/lib/wallet/format'
import { actionError, useChangeMint, useCreateMint, useMe, useMyTwoFactor } from './governanceActions'
import type { MintRequest } from './types'
import { InfoSteps, InfoTip } from './ui'

const inputCls = 'h-9 w-full rounded-md border bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary'
const btnCls = 'inline-flex h-11 sm:h-9 items-center justify-center gap-2 rounded-md px-3 sm:px-4 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-60'
const primary = `${btnCls} bg-primary text-primary-foreground hover:bg-primary/90`
const outline = `${btnCls} border bg-[hsl(var(--card))] hover:bg-muted`

/** The form that opens a mint request. Nothing is created in the ledger by this; it only starts the confirm-then-approve process. */
export function RequestMintForm() {
  const create = useCreateMint()
  const [open, setOpen] = useState(false)
  const [amount, setAmount] = useState('')
  const [reason, setReason] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState<string | null>(null)
  const n = Number(amount)
  const valid = Number.isFinite(n) && n > 0 && reason.trim().length >= 5

  const submit = async () => {
    setError(null)
    try {
      await create.mutateAsync({ amount: n, reason: reason.trim() })
      setSent(`Request for ${fmtJoules(n, 2)} Joules created. We emailed you a one-time code (valid 30 minutes): paste it on the request below to confirm it.`)
      setAmount('')
      setReason('')
      setOpen(false)
    } catch (e) {
      setError(actionError(e, 'Could not create the request.'))
    }
  }

  return (
    <div className="!space-y-3 border-b px-3 sm:px-4 py-3">
      {sent && !open && <p role="status" className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-300">{sent}</p>}
      {!open ? (
        <button type="button" className={primary} onClick={() => { setSent(null); setOpen(true) }}>
          <Plus className="h-4 w-4" aria-hidden /> Request new Joules
        </button>
      ) : (
        <form
          className="!space-y-3"
          onSubmit={(e) => {
            e.preventDefault()
            if (valid && !create.isPending) submit()
          }}
        >
          <p className="text-xs text-muted-foreground">
            This only asks for new Joules. Nothing is created until you confirm with the e-mail code and a different admin approves.
          </p>
          <div className="grid [&.grid]:!grid-cols-[minmax(0,1fr)] [&.grid]:!gap-3 sm:[&.grid]:!grid-cols-[10rem_minmax(0,1fr)]">
            <label className="text-xs font-medium text-muted-foreground">
              Amount (Joules)
              <input className={`${inputCls} mt-1`} inputMode="decimal" placeholder="e.g. 5000" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ''))} />
            </label>
            <label className="text-xs font-medium text-muted-foreground">
              Reason (the approver will see this)
              <input className={`${inputCls} mt-1`} maxLength={300} placeholder="e.g. wallet ran low after the Q3 referral campaign" value={reason} onChange={(e) => setReason(e.target.value)} />
            </label>
          </div>
          {error && <p role="alert" className="rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>}
          <div className="flex gap-2">
            <button type="submit" className={primary} disabled={!valid || create.isPending}>
              {create.isPending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />} Send request
            </button>
            <button type="button" className={outline} disabled={create.isPending} onClick={() => { setOpen(false); setError(null) }}>Cancel</button>
          </div>
        </form>
      )}
    </div>
  )
}

type Mode = 'confirm' | 'approve' | 'reject' | null

/** What the signed-in admin can do with one request, as plain buttons. The server re-checks every rule. */
export function MintRowActions({ r }: { r: MintRequest }) {
  const me = useMe()
  const mine = useMyTwoFactor()
  const change = useChangeMint()
  const [mode, setMode] = useState<Mode>(null)
  const [value, setValue] = useState('')
  const [error, setError] = useState<string | null>(null)

  if (r.status === 'approved' || r.status === 'rejected') return null
  if (!me.data) return null

  const isRequester = r.requestedBy?.id === me.data.id

  const open = (m: Mode) => { setMode(m); setValue(''); setError(null) }
  const close = () => { setMode(null); setValue(''); setError(null) }

  const submit = async () => {
    setError(null)
    try {
      if (mode === 'confirm') await change.mutateAsync({ id: r.id, status: 'confirmed', confirmationToken: value.trim() })
      else if (mode === 'approve') await change.mutateAsync({ id: r.id, status: 'approved', totpCode: value.trim() })
      else if (mode === 'reject') await change.mutateAsync({ id: r.id, status: 'rejected', rejectionReason: value.trim() })
      close()
    } catch (e) {
      // A code is single-use whatever the outcome, so never leave a spent one in the field.
      if (mode !== 'reject') setValue('')
      setError(actionError(e))
    }
  }

  const valid = mode === 'approve' ? /^\d{6}$/.test(value.trim()) : mode === 'confirm' ? value.trim().length >= 10 : value.trim().length >= 3

  // Which next step belongs to whom, stated in words.
  let hint: string
  if (r.status === 'pending') {
    hint = r.isExpired
      ? 'The confirmation code has expired. Reject this request and create a new one.'
      : isRequester
        ? 'Waiting for you: paste the code from the confirmation e-mail.'
        : `Waiting for ${r.requestedBy?.name || r.requestedBy?.email || 'the requester'} to confirm by e-mail code.`
  } else {
    hint = isRequester
      ? 'Waiting for a different admin to approve. You cannot approve your own request.'
      : mine.data?.enabled === false
        ? 'Ready for approval, but you must turn on your two-step code (panel below) first.'
        : 'Ready for your approval. Check the amount and reason, then press Approve and enter your authenticator code.'
  }

  const canConfirm = r.status === 'pending' && isRequester && !r.isExpired
  const twoFactorKnownOff = mine.data?.enabled === false
  // Only hide the button when we KNOW the code is off; if the status could not be read, let the server decide.
  const canApprove = r.status === 'confirmed' && !isRequester && !twoFactorKnownOff

  return (
    <div className="!space-y-2 rounded-lg border bg-muted/30 p-3 text-sm">
      <div className="flex items-start gap-1.5">
        <p className="min-w-0 flex-1 pt-1 text-xs text-muted-foreground">{hint}</p>
        <InfoTip label="this step" title={r.status === 'pending' ? 'Confirming with the e-mail code' : 'Approving this request'}>
          {r.status === 'pending' ? (
            <>
              <p>The person who asked must prove it was really them. We e-mailed them a one-time code (valid 30 minutes, works once).</p>
              <InfoSteps items={[<>Open the e-mail and copy the code.</>, <>Press <b>Confirm with e-mail code</b> on this request.</>, <>Paste the code and press <b>Confirm</b>.</>]} />
              <p>After that, a different admin has to approve it.</p>
            </>
          ) : (
            <>
              <p>Approving creates <b className="text-foreground">{fmtJoules(r.amount, 2)} new Joules</b> straight away. It cannot be undone.</p>
              <InfoSteps
                items={[
                  <>Check the amount and the reason above. If anything looks wrong, press <b>Reject</b> instead.</>,
                  <>Press <b>Approve and create…</b>.</>,
                  <>Type the 6-digit code from <b>your own</b> authenticator app and press <b>Approve</b>.</>,
                ]}
              />
              <p>Not set up yet? Turn on your two-step code in the “Your two-step code” box first. The person who asked cannot approve their own request.</p>
            </>
          )}
        </InfoTip>
      </div>
      {mode === null ? (
        <div className="flex flex-wrap gap-2">
          {canConfirm && <button type="button" className={primary} onClick={() => open('confirm')}>Confirm with e-mail code</button>}
          {canApprove && <button type="button" className={primary} onClick={() => open('approve')}>Approve and create {fmtJoules(r.amount, 2)} <Coin className="h-4 w-4" /></button>}
          <button type="button" className={outline} onClick={() => open('reject')}>Reject</button>
        </div>
      ) : (
        <form
          className="!space-y-2"
          onSubmit={(e) => {
            e.preventDefault()
            if (valid && !change.isPending) submit()
          }}
        >
          <label className="block text-xs font-medium text-muted-foreground">
            {mode === 'confirm' ? 'Code from the e-mail' : mode === 'approve' ? `6-digit code from your authenticator app. Approving creates ${fmtJoules(r.amount, 2)} Joules` : 'Reason for rejecting'}
            <input
              className={`${inputCls} mt-1 ${mode === 'reject' ? '' : 'font-mono'}`}
              autoComplete="off"
              inputMode={mode === 'approve' ? 'numeric' : undefined}
              maxLength={mode === 'approve' ? 6 : 300}
              value={value}
              onChange={(e) => setValue(mode === 'approve' ? e.target.value.replace(/\D/g, '').slice(0, 6) : e.target.value)}
            />
          </label>
          {error && <p role="alert" className="rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-red-300">{error}</p>}
          <div className="flex gap-2">
            <button type="submit" className={primary} disabled={!valid || change.isPending}>
              {change.isPending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
              {mode === 'confirm' ? 'Confirm' : mode === 'approve' ? 'Approve' : 'Reject request'}
            </button>
            <button type="button" className={outline} disabled={change.isPending} onClick={close}>Cancel</button>
          </div>
        </form>
      )}
    </div>
  )
}
