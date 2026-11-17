'use client'

import React, { useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'
import { Loader2, PlusCircle } from 'lucide-react'
import { Input } from '../ui/input'
import { computeChargeWithCommission, grossToNet, type PhaseDraft } from '@/lib/utils/bountyPhaseAmounts'

// The server refuses anything smaller (commission rounding dominates) — mirrored here so the button says why.
const MIN_TOPUP = 100

export interface TopUpResult {
  phaseNumber: number
  added: number
  charged: number
  commission: number
  milestoneAmount: number
  totalReward: number
  alreadyApplied?: boolean
}

// The edit form sits under an inherited white-space:nowrap, so without this reset every sentence here rendered as one endless
// line and stretched the whole form wider than the screen. Both properties inherit, so setting them on the root covers every
// descendant; `anywhere` (unlike break-word) also counts toward the minimum width, so a long line can't widen the column.
const WRAP_ANYWHERE: React.CSSProperties = {
  overflowWrap: 'anywhere',
  wordBreak: 'break-word',
  whiteSpace: 'normal',
}

const newRequestId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`

/**
 * Adds joules to a milestone that is ALREADY funded — the case a plain price edit can't handle, because a funded
 * milestone's amount is frozen. The creator types the total they want to spend (commission included); the extra goes
 * straight into that milestone's escrow and is charged now. Nothing here is a price edit: it has its own endpoint.
 */
export default function MilestoneTopUp({
  bountyId,
  phases,
  withdrawableBalance,
  onFunded,
}: {
  bountyId: string
  phases: PhaseDraft[]
  withdrawableBalance: number
  onFunded: (r: TopUpResult) => void
}) {
  const funded = useMemo(
    () => phases.map((p, i) => ({ p, i })).filter(({ p }) => p?.status === 'escrowed'),
    [phases],
  )
  const [open, setOpen] = useState(false)
  const [phaseIdx, setPhaseIdx] = useState<number | null>(null)
  const [amount, setAmount] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  // One id per attempt: a double click or a retry after a dropped response is recognised by the server and charged once.
  const requestIdRef = useRef(newRequestId())

  if (funded.length === 0) return null

  const target = funded.find(({ i }) => i === phaseIdx) ?? funded[0]
  const gross = Math.round(Number(amount) || 0)
  const net = grossToNet(gross)
  const { commission, total } = computeChargeWithCommission(net)
  const current = Number(target.p.amount) || 0
  const short = Math.max(0, total - withdrawableBalance)
  const tooSmall = gross > 0 && gross < MIN_TOPUP
  const canSubmit = gross >= MIN_TOPUP && net > 0 && short === 0 && !busy

  const submit = async () => {
    setBusy(true)
    setError('')
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties/top-up-milestone/${bountyId}`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: gross, phaseNumber: target.i + 1, requestId: requestIdRef.current }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data?.success) {
        setError(data?.message || 'Could not add funds. Please try again.')
        return
      }
      toast.success(data.message || 'Funds added to the milestone.')
      requestIdRef.current = newRequestId()
      setAmount('')
      setOpen(false)
      onFunded(data as TopUpResult)
    } catch {
      setError('Could not reach the server. Nothing was charged — please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div
      className="w-full min-w-0 max-w-full rounded-xl border border-border bg-muted/20 p-3 sm:p-4 flex flex-col gap-3 overflow-hidden"
      style={WRAP_ANYWHERE}
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full min-w-0 items-start gap-2 text-left text-sm font-semibold text-foreground"
        aria-expanded={open}
      >
        <PlusCircle className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
        <span className="min-w-0 flex-1">Add funds to a funded milestone</span>
      </button>
      <p className="min-w-0 max-w-full text-xs leading-relaxed text-muted-foreground">
        A funded milestone&apos;s amount is fixed, so the price above can&apos;t change it. To pay more for work that is already
        underway, add joules here — they go straight into that milestone&apos;s escrow and are charged now.
      </p>

      {open && (
        <div className="flex min-w-0 max-w-full flex-col gap-3">
          {funded.length > 1 && (
            <label className="flex min-w-0 max-w-full flex-col gap-1 text-xs font-medium text-foreground">
              Milestone
              <select
                value={target.i}
                onChange={(e) => setPhaseIdx(Number(e.target.value))}
                className="h-10 w-full min-w-0 max-w-full rounded-md border border-border bg-background px-3 text-sm"
              >
                {funded.map(({ p, i }) => (
                  <option key={i} value={i}>
                    Milestone {i + 1} — {(Number(p.amount) || 0).toLocaleString()} Joules
                  </option>
                ))}
              </select>
            </label>
          )}

          <label className="flex min-w-0 max-w-full flex-col gap-1 text-xs font-medium text-foreground">
            Amount to add (Joules, commission included)
            <Input
              name="topUpAmount"
              type="number"
              min={MIN_TOPUP}
              autoComplete="off"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder={`e.g. 1000 (minimum ${MIN_TOPUP})`}
              className="h-10 w-full min-w-0 bg-background border-border"
            />
          </label>

          {gross > 0 && (
            <div className="min-w-0 max-w-full rounded-lg bg-background/60 border border-border p-3 text-xs leading-relaxed text-muted-foreground flex flex-col gap-1" data-testid="topup-breakdown">
              <span>
                Added to Milestone {target.i + 1}: <strong className="text-foreground">{net.toLocaleString()} Joules</strong> (now{' '}
                <strong className="text-foreground">{(current + net).toLocaleString()}</strong>)
              </span>
              <span>Platform commission (15%): {commission.toLocaleString()} Joules</span>
              <span>
                Charged now: <strong className="text-foreground">{total.toLocaleString()} Joules</strong> · your balance:{' '}
                {Math.floor(withdrawableBalance).toLocaleString()}
              </span>
            </div>
          )}

          {tooSmall && <p className="min-w-0 max-w-full text-xs text-destructive">The minimum is {MIN_TOPUP.toLocaleString()} Joules.</p>}
          {short > 0 && gross >= MIN_TOPUP && (
            <p className="min-w-0 max-w-full text-xs text-destructive">
              You&apos;re short by {Math.ceil(short).toLocaleString()} Joules — top up your balance first. Discounted joules can&apos;t fund a bounty.
            </p>
          )}
          {error && <p className="min-w-0 max-w-full text-xs text-destructive" role="alert">{error}</p>}

          <div className="flex min-w-0 justify-end">
            <button
              type="button"
              onClick={submit}
              disabled={!canSubmit}
              className="min-h-9 w-full sm:w-auto px-4 py-2 rounded-lg text-sm font-semibold bg-primary text-primary-foreground disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5"
            >
              {busy && <Loader2 className="w-4 h-4 animate-spin" />}
              {busy ? 'Adding…' : total > 0 ? `Add ${total.toLocaleString()} Joules` : 'Add funds'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
