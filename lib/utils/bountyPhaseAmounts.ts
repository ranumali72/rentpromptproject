// Must stay in sync with payload-backend/src/utilities/bountyPhases.ts — mirrored here
// so the form and the publish modal can show the milestone split without a round-trip.
// The server always revalidates these; nothing client-side is trusted.

// Must stay in sync with payload-backend/src/utilities/bountyCommission.ts. The creator's
// own "total bounty amount" input is GROSS; the platform carves 15% off the top, and only
// the remaining 85% (NET) is ever split into milestones, shown on the bounty, or paid to an
// applicant. The gross figure itself is never stored or displayed again after conversion.
export const BOUNTY_COMMISSION_RATE = 0.15
const NET_FRACTION = 1 - BOUNTY_COMMISSION_RATE // 0.85

/** Creator's raw "total bounty amount" input -> the net amount actually split into
 * milestones and paid out. */
export function grossToNet(grossAmount: number) {
  const gross = Math.max(0, Number(grossAmount) || 0)
  return Math.round(gross * NET_FRACTION)
}

/** Inverse — reconstructs the creator-facing "total amount" figure from a stored net
 * amount, so the price input can show back something close to what they originally typed. */
export function netToGross(netAmount: number) {
  const net = Math.max(0, Math.round(Number(netAmount) || 0))
  if (net <= 0) return 0
  return Math.round(net / NET_FRACTION)
}

export function computeCommission(payableAmount: number) {
  const payable = Math.max(0, Math.round(Number(payableAmount) || 0))
  if (payable <= 0) return 0
  return netToGross(payable) - payable
}

/** What the creator will actually be charged for one milestone: the net amount the
 * applicant receives, plus the platform's commission on top. */
export function computeChargeWithCommission(payableAmount: number) {
  const payable = Math.max(0, Math.round(Number(payableAmount) || 0))
  const total = netToGross(payable)
  return { payable, commission: total - payable, total }
}

/** Custom sizing needs >=2 phases — a single phase IS the whole reward, nothing to split. */
export const MIN_PHASES_FOR_CUSTOM_AMOUNTS = 2
// General floor/ceiling for 3+ phases. At exactly 2, two milestones capped at 40% each
// could never sum to 100%, so that count uses its own tighter band instead.
export const PHASE_MIN_SHARE = 0.1
export const PHASE_MAX_SHARE = 0.4
// A 2-phase split has only one degree of freedom: milestone 1's share fixes milestone 2's
// at (100% - share), so the floor and ceiling must be complementary. 30/70 is the most
// lopsided split intended to be allowed here, so 30% is the floor and 70% the ceiling.
export const PHASE_MIN_SHARE_TWO_PHASE = 0.3
export const PHASE_MAX_SHARE_TWO_PHASE = 0.7

export function minShareForCount(count: number) {
  return count === 2 ? PHASE_MIN_SHARE_TWO_PHASE : PHASE_MIN_SHARE
}

export function maxShareForCount(count: number) {
  return count === 2 ? PHASE_MAX_SHARE_TWO_PHASE : PHASE_MAX_SHARE
}

export function computePhaseCount(totalPrice: number) {
  const total = Math.max(0, Math.round(totalPrice || 0))
  if (total > 150_000) return 5
  if (total > 80_000) return 4
  if (total > 40_000) return 3
  if (total > 15_000) return 2
  return 1
}

export function computePhaseAmounts(totalPrice: number) {
  const total = Math.max(0, Math.round(totalPrice || 0))
  const count = computePhaseCount(total)
  if (count === 1) return [total]
  const base = Math.floor(total / count)
  const amounts = new Array(count).fill(base)
  amounts[count - 1] = total - base * (count - 1)
  return amounts
}

export function supportsCustomPhaseAmounts(count: number) {
  return count >= MIN_PHASES_FOR_CUSTOM_AMOUNTS
}

export type PhaseDraft = {
  description: string
  dueDate: string
  revisionLimit: number
  amount: number
  status?: string
}

// Payload's date field rejects/mishandles an empty string — sending '' for every untouched
// phase on every autosave tick was silently failing the draft save. Omit it instead of
// sending it blank, and clamp revisionLimit defensively before it ever leaves the client.
// Shared by the manual form and the AI bot flow so both submit paths persist milestone
// data the same way.
export function sanitizePhasesForSubmit(phases: PhaseDraft[]) {
  return phases.map((p) => ({
    description: p.description || '',
    revisionLimit: Math.min(3, Math.max(1, Number(p.revisionLimit) || 3)),
    amount: Math.max(0, Math.round(Number(p.amount) || 0)),
    ...(p.dueDate ? { dueDate: p.dueDate } : {}),
  }))
}

/** Inclusive per-milestone bounds, or null when this bounty can't be customised.
 * Pass `phaseCount` for a bounty that already has a plan — its milestone count froze at
 * approval, so a later price raise can leave it with fewer milestones than its price tier
 * implies, and a tier-derived band would be one it can never satisfy. */
