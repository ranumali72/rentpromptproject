/**
 * Group / category / status options for the admin Transactions tab. The server owns the
 * category -> group map and returns it in `filters`; the constants here are only a fallback
 * for before the first response (or an older server) and mirror ADMIN_ANALYTICS_PLAN.md E3.
 * Pure (no imports) so it can be unit-tested with plain node.
 */

export interface TxnGroupOption {
  id: string
  label: string
}
export interface TxnCategoryOption {
  id: string
  label: string
  group?: string
}

export const FALLBACK_GROUPS: TxnGroupOption[] = [
  { id: 'models', label: 'Model runs' },
  { id: 'joule_purchase', label: 'Joule purchases' },
  { id: 'content_purchase', label: 'Content purchases' },
  { id: 'app_runs', label: 'AI app runs' },
  { id: 'games', label: 'Games' },
  { id: 'bounties', label: 'Bounties' },
  { id: 'rewards', label: 'Rewards' },
  { id: 'payouts', label: 'Payouts' },
  { id: 'admin', label: 'Admin' },
]

export const FALLBACK_CATEGORIES: TxnCategoryOption[] = [
  { id: 'ai_generation', label: 'AI Generation', group: 'models' },
  { id: 'purchase_joules', label: 'Purchase Joules', group: 'joule_purchase' },
  { id: 'prompt_purchase', label: 'Prompt Purchase', group: 'content_purchase' },
  { id: 'asset_purchase', label: 'Asset Purchase', group: 'content_purchase' },
  { id: 'course_purchase', label: 'Course Purchase', group: 'content_purchase' },
  { id: 'workshop_purchase', label: 'Workshop Purchase', group: 'content_purchase' },
  { id: 'storage_purchase', label: 'Storage Purchase', group: 'content_purchase' },
  { id: 'app_run', label: 'App Run', group: 'app_runs' },
  { id: 'ai_game_purchase', label: 'AI Game Purchase', group: 'games' },
  { id: 'ai_game_reward', label: 'AI Game Reward', group: 'games' },
  { id: 'bounty_reward', label: 'Bounty Reward', group: 'bounties' },
  { id: 'bounty_fee', label: 'Bounty Burn', group: 'bounties' },
  { id: 'bounty_refund', label: 'Bounty Refund', group: 'bounties' },
  { id: 'bounty_commission', label: 'Bounty Platform Commission', group: 'bounties' },
  { id: 'battle_reward', label: 'Battle Reward', group: 'rewards' },
  { id: 'remix_reward', label: 'Remix Reward', group: 'rewards' },
  { id: 'referral', label: 'Referral Bonus', group: 'rewards' },
  { id: 'referral_bonus', label: 'Referral Milestone/Extra', group: 'rewards' },
  { id: 'referee_bonus', label: 'Referee Bonus', group: 'rewards' },
  { id: 'referral_offer_bonus', label: 'Referral Offer Bonus', group: 'rewards' },
  { id: 'welcome_bonus', label: 'Welcome Bonus', group: 'rewards' },
  { id: 'payout', label: 'Payout Request', group: 'payouts' },
  { id: 'admin_correction', label: 'Manual Correction (Admin)', group: 'admin' },
  { id: 'other', label: 'Other', group: 'admin' },
]

export const FALLBACK_STATUSES = ['completed', 'pending', 'failed']

const titleCase = (s: string) => {
  const t = s.replace(/[_-]+/g, ' ').trim()
  return t.charAt(0).toUpperCase() + t.slice(1)
}

interface RawFilters {
  groups?: unknown
  categories?: unknown
  statuses?: unknown
  categoryGroups?: Record<string, string>
}

/** Accepts the several plausible server shapes and always returns clean, de-duplicated option lists. */
export function normaliseTxnFilters(raw: RawFilters | undefined | null): {
  groups: TxnGroupOption[]
  categories: TxnCategoryOption[]
  statuses: string[]
} {
  const groupsMap = new Map<string, TxnGroupOption>()
  const catGroup = new Map<string, string>()
  const g = raw?.groups
  if (Array.isArray(g)) {
    for (const item of g) {
      if (typeof item === 'string') groupsMap.set(item, { id: item, label: FALLBACK_GROUPS.find((f) => f.id === item)?.label ?? titleCase(item) })
      else if (item && typeof item === 'object' && typeof (item as any).id === 'string') {
        const o = item as { id: string; label?: string; categories?: unknown }
        groupsMap.set(o.id, { id: o.id, label: o.label || FALLBACK_GROUPS.find((f) => f.id === o.id)?.label || titleCase(o.id) })
        if (Array.isArray(o.categories)) for (const c of o.categories) if (typeof c === 'string') catGroup.set(c, o.id)
      }
    }
  } else if (g && typeof g === 'object') {
    for (const [id, v] of Object.entries(g as Record<string, unknown>)) {
      const label = v && typeof v === 'object' && !Array.isArray(v) && typeof (v as any).label === 'string' ? (v as any).label : FALLBACK_GROUPS.find((f) => f.id === id)?.label || titleCase(id)
      groupsMap.set(id, { id, label })
      const cats = Array.isArray(v) ? v : v && typeof v === 'object' ? (v as any).categories : null
      if (Array.isArray(cats)) for (const c of cats) if (typeof c === 'string') catGroup.set(c, id)
    }
  }
  if (raw?.categoryGroups) for (const [c, id] of Object.entries(raw.categoryGroups)) catGroup.set(c, id)

  const catsMap = new Map<string, TxnCategoryOption>()
  if (Array.isArray(raw?.categories)) {
    for (const item of raw!.categories as unknown[]) {
      const id = typeof item === 'string' ? item : item && typeof item === 'object' ? (item as any).id : null
      if (typeof id !== 'string' || !id) continue
      const label = (typeof item === 'object' && (item as any).label) || FALLBACK_CATEGORIES.find((f) => f.id === id)?.label || titleCase(id)
      const group = (typeof item === 'object' && (item as any).group) || catGroup.get(id) || FALLBACK_CATEGORIES.find((f) => f.id === id)?.group
      catsMap.set(id, { id, label, group })
    }
  }
  if (!catsMap.size) {
    for (const c of FALLBACK_CATEGORIES) catsMap.set(c.id, { ...c, group: catGroup.get(c.id) || c.group })
  }

  const groups = groupsMap.size ? Array.from(groupsMap.values()) : FALLBACK_GROUPS
  const statuses = Array.isArray(raw?.statuses) && raw!.statuses.length ? (raw!.statuses as unknown[]).filter((s): s is string => typeof s === 'string') : FALLBACK_STATUSES
  return { groups, categories: Array.from(catsMap.values()), statuses }
}

/** Categories offered in the multi-select: only the active group's when one is chosen. */
export function categoriesForGroup(categories: TxnCategoryOption[], group: string): TxnCategoryOption[] {
  return group && group !== 'all' ? categories.filter((c) => c.group === group) : categories
}

/** Drops selected categories that no longer belong to the chosen group (keeps the filter honest after a group change). */
export function pruneCategories(selected: string[], categories: TxnCategoryOption[], group: string): string[] {
  const allowed = new Set(categoriesForGroup(categories, group).map((c) => c.id))
  return selected.filter((c) => allowed.has(c))
}
