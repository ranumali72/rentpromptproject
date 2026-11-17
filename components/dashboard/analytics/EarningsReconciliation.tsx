'use client'

import { Info, GraduationCap } from 'lucide-react'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { Skeleton } from '@/components/ui/skeleton'

interface EarningsBreakdown {
  total: number
  byTable: { prompt: number; asset: number; app: number; battle: number }
  other: { total: number; breakdown: Array<{ key: string; amount: number; count: number }> }
}

interface ReconciliationStats {
  totalEarnings?: number
  earningsBreakdown?: EarningsBreakdown
  unattributedEarnings?: number
  courseSales?: { count: number; revenueInr: number; currency?: string }
}

/** Labels for the server's "other earnings" bucket keys (creatorAttribution.ts OtherKey). */
export const OTHER_EARNING_LABELS: Record<string, string> = {
  referrals: 'Referral rewards',
  ai_games: 'AI game rewards',
  bounties: 'Bounty rewards',
  reveal_rewards: 'Prompt reveal rewards',
  courses: 'Courses',
  storage: 'Storage',
  battles_unlinked: 'Battle/remix rewards (no item)',
  unattributed: 'Sales/runs with no item reference',
}

const fmt = (n: number) => n.toLocaleString(undefined, { maximumFractionDigits: 2 })
/** Rounds to the 2 decimals `fmt` shows. */
const round2 = (n: number) => Math.round((Number(n) || 0) * 100) / 100

/**
 * The displayed parts must add up to the displayed total: each table part is rounded as shown, and "Other" is the
 * displayed total minus the sum of the displayed parts (absorbing the rounding), never below 0. Exported for tests.
 */
export function displayedParts(total: number, parts: number[]): { parts: number[]; other: number; total: number } {
  const t = round2(total)
  const shown = parts.map(round2)
  const sum = shown.reduce((s, v) => s + v, 0)
  return { parts: shown, other: Math.max(0, round2(t - sum)), total: t }
}

const Coin = () => (
  <img src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} className="w-3.5 h-3.5" alt="J" />
)

/**
 * Shows how Total Earnings splits into the per-item tables and "Other earnings", so the tables
 * always add up to the headline figure, plus course sales, which are paid in rupees (₹) and are
 * therefore NOT part of the Joule totals.
 */
export const EarningsReconciliation = ({ stats, isLoading }: { stats?: ReconciliationStats; isLoading: boolean }) => {
  if (isLoading) return <Skeleton className="h-20 w-full rounded-xl bg-slate-200 dark:bg-slate-700" />
  const b = stats?.earningsBreakdown
  if (!b) return null
  const raw = [
    { label: 'Apps', value: b.byTable.app },
    { label: 'Prompts', value: b.byTable.prompt },
    { label: 'Assets', value: b.byTable.asset },
    { label: 'Battles & remixes', value: b.byTable.battle },
  ]
  const shown = displayedParts(b.total, raw.map((p) => p.value))
  const parts = raw.map((p, i) => ({ label: p.label, value: shown.parts[i] }))
  const other = shown.other
  const courses = stats?.courseSales

  return (
    <div className="rounded-xl border bg-card/50 p-4 space-y-3">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
        <span className="font-medium text-muted-foreground">Earnings by source</span>
        {parts.map((p) => (
          <span key={p.label} className="flex items-center gap-1">
            <span className="text-muted-foreground">{p.label}</span>
            <span className="font-semibold">{fmt(p.value)}</span>
            <Coin />
          </span>
        ))}
        <span className="flex items-center gap-1">
          <span className="text-muted-foreground">Other earnings</span>
          <span className="font-semibold">{fmt(other)}</span>
          <Coin />
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger aria-label="What are other earnings?">
                <Info className="w-3 h-3 text-muted-foreground" />
              </TooltipTrigger>
              <TooltipContent className="max-w-xs">
                <p className="mb-1">Earnings not tied to an item in the tables below.</p>
                {b.other.breakdown.length === 0 ? (
                  <p>None in this period.</p>
                ) : (
                  <ul className="space-y-0.5">
                    {b.other.breakdown.map((o) => (
                      <li key={o.key} className="flex justify-between gap-4">
                        <span>{OTHER_EARNING_LABELS[o.key] || o.key}</span>
                        <span className="font-mono">{fmt(o.amount)} J</span>
                      </li>
                    ))}
                  </ul>
                )}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </span>
        <span className="flex items-center gap-1 ml-auto">
          <span className="text-muted-foreground">= Total</span>
          <span className="font-bold text-green-600">{fmt(shown.total)}</span>
          <Coin />
        </span>
      </div>
      {courses && (courses.count > 0 || courses.revenueInr > 0) && (
        <div className="flex flex-wrap items-center gap-2 text-sm border-t pt-3">
          <GraduationCap className="w-4 h-4 text-indigo-500" />
          <span className="text-muted-foreground">Course sales</span>
          <span className="font-semibold">{courses.count.toLocaleString()}</span>
          <span className="text-muted-foreground">·</span>
          <span className="font-semibold">₹{fmt(courses.revenueInr)}</span>
          <span className="text-xs text-muted-foreground">Paid in rupees, not included in Joule earnings.</span>
        </div>
      )}
    </div>
  )
}