export function phaseAmountBounds(
  totalPrice: number,
  phaseCount?: number,
): { min: number; max: number } | null {
  const total = Math.max(0, Math.round(totalPrice || 0))
  const count = phaseCount ?? computePhaseCount(total)
  if (!supportsCustomPhaseAmounts(count)) return null
  return {
    min: Math.ceil(total * minShareForCount(count)),
    max: Math.floor(total * maxShareForCount(count)),
  }
}

/** Highest total this bounty's reward can be raised to, or null when unbounded.
 * Mirrors maxRaisableTotal() on the server — see that file for the derivation. */
export function maxRaisableTotal(
  phases: { amount?: number | null; status?: string | null }[],
): number | null {
  if (!Array.isArray(phases) || phases.length === 0) return null
  if (!supportsCustomPhaseAmounts(phases.length)) return null
  const maxShare = maxShareForCount(phases.length)

  const pendingAmounts = phases
    .filter((p) => p?.status === 'pending')
    .map((p) => Number(p?.amount) || 0)
  if (pendingAmounts.length === 0) return null

  const pendingTotal = pendingAmounts.reduce((t, a) => t + a, 0)
  const frozenTotal = phases.reduce(
    (sum, p) => (p?.status === 'pending' ? sum : sum + (Number(p?.amount) || 0)),
    0,
  )
  // Binding constraint is the heaviest pending phase — redistribution keeps proportions.
  const wMax =
    pendingTotal > 0 ? Math.max(...pendingAmounts) / pendingTotal : 1 / pendingAmounts.length
  if (wMax <= maxShare) return null

  const raw = (wMax * frozenTotal) / (wMax - maxShare)
  return Math.max(0, Math.floor(raw) - pendingAmounts.length)
}

/** Mirrors the server's rules so the creator sees the problem before submitting. Returns
 * null when the split is fine. `phaseCount` defaults to the array's own length so a live
 * bounty is judged on the plan it has, not the plan its price implies. */
export function validatePhaseAmounts(
  totalPrice: number,
  amounts: number[],
  phaseCount?: number,
): string | null {
  const total = Math.max(0, Math.round(totalPrice || 0))
  const count = phaseCount ?? computePhaseCount(total)
  if (amounts.length !== count) return `This reward is paid in ${count} milestones.`

  const bounds = phaseAmountBounds(total, count)
  if (!bounds) {
    const sum = amounts.reduce((t, a) => t + (Number(a) || 0), 0)
    if (sum !== total) {
      const diff = total - sum
      return diff > 0
        ? `${diff.toLocaleString()} Joules still to allocate.`
        : `${Math.abs(diff).toLocaleString()} Joules over the total reward.`
    }
    return null
  }

  const sum = amounts.reduce((t, a) => t + (Number(a) || 0), 0)
  if (sum !== total) {
    const diff = total - sum
    return diff > 0
      ? `${diff.toLocaleString()} Joules still to allocate.`
      : `${Math.abs(diff).toLocaleString()} Joules over the total reward.`
  }

  const offender = amounts.findIndex((a) => a < bounds.min || a > bounds.max)
  if (offender !== -1) {
    return `Milestone ${offender + 1} must be between ${bounds.min.toLocaleString()} and ${bounds.max.toLocaleString()} Joules.`
  }
  return null
}

/** Re-splits after a price change, keeping milestones that already hold joules at their
 * exact amounts and sharing the rest out in proportion to what the pending ones held.
 * Mirrors redistributePendingAmounts() on the server. */
export function redistributePendingAmounts(
  phases: { amount?: number | null; status?: string | null }[],
  newTotal: number,
): number[] {
  const total = Math.max(0, Math.round(newTotal || 0))
  const pendingIdx = phases.map((p, i) => (p?.status === 'pending' ? i : -1)).filter((i) => i !== -1)
  const next = phases.map((p) => Math.round(Number(p?.amount) || 0))
  if (pendingIdx.length === 0) return next

  const frozenTotal = phases.reduce(
    (sum, p) => (p?.status === 'pending' ? sum : sum + (Number(p?.amount) || 0)),
    0,
  )
  const pot = Math.max(0, total - frozenTotal)
  const currentPendingTotal = pendingIdx.reduce((sum, i) => sum + (Number(phases[i]?.amount) || 0), 0)

  let running = 0
  pendingIdx.forEach((phaseIndex, k) => {
    if (k === pendingIdx.length - 1) {
      next[phaseIndex] = pot - running
      return
    }
    const weight = currentPendingTotal > 0
      ? (Number(phases[phaseIndex]?.amount) || 0) / currentPendingTotal
      : 1 / pendingIdx.length
    const share = Math.floor(pot * weight)
    next[phaseIndex] = share
    running += share
  })
  return next
}
