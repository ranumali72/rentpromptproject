'use client'
import { useEffect, useState, type ReactNode } from 'react'
import Link from 'next/link'
import {
  AlertTriangle,
  Globe2,
  IndianRupee,
  MapPin,
  MessageSquare,
  Monitor,
  MousePointerClick,
  Pause,
  Play,
  Radio,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Tablet,
  UserPlus,
  Users,
} from 'lucide-react'
import { useUrlParams } from '@/app/hooks/use-analytics'
import { useAdminLiveFeed } from '@/app/hooks/use-admin-users'
import { cn } from '@/lib/utils'
import { apiErrorMessage } from '../models/useAdminModels'
import { ErrorState } from '../tableParts'
import { EmptyState, fmtFull, Panel } from '../ui'
import type { AdminLiveFeedItem, LiveFeedFilter, LiveFeedTone } from '../users/activityTypes'

const FILTERS: Array<{ id: LiveFeedFilter; label: string; hint: string }> = [
  { id: 'all', label: 'All', hint: 'Everything that matters: visits, sign-ups, money, usage, community and problems' },
  { id: 'visits', label: 'Visits', hint: 'Where each visit landed and where it came from' },
  { id: 'signups', label: 'Sign-ups', hint: 'Sign-ups, verifications, referrals and sign-ins' },
  { id: 'money', label: 'Money', hint: 'Payments, Joule purchases, sales, rewards and payouts' },
  { id: 'usage', label: 'Usage', hint: 'AI runs, games, creations, searches and free trials' },
  { id: 'community', label: 'Community', hint: 'Comments, follows, remixes, bounties and support' },
  { id: 'problems', label: 'Problems', hint: 'Paywalls, errors, failed runs and payments, sign-in walls' },
  { id: 'pages', label: 'Pages', hint: 'Every page viewed, with time on page (sent when the visitor leaves the page)' },
]

const TONE: Record<LiveFeedTone, { icon: typeof Users; className: string }> = {
  visit: { icon: MousePointerClick, className: 'bg-teal-500/10 text-teal-600 dark:text-teal-400' },
  account: { icon: UserPlus, className: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400' },
  money: { icon: IndianRupee, className: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' },
  usage: { icon: Sparkles, className: 'bg-violet-500/10 text-violet-600 dark:text-violet-400' },
  community: { icon: MessageSquare, className: 'bg-amber-500/10 text-amber-600 dark:text-amber-400' },
  problem: { icon: AlertTriangle, className: 'bg-red-500/10 text-red-600 dark:text-red-400' },
}

const DEVICE_ICON: Record<string, typeof Monitor> = { desktop: Monitor, mobile: Smartphone, tablet: Tablet, app: Smartphone }
const PAGE = 60
const MAX = 200

let regionNames: Intl.DisplayNames | null = null
const countryName = (code: string): string => {
  try {
    regionNames ??= new Intl.DisplayNames(['en'], { type: 'region' })
    return regionNames.of(code) ?? code
  } catch {
    return code
  }
}

/** "Pune, Maharashtra" · "Pune" · "Maharashtra" · "India" · null. */
export function placeLabel(p: AdminLiveFeedItem['place']): string | null {
  if (p.city && p.region && p.city !== p.region) return `${p.city}, ${p.region}`
  if (p.city || p.region) return (p.city ?? p.region)!
  return p.country ? countryName(p.country) : null
}

function ago(iso: string, now: number): string {
  const s = Math.max(0, Math.round((now - Date.parse(iso)) / 1000))
  if (s < 10) return 'just now'
  if (s < 60) return `${s}s ago`
  const m = Math.floor(s / 60)
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  return `${Math.floor(h / 24)}d ago`
}

const exact = (iso: string, tz: string) => {
  try {
    return new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'medium', timeZone: tz }).format(new Date(iso))
  } catch {
    return iso
  }
}

/** The drawer's `?user=` value: a user id, or the guest key itself. */
const drawerRef = (key: string) => (key.startsWith('u_') ? key.slice(2) : key)

/**
 * Admin "Live activity": the newest meaningful events across everyone as one-line sentences, refreshed every 10 s while
 * the tab is open. Clicking a person opens their activity drawer. Window filters (date range) do not apply here.
 */
