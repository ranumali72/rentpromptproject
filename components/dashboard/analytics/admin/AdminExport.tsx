'use client'

import { useMemo, useState } from 'react'
import { Download, Loader2 } from 'lucide-react'
import { saveAs } from 'file-saver'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'

const API_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL

const DATASETS: { id: string; label: string; hint: string }[] = [
  { id: 'summary', label: 'Summary', hint: 'Headline metrics for the window' },
  { id: 'daily', label: 'Daily series', hint: 'Zero-filled day-by-day totals' },
  { id: 'signups', label: 'Signups', hint: 'One row per new user' },
  { id: 'referrals', label: 'Referral earnings', hint: 'Referral reward credits' },
  { id: 'orders', label: 'Orders', hint: 'All orders created in the window' },
  { id: 'transactions', label: 'Transactions', hint: 'Coin credits and debits' },
  { id: 'payouts', label: 'Payouts', hint: 'Payout requests (no bank details)' },
  { id: 'coupons', label: 'Coupon redemptions', hint: 'Paid orders that used a coupon' },
  { id: 'products', label: 'Products', hint: 'Products created in the window' },
  { id: 'apps', label: 'AI apps', hint: 'Apps created in the window' },
  { id: 'prompts', label: 'Prompts', hint: 'Prompts created in the window' },
  { id: 'blogs', label: 'Blogs', hint: 'Blogs created in the window' },
  { id: 'courses', label: 'Courses', hint: 'Courses created in the window' },
  { id: 'workshops', label: 'Workshops', hint: 'Workshops created in the window' },
  { id: 'models', label: 'AI models', hint: 'Models added in the window' },
  { id: 'bounties', label: 'Bounties', hint: 'Bounties created in the window' },
  { id: 'community_posts', label: 'Community posts', hint: 'Battle and remix generations' },
  { id: 'community_rewards', label: 'Community rewards', hint: 'Battle, remix, bounty and game reward credits' },
  { id: 'inquiries', label: 'Inquiries', hint: 'Contact Us messages in the window' },
  { id: 'searches', label: 'Top searches', hint: 'Each search term with its count' },
  { id: 'announcements', label: 'Site announcements', hint: 'Per-announcement daily views, clicks, dismissals (UTC days)' },
  { id: 'consent', label: 'Cookie consent', hint: 'Consent records' },
]

/**
 * Which datasets belong to each tab (ids from DATASETS), in display order, and what is ticked by default.
 * Each list mirrors the panels on that tab, so "Export" on a tab gives you the full data behind it.
 */
const SECTION_DATASETS: Record<string, { ids: string[]; defaults: string[] }> = {
  overview: {
    ids: ['summary', 'daily', 'signups', 'orders', 'transactions', 'payouts', 'coupons', 'inquiries', 'searches', 'announcements', 'consent'],
    defaults: ['summary', 'daily'],
  },
  revenue: { ids: ['summary', 'daily', 'orders', 'transactions', 'payouts', 'coupons'], defaults: ['summary', 'daily'] },
  transactions: { ids: ['summary', 'transactions'], defaults: ['transactions'] },
  growth: { ids: ['summary', 'daily', 'signups', 'referrals', 'consent'], defaults: ['summary', 'signups'] },
  content: {
    ids: ['summary', 'products', 'apps', 'prompts', 'blogs', 'courses', 'workshops', 'models', 'bounties', 'orders', 'transactions'],
    defaults: ['summary', 'products', 'apps', 'prompts'],
  },
  community: {
    ids: ['summary', 'community_posts', 'community_rewards', 'bounties', 'transactions'],
    defaults: ['summary', 'community_posts', 'bounties'],
  },
  operations: { ids: ['summary', 'inquiries', 'searches', 'announcements', 'consent'], defaults: ['summary', 'inquiries', 'searches'] },
}
const forSection = (section?: string) => SECTION_DATASETS[section ?? ''] ?? SECTION_DATASETS.overview

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const fmtKey = (k: string) => {
  const [y, m, d] = k.split('-').map(Number)
  return `${d} ${MONTHS[m - 1]} ${y}`
}

const dayKeyInTz = (d: Date, tz: string) => {
  try {
    return new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d)
  } catch {
    return d.toISOString().slice(0, 10)
  }
}

const addDays = (key: string, delta: number) => {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d + delta)).toISOString().slice(0, 10)
}

/** Exact human description of the window the backend will export. */
function describeWindow(range: string, from: string | undefined, to: string | undefined, tz: string): string {
  if (range === 'all') return `All time · ${tz}`
  if (range === '24h') return `Last 24 hours (rolling) · ${tz}`
  if (range === 'custom' && from && to) {
    return `${fmtKey(from)} – ${fmtKey(to)} · ${tz}, 00:00–24:00`
  }
  const n = parseInt(range.replace('d', ''), 10)
  if (!isNaN(n) && n > 0) {
    const today = dayKeyInTz(new Date(), tz)
    return `${fmtKey(addDays(today, -(n - 1)))} – ${fmtKey(today)} · ${tz}, 00:00–24:00 (today until now)`
  }
  return `All time · ${tz}`
}

const filenameFrom = (res: Response, fallback: string) => {
  const m = /filename="?([^";]+)"?/i.exec(res.headers.get('Content-Disposition') || '')
  return m?.[1] || fallback
}

