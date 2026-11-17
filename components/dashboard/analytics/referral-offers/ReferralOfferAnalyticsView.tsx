'use client'

import { Fragment, useMemo, useState } from 'react'
import { ChevronDown, ChevronRight, Coins, Download, Gift, Info, Search, ShoppingCart, TrendingUp, Users } from 'lucide-react'
import {
  dayInTz,
  useAdminReferralOffers,
  useAnalyticsFilter,
  type ReferralOfferRow,
  type ReferralOfferStatus,
} from '@/app/hooks/use-analytics'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { downloadCsv, toCsv } from '@/lib/csv'

/**
 * Admin report for partner referral offers (backend: GET /api/analytics/admin/referral-offers).
 * Per offer: what it cost in the selected period, lifetime/budget usage, and what the users it brought in went on to do.
 */

const STATUS_LABEL: Record<ReferralOfferStatus, string> = {
  live: 'Live',
  scheduled: 'Scheduled',
  paused: 'Paused',
  ended: 'Ended',
  used_up: 'Used up',
}

const STATUS_STYLES: Record<ReferralOfferStatus, string> = {
  live: 'bg-emerald-500/15 text-emerald-600 border-emerald-500/25',
  scheduled: 'bg-blue-500/15 text-blue-600 border-blue-500/25',
  paused: 'bg-amber-500/15 text-amber-600 border-amber-500/25',
  ended: 'bg-muted text-muted-foreground border-border',
  used_up: 'bg-red-500/15 text-red-500 border-red-500/25',
}

const num = (n: number | null | undefined) => (n ?? 0).toLocaleString()
const inr = (n: number | null | undefined) => `₹${(n ?? 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}`
const day = (iso: string | null, tz: string) => {
  if (!iso) return '—'
  try {
    return new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: tz })
  } catch {
    return '—'
  }
}

function matches(o: ReferralOfferRow, q: string) {
  if (!q) return true
  const s = q.toLowerCase()
  return [o.name, o.partner.name, o.partner.email, o.partner.referralCode, o.partnerType].some((v) =>
    String(v || '').toLowerCase().includes(s),
  )
}

