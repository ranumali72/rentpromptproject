// Turns one ledger entry into a plain sentence an admin can read without knowing which way "credit" and "debit" point.
// Pure; no framework imports. The ledger records the PLATFORM WALLET's side: a wallet "debit" means Joules went out of the wallet,
// which for a user counterparty means the USER GAINED them. Pure (no imports) so node's test runner can load it; the one number
// formatter it needs mirrors fmtJoules in lib/wallet/format.ts.

const fmtJoules = (n: number, digits = 2): string => {
  if (!Number.isFinite(Number(n))) return '0'
  const v = Number(Number(n).toFixed(digits))
  return (v === 0 ? 0 : v).toLocaleString('en-IN', { maximumFractionDigits: digits })
}

interface PersonLike {
  email: string | null
  name: string | null
}

export interface EntryLike {
  category: string
  categoryLabel: string
  direction: 'credit' | 'debit'
  flow: string
  amount: number
  counterpartyType: string
  counterpartyUser: PersonLike | null
  actorType: string
  actorUser: PersonLike | null
  reason: string | null
}

export interface EntryStory {
  /** One sentence: who did what to whom, with the amount. */
  headline: string
  /** What happened to the user's balance (+ gained / − lost), or null when no user is involved. */
  userEffect: number | null
  /** What happened to the platform wallet (+ in / − out). */
  walletEffect: number
}

const name = (p: PersonLike | null | undefined): string | null => (p ? p.name || p.email || null : null)

/** Who is on the other side of the movement, in words. */
export function otherSide(e: Pick<EntryLike, 'counterpartyType' | 'counterpartyUser'>): string {
  const n = name(e.counterpartyUser)
  if (n) return n
  if (e.counterpartyType === 'escrow') return 'a bounty'
  if (e.counterpartyType === 'guest') return 'a guest'
  if (e.counterpartyType === 'system') return 'the platform'
  return 'a user'
}

export function describeEntry(e: EntryLike): EntryStory {
  const walletEffect = e.direction === 'credit' ? e.amount : -e.amount
  const hasUser = e.counterpartyType === 'user' && !!e.counterpartyUser
  const userEffect = hasUser ? -walletEffect : null
  const amt = `${fmtJoules(e.amount, 2)} Joules`
  const other = otherSide(e)
  const admin = e.actorType === 'admin' ? name(e.actorUser) || 'An admin' : null

  let headline: string
  if (e.category === 'correction' || e.category === 'correction_debit') {
    // A manual change: say who did it. With no user on the other side it is a fix to the platform wallet itself.
    const by = admin ?? 'An admin'
    headline = hasUser
      ? e.category === 'correction' ? `${by} added ${amt} to ${other}` : `${by} removed ${amt} from ${other}`
      : e.direction === 'credit' ? `${by} put ${amt} into the platform wallet` : `${by} took ${amt} out of the platform wallet`
  } else if (e.flow === 'mint') {
    headline = e.direction === 'credit' ? `${amt} were created as new supply` : `${amt} were removed from the supply`
  } else if (e.category === 'admin_grant' && admin) {
    headline = hasUser ? `${admin} gave ${amt} to ${other}` : `${admin} granted ${amt}`
  } else if (e.flow === 'redemption' && hasUser) {
    // A cash-out is the user withdrawing real money, not paying the platform.
    headline = userEffect! < 0 ? `${other} cashed out ${amt} · ${e.categoryLabel}` : `${other} got ${amt} back · ${e.categoryLabel}`
  } else if (hasUser) {
    headline = userEffect! > 0 ? `${other} received ${amt} · ${e.categoryLabel}` : `${other} paid ${amt} · ${e.categoryLabel}`
  } else {
    const side = e.counterpartyType === 'guest' ? 'A guest' : null
    headline =
      side && e.direction === 'credit'
        ? `${side} paid ${amt} · ${e.categoryLabel}`
        : e.direction === 'credit'
          ? `${amt} came into the platform wallet · ${e.categoryLabel}`
          : `${amt} went out of the platform wallet · ${e.categoryLabel}`
  }
  return { headline, userEffect, walletEffect }
}
