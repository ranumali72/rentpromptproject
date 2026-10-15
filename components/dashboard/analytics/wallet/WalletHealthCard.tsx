'use client'

import { useMemo } from 'react'
import { AlertTriangle, CheckCircle2, CircleDashed, Loader2, Pause, RefreshCw, XCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { walletHealth, type HealthTone } from '@/lib/wallet/health'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import type { WalletOverview } from './types'
import { InfoTip, Shimmer, StatusPill } from './ui'
import { actionError, useRunWalletCheck } from './governanceActions'

const ICON: Record<HealthTone, { Icon: typeof CheckCircle2; cls: string; spin?: boolean }> = {
  ok: { Icon: CheckCircle2, cls: 'text-emerald-400' },
  warn: { Icon: AlertTriangle, cls: 'text-amber-400' },
  bad: { Icon: XCircle, cls: 'text-red-400' },
  info: { Icon: Loader2, cls: 'text-sky-400', spin: true },
  muted: { Icon: CircleDashed, cls: 'text-muted-foreground' },
}

const RING: Record<HealthTone, string> = {
  ok: 'border-emerald-500/30',
  warn: 'border-amber-500/40',
  bad: 'border-red-500/40',
  info: 'border-sky-500/30',
  muted: 'border-border',
}

const TONE_WORD: Record<HealthTone, string> = { ok: 'All good', warn: 'Needs a look', bad: 'Action needed', info: 'Finishing up', muted: 'Not checked yet' }

/**
 * The wallet's health in one place: a plain verdict plus the three checks behind it. Worked out by the pure
 * walletHealth(); this component only draws it. Renders its own skeleton while the overview is loading.
 */
export function WalletHealthCard({ overview, tz, onOpenChecks }: { overview: WalletOverview | undefined; tz: string; onOpenChecks?: () => void }) {
  const health = useMemo(() => (overview ? walletHealth(overview, new Date(), tz) : null), [overview, tz])
  const runCheck = useRunWalletCheck()

  if (!health) {
    return (
      <section className="min-w-0 rounded-xl border bg-[hsl(var(--card))] p-3 sm:p-5" aria-busy="true" aria-label="Wallet health, loading">
        <div className="grid [&.grid]:!grid-cols-[minmax(0,1fr)] [&.grid]:!gap-3 sm:[&.grid]:!gap-4 lg:[&.grid]:!grid-cols-5">
          <div className="!space-y-3 lg:col-span-2">
            <Shimmer className="h-6 w-3/4" />
            <Shimmer className="h-4 w-full" />
            <Shimmer className="h-4 w-2/3" />
          </div>
          <div className="!space-y-3 lg:col-span-3">
            <Shimmer className="h-10" />
            <Shimmer className="h-10" />
            <Shimmer className="h-10" />
          </div>
        </div>
      </section>
    )
  }

  const { Icon, cls, spin } = ICON[health.tone]

  return (
    <section className={cn('min-w-0 rounded-xl border bg-[hsl(var(--card))] shadow-sm', RING[health.tone])} aria-label="Wallet health">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b px-3 py-3 sm:px-5">
        <h3 className="!text-sm font-semibold">Wallet health</h3>
        <button
          type="button"
          data-export-hide
          onClick={() => runCheck.mutate()}
          disabled={runCheck.isPending}
          className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-60"
        >
          <RefreshCw className={cn('h-3.5 w-3.5', runCheck.isPending && 'animate-spin')} aria-hidden />
          {runCheck.isPending ? 'Checking…' : 'Run check now'}
        </button>
        {health.paused && (
          <Popover>
            <PopoverTrigger asChild>
              <button type="button" aria-label="Wallet paused. What does this mean?" className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                <StatusPill tone="warn" icon={Pause}>
                  Wallet paused
                </StatusPill>
              </button>
            </PopoverTrigger>
            <PopoverContent align="end" className="z-50 w-72 max-w-[calc(100vw-1rem)] whitespace-normal p-3 text-sm sm:p-4">
              Free Joules, admin grants and creating new Joules are blocked. Purchases and spending continue.
            </PopoverContent>
          </Popover>
        )}
      </header>

      {(runCheck.data || runCheck.isError) && (
        <div role="status" className="border-b bg-muted/40 px-3 py-2 text-xs sm:px-5">
          {runCheck.isError ? (
            <span className="text-red-400">{actionError(runCheck.error, 'The check could not run.')}</span>
          ) : runCheck.data!.status === 'balanced' ? (
            <span>Checked at {new Date(runCheck.submittedAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}: the books balance.</span>
          ) : (
            <span>
              Checked at {new Date(runCheck.submittedAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}: {runCheck.data!.status === 'error' ? runCheck.data!.error || 'the check failed' : `${runCheck.data!.gap > 0 ? '+' : ''}${runCheck.data!.gap.toLocaleString('en-IN')} Joules are not recorded.`}
              {(runCheck.data!.suspects?.length ?? 0) > 0 && (
                <>
                  {' '}Most likely: {(runCheck.data!.suspects ?? []).slice(0, 3).map((s) => `${s.name || s.userId}${s.matchesGap ? ' (exact match)' : ''}`).join(', ')}.
                </>
              )}
            </span>
          )}
        </div>
      )}

      <div className="grid [&.grid]:!grid-cols-[minmax(0,1fr)] [&.grid]:!gap-3 p-3 sm:[&.grid]:!gap-4 sm:p-5 lg:[&.grid]:!grid-cols-5 lg:[&.grid]:!gap-6">
        <div className="flex min-w-0 gap-2 sm:gap-3 lg:col-span-2">
          <Icon className={cn('mt-0.5 h-5 w-5 shrink-0 sm:h-7 sm:w-7', cls, spin && 'animate-spin')} aria-hidden />
          <div className="min-w-0 !space-y-1.5">
            <p className="text-base font-semibold break-words">
              <span className="sr-only">{TONE_WORD[health.tone]}. </span>
              {health.title}
            </p>
            <p className="text-sm text-muted-foreground break-words">{health.body}</p>
            {health.action && (
              <p className="text-sm break-words">
                <span className="font-semibold">What to do:</span> <span className="text-muted-foreground">{health.action}</span>
              </p>
            )}
          </div>
        </div>

        <ul className="min-w-0 divide-y max-sm:border-y sm:rounded-lg sm:border lg:col-span-3" aria-label="Health checks">
          {health.checks.map((c) => {
            const ci = ICON[c.tone]
            return (
              <li key={c.id} className="flex items-start gap-2 py-2.5 sm:gap-3 sm:px-3">
                <ci.Icon className={cn('mt-0.5 h-4 w-4 shrink-0', ci.cls, ci.spin && 'animate-spin')} aria-hidden />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">
                    {c.title}
                    <span className="sr-only">: {TONE_WORD[c.tone]}</span>
                  </p>
                  <p className="text-xs text-muted-foreground break-words">{c.result}</p>
                </div>
                <InfoTip label={c.title}>{c.info}</InfoTip>
              </li>
            )
          })}
        </ul>
      </div>

      {onOpenChecks && (
        <footer className="border-t px-3 py-2.5 sm:px-5">
          <button type="button" onClick={onOpenChecks} className="text-xs font-medium text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
            See all health checks →
          </button>
        </footer>
      )}
    </section>
  )
}