export function ReferralOfferAnalyticsView() {
  const { tz } = useAnalyticsFilter()
  const { data, isPending, isError } = useAdminReferralOffers()
  const [search, setSearch] = useState('')
  const [expanded, setExpanded] = useState<Set<string>>(new Set())

  const rows = useMemo(() => (data?.offers ?? []).filter((o) => matches(o, search)), [data, search])
  const s = data?.summary

  const toggle = (id: string) =>
    setExpanded((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })

  const cards = [
    { icon: Gift, label: 'Live offers', value: s ? `${num(s.liveOffers)} / ${num(s.offers)}` : '—', color: 'text-emerald-600' },
    { icon: Users, label: 'New users paid', value: num(s?.newUsers), color: 'text-blue-500' },
    { icon: Coins, label: 'Joules given', value: num(s?.totalJoules), sub: s ? `${num(s.refereeJoules)} to users · ${num(s.partnerJoules)} to partners` : '', color: 'text-amber-500' },
    { icon: ShoppingCart, label: 'Became buyers', value: s ? `${num(s.purchasers)} (${s.conversionPct}%)` : '—', color: 'text-purple-500' },
    { icon: TrendingUp, label: 'Revenue from them', value: inr(s?.revenueInr), sub: s ? `${num(s.joulesBought)} Joules paid for (bonus excluded)` : '', color: 'text-green-600' },
  ]

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
        {cards.map(({ icon: Icon, label, value, sub, color }) => (
          <div key={label} className="rounded-xl border bg-card p-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Icon className={`w-4 h-4 ${color}`} aria-hidden /> {label}
            </div>
            {isPending ? (
              <div className="mt-2 h-7 w-20 rounded bg-muted animate-pulse" />
            ) : (
              <>
                <div className={`mt-2 text-xl font-bold ${color}`}>{value}</div>
                {sub ? <div className="mt-0.5 text-[11px] text-muted-foreground">{sub}</div> : null}
              </>
            )}
          </div>
        ))}
      </div>

      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-lg font-semibold">Referral offers</h3>
          <p className="text-sm text-muted-foreground">
            Extra benefits on partner referral codes: what each offer cost in the selected period and what the users it brought in
            went on to do. Click a row for details.
          </p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" aria-hidden />
          <Input
            placeholder="Search offer / partner / code…"
            className="pl-9 h-9 text-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search referral offers"
          />
        </div>
      </div>

      <div className="rounded-xl border bg-card shadow-sm overflow-x-auto">
        <table className="w-full text-sm text-left align-middle min-w-[960px]">
          <thead className="bg-muted/50 text-[10px] uppercase text-muted-foreground tracking-wide">
            <tr>
              <th className="px-4 py-3 font-medium w-[240px]">Offer / partner</th>
              <th className="px-4 py-3 font-medium text-center">Status</th>
              <th className="px-4 py-3 font-medium text-center">Reward</th>
              <th className="px-4 py-3 font-medium text-center">New users</th>
              <th className="px-4 py-3 font-medium text-center">Joules given</th>
              <th className="px-4 py-3 font-medium text-center">Became buyers</th>
              <th className="px-4 py-3 font-medium text-center">Revenue</th>
              <th className="px-4 py-3 font-medium text-center">Budget / spots</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {isPending ? (
              Array.from({ length: 4 }).map((_, i) => (
                <tr key={i}>
                  <td className="px-4 py-3" colSpan={8}>
                    <div className="h-5 w-full bg-muted rounded animate-pulse" />
                  </td>
                </tr>
              ))
            ) : isError ? (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-red-500">
                  Could not load the referral offers report. Try again.
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-12 text-center text-muted-foreground">
                  <p className="font-medium">{search ? 'No offers match your search' : 'No referral offers yet'}</p>
                  {!search && <p className="text-xs mt-1">Create one in the admin panel under Referral Offers.</p>}
                </td>
              </tr>
            ) : (
              rows.map((o) => {
                const open = expanded.has(o.id)
                return (
                  <Fragment key={o.id}>
                    <tr className="cursor-pointer transition-colors hover:bg-muted/40" onClick={() => toggle(o.id)} aria-expanded={open}>
                      <td className="px-4 py-3">
                        <div className="flex items-start gap-2">
                          {open ? <ChevronDown className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /> : <ChevronRight className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />}
                          <div className="min-w-0">
                            <p className="font-medium truncate">{o.name}</p>
                            <p className="text-xs text-muted-foreground truncate">
                              {o.partner.name}
                              {o.partner.referralCode ? <span className="font-mono"> · {o.partner.referralCode}</span> : null}
                              {o.partnerType ? <span className="capitalize"> · {o.partnerType}</span> : null}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${STATUS_STYLES[o.status]}`}>
                          {STATUS_LABEL[o.status]}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center text-xs">
                        {o.rewards.referee > 0 && <div>User: {o.rewards.referee} J</div>}
                        {o.rewards.referrer > 0 && <div className="text-muted-foreground">Partner: {o.rewards.referrer} J</div>}
                      </td>
                      <td className="px-4 py-3 text-center font-semibold text-blue-600">{num(o.period.newUsers)}</td>
                      <td className="px-4 py-3 text-center font-semibold text-amber-600">{num(o.period.totalJoules)}</td>
                      <td className="px-4 py-3 text-center">
                        <span className="font-semibold text-purple-600">{num(o.outcomes.purchasers)}</span>
                        <span className="text-xs text-muted-foreground"> ({o.outcomes.conversionPct}%)</span>
                      </td>
                      <td className="px-4 py-3 text-center font-semibold text-green-600">{inr(o.outcomes.revenueInr)}</td>
                      <td className="px-4 py-3 text-center text-xs">
                        {o.limits.budgetJoules !== null ? <div>{o.limits.budgetUsedPct}% of {num(o.limits.budgetJoules)} J</div> : <div className="text-muted-foreground">No budget</div>}
                        <div className="text-muted-foreground">{o.limits.remaining !== null ? `${num(o.limits.remaining)} spots left` : 'No user limit'}</div>
                      </td>
                    </tr>
                    {open && (
                      <tr className="bg-muted/20">
                        <td colSpan={8} className="px-6 py-4">
                          <div className="grid gap-4 sm:grid-cols-3 text-xs">
                            <dl className="space-y-1.5">
                              <dt className="font-semibold text-foreground">Cost in this period</dt>
                              <dd className="flex justify-between"><span className="text-muted-foreground">To new users</span><span>{num(o.period.refereeJoules)} J</span></dd>
                              <dd className="flex justify-between"><span className="text-muted-foreground">To partner</span><span>{num(o.period.partnerJoules)} J</span></dd>
                              <dd className="flex justify-between"><span className="text-muted-foreground">Last paid</span><span>{day(o.period.lastPaidAt, tz)}</span></dd>
                            </dl>
                            <dl className="space-y-1.5">
                              <dt className="font-semibold text-foreground">Lifetime</dt>
                              <dd className="flex justify-between"><span className="text-muted-foreground">New users paid</span><span>{num(o.lifetime.newUsers)}</span></dd>
                              <dd className="flex justify-between"><span className="text-muted-foreground">Joules paid</span><span>{num(o.lifetime.joulesPaid)} J</span></dd>
                              <dd className="flex justify-between"><span className="text-muted-foreground">Dates</span><span>{day(o.startsAt, tz)} → {o.endsAt ? day(o.endsAt, tz) : 'no end'}</span></dd>
                            </dl>
                            <dl className="space-y-1.5">
                              <dt className="font-semibold text-foreground">What these users did</dt>
                              <dd className="flex justify-between"><span className="text-muted-foreground">Orders</span><span>{num(o.outcomes.orders)}</span></dd>
                              <dd className="flex justify-between"><span className="text-muted-foreground" title="Joules paid for after redeeming; bonus / coupon Joules excluded">Joules bought (paid)</span><span>{num(o.outcomes.joulesBought)} J</span></dd>
                              <dd className="flex justify-between"><span className="text-muted-foreground" title="Users who spent more than the offer gave them, and the Joules spent after redeeming">Spent beyond the offer</span><span>{num(o.outcomes.spenders)} users · {num(o.outcomes.joulesSpent)} J</span></dd>
                              <dd className="flex justify-between">
                                <span className="text-muted-foreground">Joules given per Joule bought</span>
                                <span>{o.outcomes.costPerJouleBought ?? '—'}</span>
                              </dd>
                            </dl>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {data?.dataNotes?.length ? (
        <div className="flex gap-2 rounded-lg border bg-muted/20 p-3 text-xs text-muted-foreground">
          <Info className="h-4 w-4 shrink-0 mt-0.5" aria-hidden />
          <ul className="space-y-1">
            {data.dataNotes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  )
}

export function ReferralOfferExportButton() {
  const { range, from, to, tz } = useAnalyticsFilter()
  const { data } = useAdminReferralOffers()
  const rows = data?.offers ?? []
  const onExport = () => {
    const headers = [
      'Offer', 'Status', 'Partner', 'Partner email', 'Referral code', 'Partner type', 'Starts', 'Ends',
      'User reward (J)', 'Partner reward (J)', 'New users (period)', 'Joules to users (period)', 'Joules to partner (period)',
      'Joules given (period)', 'New users (lifetime)', 'Joules paid (lifetime)', 'Budget (J)', 'Budget used %', 'Spots left',
      'Became buyers', 'Conversion %', 'Orders', 'Revenue (INR)', 'Joules bought (paid)', 'Users who spent beyond the offer', 'Joules spent after redeeming',
      'Joules given per Joule bought',
    ]
    const csvRows = rows.map((o) => [
      o.name, STATUS_LABEL[o.status], o.partner.name, o.partner.email ?? '', o.partner.referralCode ?? '', o.partnerType ?? '',
      o.startsAt ?? '', o.endsAt ?? '', o.rewards.referee, o.rewards.referrer, o.period.newUsers, o.period.refereeJoules,
      o.period.partnerJoules, o.period.totalJoules, o.lifetime.newUsers, o.lifetime.joulesPaid, o.limits.budgetJoules ?? '',
      o.limits.budgetUsedPct ?? '', o.limits.remaining ?? '', o.outcomes.purchasers, o.outcomes.conversionPct, o.outcomes.orders,
      o.outcomes.revenueInr, o.outcomes.joulesBought, o.outcomes.spenders, o.outcomes.joulesSpent, o.outcomes.costPerJouleBought ?? '',
    ])
    const slug = range === 'custom' && from && to ? `${from}_to_${to}` : range
    downloadCsv(`referral_offers_${slug}_${dayInTz(new Date(), tz)}.csv`, toCsv(headers, csvRows))
  }
  return (
    <Button
      variant="outline"
      onClick={onExport}
      disabled={!rows.length}
      className="flex items-center gap-2 h-12 bg-card text-base font-medium border border-border/50 hover:bg-muted/50 transition-colors"
    >
      <Download className="w-4 h-4" aria-hidden /> Export CSV
    </Button>
  )
}