export function LiveFeed({ tz }: { tz: string }) {
  const [filter, setFilter] = useState<LiveFeedFilter>('all')
  const [staff, setStaff] = useState(true)
  const [live, setLive] = useState(true)
  const [limit, setLimit] = useState(PAGE)
  const { data, error, isPending, isFetching, dataUpdatedAt, refetch } = useAdminLiveFeed({ filter, staff, limit, live })
  const { setParams } = useUrlParams()

  // Re-render the relative times every 15 s.
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 15_000)
    return () => clearInterval(t)
  }, [])

  // Rows that arrived since the previous refresh get a short highlight (reset when the filter changes). Derived while
  // rendering when the data object changes — React's pattern for state that follows a prop.
  const [seenData, setSeenData] = useState(data)
  const [seen, setSeen] = useState<{ key: string; ids: Set<string> } | null>(null)
  const [fresh, setFresh] = useState<Set<string>>(() => new Set())
  if (data !== seenData) {
    setSeenData(data)
    if (data) {
      const key = `${filter}|${staff}`
      const ids = new Set(data.items.map((i) => `${i.id}:${i.count}`))
      const out = new Set<string>()
      if (seen && seen.key === key) ids.forEach((id) => { if (!seen.ids.has(id)) out.add(id) })
      setSeen({ key, ids })
      setFresh(out)
    }
  }

  const clock = Math.max(now, dataUpdatedAt)
  const s = data?.summary
  const items = data?.items ?? []

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat
          label="Active now"
          value={s ? fmtFull(s.liveNow, 0) : '—'}
          sub="did something in the last 5 min"
          icon={<span className="relative flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75 motion-reduce:animate-none" /><span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" /></span>}
        />
        <Stat label="Visits" value={s ? fmtFull(s.visitsLastHour, 0) : '—'} sub="started in the last hour" icon={<Globe2 className="h-4 w-4 text-teal-500" />} />
        <Stat label="Sign-ups" value={s ? fmtFull(s.signupsToday, 0) : '—'} sub="today" icon={<UserPlus className="h-4 w-4 text-indigo-500" />} />
        <Stat
          label="Purchases"
          value={s ? fmtFull(s.purchasesToday, 0) : '—'}
          sub={
            s
              ? `today · ₹${fmtFull(s.paidInrToday, 2)} · ${fmtFull(s.paidJoulesToday, 2)} J${
                  typeof s.topUpsToday === 'number' ? ` · Joule top-ups counted apart: ${fmtFull(s.topUpsToday, 0)} (₹${fmtFull(s.topUpInrToday ?? 0, 2)})` : ''
                }`
              : 'today'
          }
          icon={<ShoppingBag className="h-4 w-4 text-emerald-500" />}
        />
      </div>

      <Panel
        title="Live activity"
        icon={Radio}
        iconClass={live ? 'text-emerald-500' : 'text-muted-foreground'}
        description={live ? `Updates every 10 seconds${dataUpdatedAt ? ` · last ${ago(new Date(dataUpdatedAt).toISOString(), clock)}` : ''}` : 'Paused'}
        bodyClassName="p-0"
        right={
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-pressed={staff}
              onClick={() => { setStaff((v) => !v); setLimit(PAGE) }}
              className={cn('h-8 rounded-md border px-2.5 text-xs font-medium transition-colors', staff ? 'border-primary/40 bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted')}
              title="Staff (admin accounts) are users and are shown by default. Click to hide them."
            >
              {staff ? 'Staff shown' : 'Staff hidden'}
            </button>
            <button
              type="button"
              onClick={() => { setLive((v) => !v); if (!live) void refetch() }}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted"
              aria-label={live ? 'Pause live updates' : 'Resume live updates'}
            >
              {live ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {live ? 'Pause' : 'Resume'}
            </button>
          </div>
        }
      >
        <div role="tablist" aria-label="Show" className="flex gap-1.5 overflow-x-auto border-b px-3 py-2 [-ms-overflow-style:none] [scrollbar-width:none] sm:px-4 [&::-webkit-scrollbar]:hidden">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={filter === f.id}
              title={f.hint}
              onClick={() => { setFilter(f.id); setLimit(PAGE) }}
              className={cn(
                'h-8 shrink-0 rounded-full px-3 text-xs font-medium transition-colors',
                filter === f.id ? 'bg-primary text-primary-foreground' : 'bg-muted/60 text-muted-foreground hover:bg-muted',
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        {error && !data ? (
          <ErrorState message={apiErrorMessage(error)} onRetry={() => refetch()} />
        ) : isPending ? (
          <ul className="divide-y" aria-busy="true">
            {Array.from({ length: 6 }, (_, i) => (
              <li key={i} className="flex items-center gap-3 px-3 py-3 sm:px-4">
                <div className="h-9 w-9 shrink-0 animate-pulse rounded-lg bg-muted" />
                <div className="flex-1 space-y-2"><div className="h-3.5 w-2/3 animate-pulse rounded bg-muted" /><div className="h-3 w-1/3 animate-pulse rounded bg-muted" /></div>
              </li>
            ))}
          </ul>
        ) : items.length === 0 ? (
          <EmptyState text={filter === 'all' ? 'Nothing yet — activity appears here as it happens' : `No ${FILTERS.find((f) => f.id === filter)?.label.toLowerCase()} yet`} />
        ) : (
          <ul className="max-h-[70vh] divide-y overflow-y-auto overscroll-contain" aria-live="polite" aria-relevant="additions">
            {items.map((item) => (
              <FeedRow
                key={item.id}
                item={item}
                now={clock}
                tz={tz}
                fresh={fresh.has(`${item.id}:${item.count}`)}
                onOpen={() => setParams({ user: drawerRef(item.actor.key), utab: 'activity' })}
              />
            ))}
          </ul>
        )}

        {error && data && <p role="alert" className="border-t px-4 py-2 text-xs text-red-600 dark:text-red-400">Refresh failed: {apiErrorMessage(error)} Showing the last loaded data.</p>}

        <footer className="flex flex-wrap items-center justify-between gap-2 whitespace-normal border-t px-3 py-2.5 text-[11px] text-muted-foreground sm:px-4">
          <span>
            Visits and page views appear for visitors who allow analytics cookies; sign-ups, purchases and runs appear for everyone. City comes from the network and can be approximate.
          </span>
          {data?.hasMore && limit < MAX && (
            <button type="button" onClick={() => setLimit((l) => Math.min(MAX, l + PAGE))} disabled={isFetching} className="rounded-md border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted disabled:opacity-60">
              {isFetching ? 'Loading…' : 'Show older'}
            </button>
          )}
        </footer>
      </Panel>
    </div>
  )
}

function Stat({ label, value, sub, icon }: { label: string; value: string; sub: string; icon: ReactNode }) {
  return (
    <div className="min-w-0 rounded-xl border bg-card p-3 shadow-sm sm:p-4">
      <div className="flex items-center justify-between gap-2 text-xs font-medium text-muted-foreground">
        <span className="truncate">{label}</span>
        {icon}
      </div>
      <div className="mt-1.5 text-xl font-semibold tabular-nums sm:text-2xl">{value}</div>
      <div className="truncate text-[11px] text-muted-foreground" title={sub}>{sub}</div>
    </div>
  )
}

function FeedRow({ item, now, tz, fresh, onOpen }: { item: AdminLiveFeedItem; now: number; tz: string; fresh: boolean; onOpen: () => void }) {
  const tone = TONE[item.tone]
  const Icon = tone.icon
  const place = placeLabel(item.place)
  const DeviceIcon = item.device ? DEVICE_ICON[item.device] : undefined
  const isGuest = item.actor.type === 'guest'
  const who = isGuest ? (item.place.city ? `Visitor from ${item.place.city}` : place ? `Visitor from ${place}` : 'A visitor') : item.actor.name ?? 'A deleted user'
  const span = item.count > 1 && item.firstTs !== item.ts ? ` (first ${exact(item.firstTs, tz)})` : ''

  return (
    <li className={cn('flex items-start gap-3 px-3 py-3 transition-colors duration-1000 sm:px-4', fresh ? 'bg-primary/[0.06]' : 'hover:bg-muted/40')}>
      <span className={cn('mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg', tone.className)} aria-hidden>
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="whitespace-normal text-sm leading-snug [overflow-wrap:anywhere]">
          <button type="button" onClick={onOpen} className="font-semibold hover:text-primary hover:underline focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" title="Open their activity">
            {who}
          </button>
          {item.actor.newUser && <span className="ml-1.5 rounded bg-indigo-500/10 px-1 py-px align-middle text-[10px] font-semibold uppercase text-indigo-600 dark:text-indigo-400">New</span>}
          {item.actor.staff && <span className="ml-1.5 rounded bg-muted px-1 py-px align-middle text-[10px] font-semibold uppercase text-muted-foreground">Staff</span>}{' '}
          <span className={cn(item.outcome === 'fail' && 'text-red-600 dark:text-red-400')}>{item.action}</span>
          {item.path && (
            <>
              {' '}
              <code className="rounded bg-muted px-1 py-px text-[12px]">{item.path}</code>
            </>
          )}
          {item.target && (
            <>
              {' · '}
              {item.target.href ? (
                <Link href={item.target.href} className="font-medium hover:text-primary hover:underline" target="_blank">
                  {item.target.title}
                </Link>
              ) : (
                <span className="font-medium">{item.target.title}</span>
              )}
            </>
          )}
          {item.details.length > 0 && <span className="text-muted-foreground"> · {item.details.join(' · ')}</span>}
        </p>
        {(place || DeviceIcon) && (
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 whitespace-normal text-xs text-muted-foreground">
            {place && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3 w-3" aria-hidden />
                {place}
              </span>
            )}
            {DeviceIcon && (
              <span className="inline-flex items-center gap-1 capitalize">
                <DeviceIcon className="h-3 w-3" aria-hidden />
                {item.device === 'app' ? 'Mobile app' : item.device}
              </span>
            )}
          </p>
        )}
      </div>
      <time dateTime={item.ts} title={`${exact(item.ts, tz)}${span}`} className="shrink-0 whitespace-nowrap pt-0.5 text-xs text-muted-foreground" suppressHydrationWarning>
        {ago(item.ts, now)}
      </time>
    </li>
  )
}
