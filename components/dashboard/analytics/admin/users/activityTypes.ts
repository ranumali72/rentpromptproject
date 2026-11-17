// Mirror of payload-backend/src/lib/activity/types.ts — change both together.

export type ActorType = 'user' | 'guest'
export type AuthMethod = 'google' | 'github' | 'email' | 'phone'
export type ActivityCategory = 'auth'|'identity'|'explore'|'search'|'engage'|'run'|'create'|'commerce'|'wallet'|'payout'|'game'|'social'|'bounty'|'support'|'referral'|'account'|'learning'
export type Severity = 'minor'|'standard'|'major'
export type Stage = 'visitor'|'signed_up'|'verified'|'activated'|'paying'|'repeat'
export type Engagement = 'new'|'active'|'cooling'|'dormant'|'churned'
/** `topSpend` = lifetime rupee spend, `topSpendJoules` = lifetime Joule spend (the units are never converted). */
export type AdminUserSort = 'newest'|'oldest'|'balance'|'lastLogin'|'lastSeen'|'mostActive'|'mostRuns'|'topSpend'|'topSpendJoules'
export type DropOffReason = 'unverified_email'|'no_activation'|'hit_paywall'|'payment_failed'|'checkout_abandoned'|'run_errors'|'guest_limit'|'short_sessions'|'blocked_or_suspended'|'no_return_after_first_session'

export interface AdminUserTotals { events: number; sessions: number; pageViews: number; runs: number; runFails: number; purchases: number; spendInr: number; spendJoules: number; earnJoules: number; creations: number; games: number }

export interface AdminUserRow {
  key: string; id: string | null; actorType: ActorType
  name: string | null; avatarUrl: string | null
  emailMasked: string | null; phoneMasked: string | null; hasPhone: boolean
  authProvider: AuthMethod | null; role: string | null
  accountStatus: 'active' | 'suspended' | 'blocked' | null; verified: boolean | null
  signedUpAt: string | null; lastLoginAt: string | null; firstSeenAt: string | null; lastSeenAt: string | null
  country: string | null; device: 'desktop' | 'mobile' | 'tablet' | 'app' | null
  balance: number | null; loginCount: number | null; referred: boolean
  stage: Stage; engagement: Engagement
  totals: AdminUserTotals | null
  spark: number[] | null            // 14 IST days, oldest → newest
  linkedUserId: string | null       // guests only
  linkedAccounts: number            // guests only: accounts this device signed in / up as (2+ = shared device)
  networkHash: string | null        // 8 chars
}
export interface AdminUserListResponse {
  rows: AdminUserRow[]; nextCursor: string | null
  total: { value: number; capped: boolean; estimated: boolean } | null
  sort: AdminUserSort; trackingSince: string | null; generatedAt: string; notes: string[]
}

export interface AdminUserMilestones { firstSeenAt: string|null; signedUpAt: string|null; verifiedAt: string|null; firstRunAt: string|null; firstCreateAt: string|null; firstPurchaseAt: string|null; firstGameAt: string|null; lastRunAt: string|null; lastPurchaseAt: string|null; lastSeenAt: string|null }
export interface AdminUserDetail {
  key: string; id: string | null; actorType: ActorType
  profile: AdminUserRow & { createdAt: string | null; userType: string | null; referredBy: { id: string; name: string | null } | null; payoutBlocked: boolean; nonWithdrawableBalance: number | null; isPremium: boolean }
  identity: { linkedGuests: Array<{ key: string; firstSeenAt: string|null; lastSeenAt: string|null; linkedAt: string; via: 'login'|'signup'|'beacon'; sharedWithOtherUsers: number }>; firstSeenAsGuest: boolean
              acquisition: { entry: string|null; source?: string|null; utmSource: string|null; utmMedium: string|null; utmCampaign: string|null; landingRoute: string|null; at: string|null } | null
              networkAccounts: number | null }
  milestones: AdminUserMilestones; stage: Stage; engagement: Engagement; daysInactive: number | null
  totals: AdminUserTotals
  last30: { tz: string; points: Array<{ date: string; events: number; runs: number; purchases: number; pageViews: number }> }
  categories: Array<{ category: ActivityCategory; count: number }>               // last 90 d
  heatmap: { tz: string; cells: number[][] }                                      // 7×24, last 90 d
  sessions: { count30d: number; avgDurationSec: number | null; avgEvents: number | null
              recent: Array<{ sessionId: string; startedAt: string; endedAt: string; events: number; entry: string | null
                              steps: Array<{ type: string; route: string | null; at: string }> }> }  // ≤5 sessions × ≤15 steps
  navigation: { topRoutes: Array<{ route: string; views: number; avgDwellMs: number }>; exitRoutes: Array<{ route: string; count: number }>; transitions: Array<{ from: string; to: string; count: number }> }
  dropOff: { status: Engagement; reasons: Array<{ code: DropOffReason; severity: 'info'|'warn'|'risk'; detail: string; evidenceEventId: string | null; at: string | null }> }
  trackingSince: string | null; generatedAt: string
}

