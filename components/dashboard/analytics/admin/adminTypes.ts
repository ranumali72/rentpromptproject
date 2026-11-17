/**
 * Response shapes of the admin models / transactions endpoints (contract: ADMIN_ANALYTICS_PLAN.md E1-E3).
 * Everything the server may omit is optional or nullable so the UI never trusts a field blindly.
 */

export interface AdminWindowInfo {
  range?: string
  tz?: string
  from?: string | null
  to?: string | null
  bucketing?: string
}

// ───────────────────────── Models (E1) ─────────────────────────

export type ModelCostUnit = 'usd' | 'credits' | 'mixed' | null

export interface CostPart {
  unit: 'usd' | 'credits'
  provider: string
  amount: number
  calls: number
}

export interface AdminModelRow {
  id: string
  name: string
  /** Provider calls only (no billed runs, not an approved model): shown so failed / free calls are never hidden. */
  providerOnly?: boolean
  type?: string | null
  provider?: string | null
  thumbnail?: string | null
  runs: number
  uniqueUsers: number
  chargedJoules: number
  /** null = split unavailable for this model's runs (shown as a dash, never 0). */
  computeJoules: number | null
  commissionJoules: number | null
  splitRuns?: number
  appRuns?: number
  avgChargedPerRun: number
  providerCalls?: number | null
  providerCost: number | null
  providerCostUnit: ModelCostUnit
  providerCostBreakdown?: CostPart[]
  providerCostRuns?: number
  removed?: boolean
  failedRuns?: number | null
  freeRuns?: number | null
  lastRunAt?: string | null
  lifetimeUsageCount?: number
}

export interface AdminModelsSummary {
  /** Rows that exist only because of provider calls (see AdminModelRow.providerOnly). */
  providerOnlyModels?: number
  runs: number
  uniqueUsers: number
  chargedJoules: number
  computeJoules: number | null
  commissionJoules: number | null
  splitRuns?: number
  modelsWithRuns: number
  totalModels: number
  providerCalls?: number
  failedCalls?: number
  freeCalls?: number
  providerCost: number | null
  providerCostUnit?: ModelCostUnit
  providerCostBreakdown?: CostPart[]
  unattributedRuns?: number
  unattributedJoules?: number
  unattributedReasons?: Array<{ reason: string; runs: number; joules: number }>
}

export interface AdminModelsResponse {
  docs: AdminModelRow[]
  totalDocs: number
  totalPages: number
  page: number
  limit: number
  summary: AdminModelsSummary
  filters?: { providers?: string[]; types?: string[] }
  window?: AdminWindowInfo
  generatedAt?: string
  dataNotes?: string[]
}

export type ModelSortKey = 'runs' | 'charged' | 'compute' | 'commission' | 'providerCost' | 'users' | 'lastRun' | 'name'

export interface AdminModelRunUser {
  id: string
  name?: string | null
  email?: string | null
  username?: string | null
}

export interface AdminModelRun {
  id: string
  at: string
  user: AdminModelRunUser | null
  source?: string | null
  chargedJoules: number
  computeJoules: number | null
  commissionJoules: number | null
  providerCost: number | null
  providerCostUnit?: ModelCostUnit
  status?: string | null
  outputCount?: number | null
  ref?: string | null
}

export interface AdminModelRunsResponse {
  docs: AdminModelRun[]
  totalDocs: number
  totalPages: number
  page: number
  limit: number
  /** Totals for the filtered set (not just this page). */
  totals?: {
    runs?: number
    chargedJoules: number
    computeJoules: number | null
    commissionJoules: number | null
    splitRuns?: number
    providerCost: number | null
    providerCostUnit?: ModelCostUnit
    providerCostBreakdown?: CostPart[]
  }
  window?: AdminWindowInfo
  dataNotes?: string[]
}

// ───────────────────────── Transactions (E3) ─────────────────────────

export type TxnSort = 'newest' | 'oldest' | 'largest' | 'smallest'

export interface AdminTxnRow {
  id: string
  createdAt: string
  type: 'credit' | 'debit' | string
  category: string
  categoryLabel?: string | null
  group?: string | null
  amount: number
  status?: string | null
  description?: string | null
  user: { id: string; name?: string | null; email?: string | null; avatar?: string | null; username?: string | null } | null
  source?: { type?: string | null; id?: string | null; label?: string | null } | null
  model?: { id: string; name?: string | null } | null
  walletEntryId?: string | null
  idempotencyKey?: string | null
}

export interface AdminTxnGroupInfo {
  id: string
  label?: string
  categories?: string[]
}

export interface AdminTxnCategoryInfo {
  id: string
  label?: string
  group?: string
}

export interface AdminTxnSummary {
  count: number
  credits: number
  debits: number
  net: number
  byGroup?: { group: string; label?: string; count?: number; credits?: number; debits?: number; net?: number }[]
}

export interface AdminTxnResponse {
  docs: AdminTxnRow[]
  totalDocs: number
  totalPages: number
  totalCapped?: boolean
  page: number
  limit: number
  summary?: AdminTxnSummary
  /** Server owns the category -> group map; shapes vary (array of ids or objects), normalised by `normaliseTxnFilters`. */
  filters?: {
    groups?: (AdminTxnGroupInfo | string)[] | Record<string, string[] | { label?: string; categories?: string[] }>
    categories?: (AdminTxnCategoryInfo | string)[]
    statuses?: string[]
    categoryGroups?: Record<string, string>
  }
  window?: AdminWindowInfo
  generatedAt?: string
  /** What the totals mean, and any cap that limited the filtered set (e.g. the model filter's run cap). */
  dataNotes?: string[]
}