export function AdminExport({
  range,
  from,
  to,
  tz,
  section,
}: {
  range: string
  from?: string
  to?: string
  tz: string
  /** Active analytics tab; limits the dialog to the datasets that belong to it. */
  section?: string
}) {
  const [open, setOpen] = useState(false)
  const available = useMemo(() => DATASETS.filter((d) => forSection(section).ids.includes(d.id)), [section])
  const [selected, setSelected] = useState<string[]>(() => forSection(section).defaults)
  // Switching tab re-applies that tab's defaults (adjusting state during render, not in an effect).
  const [seenSection, setSeenSection] = useState(section)
  if (section !== seenSection) {
    setSeenSection(section)
    setSelected(forSection(section).defaults)
  }
  const [format, setFormat] = useState<'csv' | 'json'>('csv')
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState('')

  const windowText = useMemo(() => describeWindow(range, from, to, tz), [range, from, to, tz])

  const toggle = (id: string, on: boolean) =>
    setSelected((s) => (on ? (s.includes(id) ? s : [...s, id]) : s.filter((x) => x !== id)))

  const run = async () => {
    if (!selected.length || busy) return
    setBusy(true)
    const truncatedSets: string[] = []
    let done = 0
    const order = available.map((d) => d.id).filter((id) => selected.includes(id))
    for (const dataset of order) {
      setProgress(`Exporting ${dataset} (${done + 1}/${order.length})…`)
      try {
        const qs = new URLSearchParams({ dataset, format, range, tz })
        if (range === 'custom' && from && to) {
          qs.set('from', from)
          qs.set('to', to)
        }
        const res = await fetch(`${API_URL}/api/analytics/admin/export?${qs.toString()}`, {
          credentials: 'include',
        })
        if (!res.ok) {
          let msg = `HTTP ${res.status}`
          try {
            msg = (await res.json())?.error || msg
          } catch {}
          throw new Error(msg)
        }
        const blob = await res.blob()
        saveAs(blob, filenameFrom(res, `rentprompts_${dataset}.${format}`))
        if (res.headers.get('X-Export-Truncated') === 'true') truncatedSets.push(dataset)
        done++
      } catch (e: any) {
        toast.error(`Export of "${dataset}" failed: ${e?.message || 'unknown error'}`)
      }
    }
    setBusy(false)
    setProgress('')
    if (done) toast.success(`Exported ${done} of ${order.length} dataset${order.length > 1 ? 's' : ''}`)
    if (truncatedSets.length) {
      toast.warning(
        `Truncated at the 100,000-row limit: ${truncatedSets.join(', ')}. Narrow the date range for a complete export.`,
        { duration: 12000 },
      )
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !busy && setOpen(o)}>
      <DialogTrigger asChild>
        <Button variant="outline" className="h-9 gap-2 rounded-lg px-3 text-sm font-medium">
          <Download className="h-4 w-4" />
          Export
        </Button>
      </DialogTrigger>
      {/* Bounded column: header + footer stay put, only the dataset list scrolls, so the dialog never outgrows the screen. */}
      <DialogContent className="flex max-h-[90dvh] w-[calc(100%-2rem)] max-w-xl flex-col gap-3 overflow-hidden p-5">
        <DialogHeader className="shrink-0 pr-8 text-left">
          <DialogTitle>Export analytics</DialogTitle>
          <DialogDescription className="text-xs leading-relaxed sm:text-sm">
            Exact window: <span className="font-medium text-foreground">{windowText}</span>
          </DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-y-auto pr-1">
          <div className="grid gap-2 sm:grid-cols-2">
            {available.map((d) => (
              <label
                key={d.id}
                className={`flex cursor-pointer items-start gap-2.5 rounded-lg border p-2.5 transition-colors hover:bg-muted/50 ${selected.includes(d.id) ? 'border-primary/50 bg-primary/5' : ''}`}
              >
                <Checkbox
                  checked={selected.includes(d.id)}
                  onCheckedChange={(v) => toggle(d.id, v === true)}
                  disabled={busy}
                  className="mt-0.5 shrink-0"
                />
                <span className="min-w-0 text-sm">
                  <span className="block font-medium leading-tight">{d.label}</span>
                  <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">{d.hint}</span>
                </span>
              </label>
            ))}
          </div>
        </div>

        <div className="shrink-0 space-y-3 border-t pt-3">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-muted-foreground">Format</span>
            {(['csv', 'json'] as const).map((f) => (
              <Button
                key={f}
                type="button"
                size="sm"
                variant={format === f ? 'default' : 'outline'}
                onClick={() => setFormat(f)}
                disabled={busy}
                className="h-8 rounded-full px-4"
              >
                {f.toUpperCase()}
              </Button>
            ))}
            <span className="ml-auto text-xs text-muted-foreground">{selected.length} of {available.length} selected</span>
          </div>
          <p className="text-xs text-muted-foreground">
            Each dataset downloads as its own file. JSON includes window metadata; CSV is data only.
          </p>
          <Button onClick={run} disabled={busy || !selected.length} className="h-10 w-full gap-2">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            {busy ? progress || 'Exporting…' : `Download ${selected.length} file${selected.length === 1 ? '' : 's'}`}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default AdminExport