export interface AdminActivityEvent {
  id: string; ts: string; type: string; category: ActivityCategory; severity: Severity; outcome: 'ok'|'fail'
  label: string; initiator: 'self'|'admin'|'system'|'other_user'
  target: { kind: string; id: string; title: string | null; href: string | null } | null
  meta: Record<string, string | number | boolean | null | string[]>
  route: string | null; sessionId: string | null; requestId: string | null    // 8-char prefixes
  ctx: { device: string|null; os: string|null; browser: string|null; country: string|null; city?: string|null; region?: string|null; app: string|null }
  source: 'server'|'client'; actorKey: string; asGuest: boolean
}
export interface AdminActivityResponse { events: AdminActivityEvent[]; nextCursor: string | null; applied: { categories: ActivityCategory[] | null; minor: boolean; outcome: 'all'|'fail'; includeGuest: boolean; window: { since: string|null; until: string|null; tz: string } }; generatedAt: string }

export interface AdminUserUsage { window: { since: string|null; until: string|null; tz: string }; runsByDay: Array<{ date: string; runs: number; fails: number }>
  bySurface: Array<{ surface: string; runs: number; fails: number; costJoules: number }>
  byModel: Array<{ modelId: string; modelName: string | null; modelType: string | null; runs: number; fails: number; costJoules: number; lastAt: string }>  // top 15
  failRate: number | null; freeTierRuns: number; tokens: { input: number; output: number } }
export interface AdminUserPurchases { orders: Array<{ id: string; createdAt: string; orderType: string | null; status: string; total: number | null; totalCoins: number | null; gateway: string | null; couponUsed: boolean }>  // orders, last 20 ({user, createdAt} index)
  wallet: { balance: number | null; nonWithdrawable: number | null; byCategory: Array<{ category: string; label: string; credit: number; debit: number }> }  // transactions, last 90 d
  totals: { paidOrders: number; lifetimeInr: number } }
export interface AdminUserCreations { counts: Array<{ kind: string; total: number | null; approved: number | null }>   // countDocuments maxTimeMS 800 → null on timeout
  recent: Array<{ kind: string; id: string; title: string | null; status: string | null; at: string; href: string | null }> }  // from create.* events
export type AdminUserInsights = { section: 'usage'; data: AdminUserUsage } | { section: 'purchases'; data: AdminUserPurchases } | { section: 'creations'; data: AdminUserCreations }
export interface AdminRevealResponse { email?: string | null; phone?: string | null; expiresInSec: 60 }

// ── Admin live feed (GET /api/analytics/admin/live) — mirrors payload-backend/src/lib/activity/types.ts ──
export type LiveFeedFilter = 'all' | 'visits' | 'signups' | 'money' | 'usage' | 'community' | 'problems' | 'pages'
export type LiveFeedTone = 'visit' | 'account' | 'money' | 'usage' | 'community' | 'problem'
export interface AdminLiveFeedItem {
  id: string; ts: string; firstTs: string; count: number; type: string; tone: LiveFeedTone; outcome: 'ok' | 'fail'
  actor: { key: string; type: ActorType; name: string | null; avatarUrl: string | null; staff: boolean; newUser: boolean }
  action: string; path: string | null; details: string[]
  target: { title: string; href: string | null } | null
  place: { city: string | null; region: string | null; country: string | null }
  device: string | null
}
export interface AdminLiveFeedResponse {
  items: AdminLiveFeedItem[]; filter: LiveFeedFilter; includesStaff: boolean; hasMore: boolean
  summary: { liveNow: number; visitsLastHour: number; signupsToday: number; purchasesToday: number; paidInrToday: number; paidJoulesToday: number; /** Joule top-ups today, kept out of purchasesToday (newer servers). */ topUpsToday?: number; topUpInrToday?: number }
  tz: string; generatedAt: string
}
