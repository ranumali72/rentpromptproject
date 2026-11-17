// Response shapes of the wallet admin API (payload-backend /api/analytics/wallet-* and /integrity/*). Amounts are Joules.

import type { Bucket, SeriesGranularity } from '@/lib/wallet/format'

export interface RangeInfo {
  since: string | null
  until: string | null
  tz: string
  label: string
  preset?: string
}

export interface CategoryNet {
  category: string
  categoryLabel?: string
  net: number
  entries: number
}

export interface WalletOverview {
  opened: boolean
  message?: string
  asOf: string
  range: RangeInfo
  supply: {
    total: number
    wallet: number
    outstanding: number
    escrow: number
    accounted: number
    /** Gap after in-flight outbox movements (the health check's figure). */
    unaccounted: number
    /** Gap before in-flight movements are taken out. */
    rawGap?: number
    holders: number
    escrowedMilestones: number
    legacyEscrow: number
    legacyBounties: number
    promoLocked: number
  }
  issuanceCap: { enabled: boolean; cap: number; issuedToDate: number; utilizationPct: number | null }
  /** `email` is masked by the server (jo•••@gm•••.com); the raw address is only revealed from the user drawer. */
  topHolders: { id: string; email: string | null; name: string | null; balance: number }[]
  movement: {
    issued: number
    issuedCashFunded: number
    issuedFree: number
    consumed: number
    commission: number
    redeemed: number
    transferred: number
    adjustments: number
    minted: number
    entries: number
  }
  commissionByCategory: CategoryNet[]
  issuanceByCategory: CategoryNet[]
  consumptionByCategory: CategoryNet[]
  freeIssuance: { allTime: number; entries: number | null; fromCounter: boolean }
  mint: { allTime: number; entries: number; pendingConfirmation: number; awaitingApproval: number }
  reconciliation: {
    status: 'balanced' | 'drift' | 'error' | 'never_run'
    gap: number
    lastRunAt: string | null
    durationMs: number | null
    passes: number | null
    healthy: boolean
  }
  outbox: { count: number; net: number; oldestAt: string | null; oldestAgeSeconds: number | null; stalled: boolean }
  walletStatus: 'active' | 'frozen'
  openedAt: string | null
  categories: { id: string; label: string; flow: string; direction: 'credit' | 'debit'; fundedBy: string }[]
}

export interface WalletSeries {
  asOf: string
  granularity: SeriesGranularity
  tz: string
  range: { since: string | null; until: string | null; label: string }
  buckets: Bucket[]
  totals: Omit<Bucket, 'label'>
  unplottedEntries: number
}

export interface Person {
  id: string
  email: string | null
  name: string | null
}

export interface EntryDto {
  id: string
  seq: number
  postedAt: string
  category: string
  categoryLabel: string
  direction: 'credit' | 'debit'
  flow: string
  fundedBy: string
  amountMicro: number
  amount: number
  runningBalance: number
  counterpartyType: string
  counterpartyUser: Person | null
  sourceType: string | null
  sourceId: string | null
  idempotencyKey: string
  actorType: string
  actorUser: Person | null
  /** 8 hex characters of the keyed hash of the actor's address (never the address); null when none was recorded. */
  actorIpHash: string | null
  reason: string | null
  note: string | null
  metadata: Record<string, unknown> | null
  reversalOf: { id: string; category: string; amountMicro: number } | null
}

export interface EntriesPage {
  docs: EntryDto[]
  hasMore: boolean
  nextCursor: string | null
  total?: number
  totalCapped?: boolean
}

export interface ReconRun {
  runAt: string
  status: 'balanced' | 'drift' | 'error'
  gap: number
  rawGap: number
  pendingNet: number
  pendingCount: number
  outboxStalled: boolean
  passes: number
  walletBalance: number
  usersTotal: number
  escrowTotal: number
  expectedSupply: number
  entriesSinceLastRun: number
  durationMs: number | null
  alertSent: boolean
  /** 'manual' = an admin pressed "Run check now". */
  trigger?: 'scheduled' | 'manual'
  /** Likely users behind a gap (only on drift runs). */
  suspects?: Array<{ userId: string; name: string | null; unexplained: number; matchesGap: boolean }>
  error: string | null
}

export interface Reconciliations {
  runs: ReconRun[]
  truncated: boolean
  summary: { runs: number; balanced: number; drift: number; errors: number; currentProblemStreak: number }
}

export interface MintRequest {
  id: string
  amount: number
  reason: string
  status: 'pending' | 'confirmed' | 'approved' | 'rejected'
  isExpired: boolean
  requestedBy: Person | null
  requesterConfirmedAt: string | null
  approvedBy: Person | null
  approvedAt: string | null
  rejectedBy: Person | null
  rejectionReason: string | null
  createdAt: string
  supplyBefore: number | null
  supplyAfter: number | null
}

export interface MintRequestsPage {
  docs: MintRequest[]
  totalDocs: number
  page: number
  totalPages: number
  hasNextPage: boolean
  hasPrevPage: boolean
}

export interface TwoFactorOverview {
  docs: { id: string; email: string; name: string | null; enabled: boolean; enrolledAt: string | null; lastUsedAt: string | null; approvalsCount: number; lockedOut: boolean }[]
  totalAdmins: number
  enabledCount: number
  canApproveMints: boolean
}

export interface TwoFactorAttemptsPage {
  docs: { id: string; success: boolean; context: string; ip: string | null; createdAt: string; user: Person | null }[]
  totalDocs: number
  failedCount: number
  hasMore: boolean
  nextCursor: string | null
}

export interface OutboxIntegrity {
  count: number
  truncated: boolean
  net: number
  stalled: number
  items: { userId: string; email: string | null; name: string | null; key: string; category: string | null; deltaJoules: number; at: string; ageSeconds: number; tries: number; stalled: boolean }[]
}

export interface OrphanIntegrity {
  windowDays: number
  ordersScanned: number
  orphans: { orderId: string; userId: string | null; totalCoins: number; total: number; completedAt: string }[]
  orphanCount: number
  truncated: boolean
  payoutsScanned: number
  payoutOrphans: { payoutId: string; userId: string | null; amount: number; completedAt: string }[]
  payoutOrphanCount: number
  payoutsTruncated: boolean
  scanCapped: boolean
}

export interface NegativeIntegrity {
  windowDays: number
  currentlyNegative: { userId: string; email: string; name: string | null; balance: number }[]
  historicalExcursions: { userId: string; email: string; name: string | null; currentBalance: number; minBalance: number; dippedAt: string | null }[]
  historicalExcursionCount: number
  usersScanned: number
}

export interface StuckEscrowIntegrity {
  minDays: number
  stuck: { bountyId: string; title: string; status: string; funder: Person | null; escrowedPhaseCount: number; escrowedAmount: number; lastActivityAt: string; daysStale: number }[]
  truncated: boolean
}

export interface UserLookup {
  found: boolean
  user?: { id: string; email: string; name: string | null; role: string; balance: number; nonWithdrawableBalance: number }
  pending?: { key: string; at: string; tries: number; deltaJoules: number; category: string | null }[]
  summary?: { totalCredited: number; totalDebited: number; entries: number }
  mintInvolvement?: { requested: number; approved: number; rejected: number } | null
  entries?: {
    docs: { id: string; postedAt: string; category: string; categoryLabel: string; direction: 'credit' | 'debit'; amount: number; runningBalance: number; sourceType: string | null; sourceId: string | null; note: string | null }[]
    hasMore: boolean
    nextCursor: string | null
  }
}
