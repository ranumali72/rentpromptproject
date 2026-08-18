'use client'
import React, { useEffect, useState, useCallback, useMemo } from 'react'
import Link from 'next/link'
import {
  Pencil, Trash, Eye, Plus, Search, Gift, Users, CalendarDays,
  Tag, ArrowUpRight, X, ListFilter, TrendingUp, CheckCircle2,
  Clock, BarChart2,
} from 'lucide-react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import ConfirmationModal from '@/components/ui/dashboard/confirmdelete'
import InfiniteScrollList from '@/components/ui/dashboard/InfiniteScrollList'
import { joulesAsUSD } from '@/lib/utils/joulesAsUSD'
import { richTextToPlainText } from '@/lib/utils/richText'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'

// ─── Types ────────────────────────────────────────────────────────────────────
// No `token` prop by design: the payload-token cookie is httpOnly, and handing it to a client
// component serialises a full-privilege session JWT into the page HTML (self.__next_f) where
// any XSS or third-party script can read it. Every request below sends the cookie itself via
// credentials:'include' instead.
interface BountyListProps {
  initialBounty?: any[]
  totalDocs?: number
  userId: string
  title?: string
  limit: number
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function stripMarkdown(text: string): string {
  if (!text) return ''
  return text
    .replace(/#{1,6}\s/g, '').replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1').replace(/__(.*?)__/g, '$1')
    .replace(/_(.*?)_/g, '$1').replace(/`{1,3}(.*?)`{1,3}/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[-*+]\s/g, '')
    .replace(/\n{2,}/g, ' ').replace(/\n/g, ' ').trim()
}

function timeAgoFromDate(dateStr: string): string {
  const now = new Date(), created = new Date(dateStr)
  const ms = now.getTime() - created.getTime()
  const m = Math.floor(ms / 60000), h = Math.floor(ms / 3600000)
  const d = Math.floor(ms / 86400000), w = Math.floor(d / 7), mo = Math.floor(d / 30)
  if (m < 1) return 'Just now'
  if (m < 60) return `${m}m ago`
  if (h < 24) return `${h}h ago`
  if (d === 1) return 'Yesterday'
  if (d < 7) return `${d}d ago`
  if (w < 5) return `${w}w ago`
  if (mo < 12) return `${mo}mo ago`
  return created.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
}

function formatDeadline(dateStr?: string): string {
  if (!dateStr) return ''
  const d = new Date(dateStr), now = new Date()
  const days = Math.ceil((d.getTime() - now.getTime()) / 86400000)
  if (days < 0) return 'Expired'
  if (days === 0) return 'Today'
  if (days === 1) return 'Tomorrow'
  if (days < 7) return `${days}d left`
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

// ─── Status Config ────────────────────────────────────────────────────────────
const STATUS_CONFIG: Record<string, { label: string; badge: string; bar: string }> = {
  pending:   { label: 'Draft',    badge: 'bg-muted/80 text-muted-foreground border border-border',                   bar: 'bg-muted-foreground/30' },
  approved:  { label: 'Live',     badge: 'bg-status-info/15 text-status-info border border-status-info/30 shadow-sm shadow-status-info/20',          bar: 'bg-status-info' },
  completed: { label: 'Completed', badge: 'bg-status-success/15 text-status-success border border-status-success/30 shadow-sm shadow-status-success/20', bar: 'bg-status-success' },
  denied:    { label: 'Rejected', badge: 'bg-status-danger/15 text-status-danger border border-status-danger/30 shadow-sm shadow-status-danger/20',   bar: 'bg-status-danger' },
  expired:   { label: 'Expired',  badge: 'bg-muted/60 text-muted-foreground/70 border border-border/60',            bar: 'bg-muted-foreground/20' },
  suspended: { label: 'Suspended', badge: 'bg-status-danger/15 text-status-danger border border-status-danger/30 shadow-sm shadow-status-danger/20',  bar: 'bg-status-danger' },
  // Card-badge only (see getCardStatus) — same amber treatment BountyCard.tsx uses on the
  // public listing, so a creator doesn't see "Live" here for a bounty that reads "In
  // Progress" everywhere else.
  in_progress: { label: 'In Progress', badge: 'bg-status-warning/15 text-status-warning border border-status-warning/30 shadow-sm shadow-status-warning/20', bar: 'bg-status-warning' },
}
// The backend's corrected lifecycle stage (computeEffectiveBountyState) uses a different
// vocabulary than this file's legacy 5 buckets — map it down so a refund-halted or
// nobody-ever-hired bounty reads as "Expired" here instead of a stale "Live". in_progress
// stays folded into 'approved' here (stats/filter still mean "still open to applicants" —
// a bounty with one milestone already underway can still have open slots up to its
// applicant limit, so it must keep counting as Live for those) — getCardStatus below is
// the one place that un-folds it, for the per-card badge only.
const EFFECTIVE_TO_LEGACY: Record<string, string> = {
  in_review: 'pending', rejected: 'denied', open: 'approved', in_progress: 'approved',
  closed_no_hire: 'expired', completed: 'completed', suspended: 'suspended',
}
function effectiveOrRawStatus(b: { status?: string; effectiveStatus?: string }): string {
  return (b.effectiveStatus && EFFECTIVE_TO_LEGACY[b.effectiveStatus]) || b.status || ''
}
function getStatus(s: string) {
  return STATUS_CONFIG[s?.toLowerCase()] ?? {
    label: s ? s[0].toUpperCase() + s.slice(1) : '—',
    badge: 'bg-muted text-muted-foreground border border-border',
    bar: 'bg-muted-foreground/20',
  }
}
// Per-card badge: shows the finer-grained "In Progress" state distinctly, while stats and
// the status filter above keep treating it as Live (see the comment on EFFECTIVE_TO_LEGACY).
function getCardStatus(b: { status?: string; effectiveStatus?: string }) {
  if (b.effectiveStatus === 'in_progress') return STATUS_CONFIG.in_progress
  return getStatus(effectiveOrRawStatus(b))
}

// ─── Stat Cards ───────────────────────────────────────────────────────────────
const STAT_ICONS = [BarChart2, Clock, TrendingUp, CheckCircle2]
const STAT_COLORS = ['text-primary', 'text-muted-foreground', 'text-primary', 'text-secondary-foreground']

const BountyStats = React.memo(({ bounties, totalDocs }: { bounties: any[]; totalDocs: number }) => {
  const { live, draft, closed, totalReward } = useMemo(() => ({
    live:        bounties.filter(b => effectiveOrRawStatus(b) === 'approved').length,
    draft:       bounties.filter(b => effectiveOrRawStatus(b) === 'pending').length,
    closed:      bounties.filter(b => effectiveOrRawStatus(b) === 'completed').length,
    totalReward: bounties.reduce((s, b) => s + (b.estimatedPrice || 0), 0),
  }), [bounties])

  const cards = [
    { label: 'Total Bounties', value: totalDocs,  sub: 'All time' },
    { label: 'Drafts',         value: draft,       sub: 'Awaiting approval' },
    { label: 'Live',           value: live,        sub: 'Open for applicants' },
    { label: 'Completed',      value: closed,      sub: 'Successfully closed' },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {cards.map((c, i) => {
        const Icon = STAT_ICONS[i]
        return (
          <div key={i} className="rounded-2xl border border-border bg-secondary/40 p-5 flex flex-col gap-3 hover:bg-secondary/60 transition-colors">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-muted-foreground tracking-wide uppercase">{c.label}</p>
              <div className="rounded-lg bg-secondary p-1.5">
                <Icon className={`w-3.5 h-3.5 ${STAT_COLORS[i]}`} />
              </div>
            </div>
            <div>
              <p className="text-3xl font-bold text-foreground leading-none">{c.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{c.sub}</p>
            </div>
          </div>
        )
      })}
    </div>
  )
})
BountyStats.displayName = 'BountyStats'

// ─── Toolbar ──────────────────────────────────────────────────────────────────
const BountyToolbar = React.memo(({
  search, setSearch, statusFilter, setStatusFilter, sortBy, setSortBy, total, filtered,
}: {
  search: string; setSearch: (v: string) => void
  statusFilter: string; setStatusFilter: (v: string) => void
  sortBy: string; setSortBy: (v: string) => void
  total: number; filtered: number
}) => {
  const hasActive = search.trim() !== '' || statusFilter !== 'all'

  const clearAll = () => { setSearch(''); setStatusFilter('all') }

  return (
    <div className="space-y-3 mb-6">
      {/* Row: search + filters + CTA */}
      <div className="flex flex-col sm:flex-row gap-2.5">
        {/* Search */}
        <div className="relative flex-1 min-w-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <input
            type="text"
            placeholder="Search by title, description or category…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full h-10 bg-secondary/40 border border-border text-foreground placeholder:text-muted-foreground/60 rounded-xl pl-9 pr-9 text-sm focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary/40 transition-all"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-0.5 rounded"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Filters row */}
        <div className="flex gap-2 flex-shrink-0">
          {/* Status */}
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="h-10 w-[130px] bg-secondary/40 border-border text-sm rounded-xl gap-1.5 focus:ring-primary/25">
              <ListFilter className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Draft</SelectItem>
              <SelectItem value="approved">Live</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="denied">Rejected</SelectItem>
              <SelectItem value="expired">Expired</SelectItem>
              <SelectItem value="suspended">Suspended</SelectItem>
            </SelectContent>
          </Select>

          {/* Sort */}
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="h-10 w-[140px] bg-secondary/40 border-border text-sm rounded-xl focus:ring-primary/25">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest First</SelectItem>
              <SelectItem value="oldest">Oldest First</SelectItem>
              <SelectItem value="reward_high">Reward ↓</SelectItem>
              <SelectItem value="reward_low">Reward ↑</SelectItem>
            </SelectContent>
          </Select>

          {/* Create CTA */}
          <Link href="/dashboard/bounty/create?mode=manual" className="flex-shrink-0">
            <Button className="h-10 gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90 font-semibold px-4 rounded-xl whitespace-nowrap">
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Create Bounty</span>
              <span className="sm:hidden">Create</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Active filter indicator */}
      {hasActive && (
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            Showing <span className="font-semibold text-foreground">{filtered}</span> of{' '}
            <span className="font-semibold text-foreground">{total}</span> bounties
          </span>
          <button
            onClick={clearAll}
            className="flex items-center gap-1 text-primary hover:text-primary/80 font-medium transition-colors"
          >
            <X className="w-3 h-3" /> Clear filters
          </button>
        </div>
      )}
    </div>
  )
})
BountyToolbar.displayName = 'BountyToolbar'

// ─── Skeleton ─────────────────────────────────────────────────────────────────
const BountySkeleton = () => (
  <div className="space-y-4">
    {[1, 2, 3].map(i => (
      <div key={i} className="rounded-2xl border border-border bg-secondary/30 overflow-hidden animate-pulse">
        <div className="flex">
          {/* Left accent bar */}
          <div className="w-1 flex-shrink-0 bg-muted-foreground/20 rounded-l-2xl" />
          <div className="flex-1 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex gap-2">
                <div className="h-5 w-14 bg-muted rounded-full" />
                <div className="h-5 w-20 bg-muted rounded-full" />
              </div>
              <div className="h-4 w-16 bg-muted rounded" />
            </div>
            <div className="flex items-center gap-3">
              <div className="h-8 w-28 bg-muted rounded-lg" />
              <div className="h-5 w-16 bg-muted rounded" />
            </div>
            <div className="space-y-2">
              <div className="h-5 w-3/4 bg-muted rounded-lg" />
              <div className="h-4 w-full bg-muted rounded" />
              <div className="h-4 w-5/6 bg-muted rounded" />
            </div>
            <div className="h-px w-full bg-border" />
            <div className="flex items-center justify-between">
              <div className="flex gap-4">
                <div className="h-4 w-24 bg-muted rounded" />
                <div className="h-4 w-20 bg-muted rounded" />
              </div>
              <div className="h-8 w-24 bg-muted rounded-lg" />
            </div>
          </div>
        </div>
      </div>
    ))}
  </div>
)

// ─── Empty State ──────────────────────────────────────────────────────────────
const BountyEmptyState = ({ hasFilters }: { hasFilters: boolean }) => (
  <div className="flex flex-col items-center justify-center gap-5 rounded-2xl border border-dashed border-border bg-secondary/20 py-20 px-6 text-center mt-2">
    <div className="rounded-2xl border border-border bg-secondary/60 p-5">
      <Gift className="w-10 h-10 text-muted-foreground" />
    </div>
    <div className="max-w-sm">
      <p className="text-lg font-semibold text-foreground mb-2">
        {hasFilters ? 'No matching bounties' : 'No bounties yet'}
      </p>
      <p className="text-sm text-muted-foreground leading-relaxed">
        {hasFilters
          ? 'Try adjusting your search or clearing your filters to see all bounties.'
          : 'Post your first bounty to attract AI talent and crowdsource solutions from the global community.'}
      </p>
    </div>
    {!hasFilters && (
      <Link href="/dashboard/bounty/create?mode=manual">
        <Button className="gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90 font-semibold px-6 rounded-xl h-10">
          <Plus className="w-4 h-4" />
          Create Your First Bounty
        </Button>
      </Link>
    )}
  </div>
)

// ─── Bounty Card ──────────────────────────────────────────────────────────────
const BountyCard = React.memo<{
  data: any
  onReviewClick: (review: string) => void
  onDeleteSuccess: () => void
}>(({ data, onReviewClick, onDeleteSuccess }) => {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const cfg     = useMemo(() => getCardStatus(data), [data.status, data.effectiveStatus])
  const timeAgo = useMemo(() => timeAgoFromDate(data.createdAt), [data.createdAt])
  const deadline = useMemo(
    () => formatDeadline(data.completionDate || data.applyExpireDate),
    [data.completionDate, data.applyExpireDate],
  )
  const usd     = useMemo(() => joulesAsUSD(data.estimatedPrice), [data.estimatedPrice])
  const preview = useMemo(() => {
    // Descriptions may be rich-text HTML from the editor, or older plain/markdown text.
    const clean = richTextToPlainText(data.content) || stripMarkdown(data.content || '')
    return clean.length > 200 ? clean.slice(0, 200) + '…' : clean || 'No description provided.'
  }, [data.content])

  const allPhasesReleased =
    Array.isArray(data.phases) && data.phases.length > 0 && data.phases.every((p: any) => p?.status === 'released')
  const canDelete = data.status === 'pending' || data.status === 'denied'
  const canEdit   = data.status !== 'completed' && !allPhasesReleased
  const applicantCount = Array.isArray(data.applicants) ? data.applicants.length : (data.applicants ?? 0)

  const deleteBounty = useCallback(async () => {
    if (!canDelete) { toast.error('Cannot delete an approved or expired bounty'); return }
    setLoading(true)
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties/${data.id}?depth=0`,
        { method: 'DELETE', credentials: 'include', headers: { 'Content-Type': 'application/json' } },
      )
      const result = await res.json()
      if (res.ok) {
        toast.success('Bounty deleted successfully')
        setIsDialogOpen(false)
        onDeleteSuccess()
      } else {
        toast.error(result.errors?.[0]?.message || 'Failed to delete')
      }
    } catch {
      toast.error('Something went wrong')
    } finally {
      setLoading(false)
    }
  }, [data.id, canDelete, onDeleteSuccess])

  const navigate = useCallback((e: React.MouseEvent) => {
    if (!(e.target as HTMLElement).closest('.no-nav')) {
      router.push(`/bounties/${data.slug}`)
    }
  }, [router, data.slug])

  return (
    <article
      className="group relative rounded-2xl border border-border bg-secondary/30 hover:bg-secondary/50 hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5 transition-all duration-200 cursor-pointer overflow-hidden"
      onClick={navigate}
      onMouseEnter={() => router.prefetch(`/bounties/${data.slug}`)}
    >
      {/* Left accent bar */}
      <div className={`absolute left-0 top-0 bottom-0 w-[3px] rounded-l-2xl ${cfg.bar}`} />

      <div className="pl-5 pr-5 pt-5 pb-0">
        {/* ── Row 1: Badge + Time + Menu ── */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`inline-flex items-center h-6 px-2.5 rounded-full text-xs font-semibold tracking-wide ${cfg.badge}`}>
              {cfg.label}
            </span>
            {data.bountyType && (
              <span className="inline-flex items-center gap-1 h-6 px-2.5 rounded-full text-xs bg-primary/5 text-primary border border-primary/15 font-medium">
                <Tag className="w-3 h-3" />
                {data.bountyType}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5 flex-shrink-0 no-nav">
            <span className="text-xs text-muted-foreground/70">{timeAgo}</span>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className="w-7 h-7 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors focus:outline-none focus:ring-2 focus:ring-primary/30"
                  aria-label="Actions"
                >
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
                    <circle cx="8" cy="3" r="1.5" /><circle cx="8" cy="8" r="1.5" /><circle cx="8" cy="13" r="1.5" />
                  </svg>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuItem asChild>
                  <Link href={`/bounties/${data.slug}`} className="flex items-center gap-2 cursor-pointer">
                    <Eye className="w-3.5 h-3.5" /> View Public Page
                  </Link>
                </DropdownMenuItem>
                {canEdit && (
                  <DropdownMenuItem asChild>
                    <Link href={`/dashboard/bounty/create?Id=${data.id}&mode=manual`} className="flex items-center gap-2 cursor-pointer">
                      <Pencil className="w-3.5 h-3.5" /> Edit Bounty
                    </Link>
                  </DropdownMenuItem>
                )}
                {data.adminReview && (
                  <DropdownMenuItem
                    onClick={() => onReviewClick(data.adminReview)}
                    className="flex items-center gap-2 cursor-pointer"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    View Admin Note
                  </DropdownMenuItem>
                )}
                {canDelete && (
                  <DropdownMenuItem
                    onClick={e => { e.preventDefault(); setIsDialogOpen(true) }}
                    className="flex items-center gap-2 text-destructive focus:text-destructive cursor-pointer"
                  >
                    <Trash className="w-3.5 h-3.5" /> Delete Bounty
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* ── Row 2: Reward ── */}
        <div className="flex items-center gap-3 mb-4">
          <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-xl px-3.5 py-2">
            <Image
              src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
              alt="Joules"
              width={18}
              height={18}
              className="w-4.5 h-4.5 flex-shrink-0"
              loading="lazy"
            />
            <span className="text-xl font-extrabold text-white leading-none tabular-nums">
              {(data.estimatedPrice ?? 0).toLocaleString()}
            </span>
            
          </div>
          {usd && (
            <span className="text-sm text-muted-foreground">≈ {usd}</span>
          )}
        </div>

        {/* ── Row 3: Title + Description ── */}
        <div className="mb-4">
          <h3 className="text-base font-bold text-foreground leading-snug line-clamp-2 mb-2 capitalize pr-2">
            {data.title || 'Untitled Bounty'}
          </h3>
          <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">
            {preview}
          </p>
        </div>
      </div>

      {/* ── Divider ── */}
      <div className="mx-5 border-t border-border/60" />

      {/* ── Footer: Meta + Actions ── */}
      <div className="px-5 py-3.5 flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
          <span className="flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 flex-shrink-0" />
            <span>{applicantCount} applicant{applicantCount !== 1 ? 's' : ''}</span>
          </span>
          {deadline && (
            <span className="flex items-center gap-1.5">
              <CalendarDays className="w-3.5 h-3.5 flex-shrink-0" />
              <span>{deadline}</span>
            </span>
          )}
          {data.applicantsLimit && (
            <span className="flex items-center gap-1.5 text-muted-foreground/60">
              <span>Limit: {data.applicantsLimit}</span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 no-nav">
          {data.status === 'pending' ? (
            <Link
              href={`/dashboard/bounty/create?Id=${data.id}&mode=manual`}
              onClick={e => e.stopPropagation()}
              className="inline-flex items-center gap-1.5 text-xs font-semibold bg-primary text-primary-foreground hover:bg-primary/90 px-4 py-2 rounded-xl transition-colors"
            >
              <Pencil className="w-3 h-3" />
              Edit & Publish
            </Link>
          ) : canEdit ? (
            <div className="flex items-center gap-2">
              <Link
                href={`/dashboard/bounty/create?Id=${data.id}&mode=manual`}
                onClick={e => e.stopPropagation()}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground border border-border hover:border-border/80 px-3.5 py-2 rounded-xl transition-colors"
              >
                <Pencil className="w-3 h-3" />
                Edit
              </Link>
              <Link
                href={`/bounties/${data.slug}`}
                onClick={e => e.stopPropagation()}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-primary border border-border hover:border-primary/30 px-3.5 py-2 rounded-xl transition-colors"
              >
                <ArrowUpRight className="w-3 h-3" />
                View
              </Link>
            </div>
          ) : (
            <Link
              href={`/bounties/${data.slug}`}
              onClick={e => e.stopPropagation()}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-primary border border-border hover:border-primary/30 px-3.5 py-2 rounded-xl transition-colors"
            >
              <ArrowUpRight className="w-3 h-3" />
              View Bounty
            </Link>
          )}
        </div>
      </div>

      <ConfirmationModal
        component="bountyForm"
        loading={loading}
        isOpen={isDialogOpen}
        onConfirm={deleteBounty}
        onCancel={() => setIsDialogOpen(false)}
        title="Delete Bounty"
        message="Are you sure you want to delete this bounty? This action cannot be undone."
      />
    </article>
  )
})
BountyCard.displayName = 'BountyCard'

// ─── Main List ────────────────────────────────────────────────────────────────
const BountyList: React.FC<BountyListProps> = ({
  initialBounty = [],
  totalDocs = 0,
  userId,
  limit,
}) => {
  const [bountyData, setBountyData]     = useState(initialBounty)
  const [totalItems, setTotalItems]     = useState(totalDocs)
  const [adminReview, setAdminReview]   = useState<string | null>(null)
  const [loadingInitial, setLoading]    = useState(!initialBounty.length)
  const [search, setSearch]             = useState('')
  const [statusFilter, setStatus]       = useState('all')
  const [sortBy, setSort]               = useState('newest')
  const router                          = useRouter()
  const searchParams                    = useSearchParams()
  const isUpdated                       = searchParams?.get('updated') === 'true'

  const fetchBounties = useCallback(async (page: number) => {
    try {
      const ctrl = new AbortController()
      const tid  = setTimeout(() => ctrl.abort(), 10000)
      if (page === 1) setLoading(true)
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties/my-bounties?limit=${limit}&page=${page}&depth=0`,
        // The httpOnly payload-token cookie authenticates this by itself — no Authorization
        // header, so the session JWT never has to reach client-side JS at all.
        { method: 'GET', credentials: 'include', signal: ctrl.signal },
      )
      clearTimeout(tid)
      if (!res.ok) throw new Error()
      const d = await res.json()
      return { items: d.docs || [], total: d.totalDocs || 0 }
    } catch {
      return { items: [], total: 0 }
    } finally {
      setLoading(false)
    }
  }, [userId, limit])

  useEffect(() => {
    if (isUpdated || !initialBounty.length) {
      fetchBounties(1).then(r => { setBountyData(r.items); setTotalItems(r.total) })
    }
  }, [isUpdated, fetchBounties, initialBounty.length])

  const filteredBounties = useMemo(() => {
    let list = [...bountyData]
    if (statusFilter !== 'all') list = list.filter(b => effectiveOrRawStatus(b) === statusFilter)
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(b =>
        b.title?.toLowerCase().includes(q) ||
        b.content?.toLowerCase().includes(q) ||
        b.bountyType?.toLowerCase().includes(q),
      )
    }
    if (sortBy === 'oldest')      list.sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt))
    else if (sortBy === 'newest') list.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
    else if (sortBy === 'reward_high') list.sort((a, b) => (b.estimatedPrice || 0) - (a.estimatedPrice || 0))
    else if (sortBy === 'reward_low')  list.sort((a, b) => (a.estimatedPrice || 0) - (b.estimatedPrice || 0))
    return list
  }, [bountyData, statusFilter, search, sortBy])

  const hasFilters    = search.trim() !== '' || statusFilter !== 'all'
  const isFiltering   = hasFilters || sortBy !== 'newest'

  const handleDelete  = useCallback(() => {
    fetchBounties(1).then(r => { setBountyData(r.items); setTotalItems(r.total) })
  }, [fetchBounties])

  const renderBounty = useCallback((data: any) => (
    <BountyCard
      key={data.id}
      data={data}
      onReviewClick={setAdminReview}
      onDeleteSuccess={handleDelete}
    />
  ), [handleDelete])

  return (
    <div>
      <BountyStats bounties={bountyData} totalDocs={totalItems} />

      <BountyToolbar
        search={search}       setSearch={setSearch}
        statusFilter={statusFilter} setStatusFilter={setStatus}
        sortBy={sortBy}       setSortBy={setSort}
        total={bountyData.length}  filtered={filteredBounties.length}
      />

      {loadingInitial ? (
        <BountySkeleton />
      ) : filteredBounties.length === 0 ? (
        <BountyEmptyState hasFilters={hasFilters} />
      ) : isFiltering ? (
        <div className="space-y-4">
          {filteredBounties.map(b => renderBounty(b))}
        </div>
      ) : (
        <div className="space-y-4">
          <InfiniteScrollList
            fetchData={fetchBounties}
            renderItem={renderBounty}
            initialItems={bountyData}
            totalItems={totalItems}
            limit={limit}
          />
        </div>
      )}

      {/* Admin review dialog */}
      <Dialog open={Boolean(adminReview)} onOpenChange={open => !open && setAdminReview(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Admin Review</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-1">
            <div className="rounded-xl bg-destructive/5 border border-destructive/20 p-4">
              <p className="text-xs font-semibold text-destructive uppercase tracking-wide mb-1.5">Reason</p>
              <p className="text-sm text-foreground">{adminReview?.split('\n')[0] || 'No reason provided'}</p>
            </div>
            {adminReview?.includes('\nSuggestion:') && (
              <div className="rounded-xl bg-primary/5 border border-primary/20 p-4">
                <p className="text-xs font-semibold text-primary uppercase tracking-wide mb-1.5">Suggestion</p>
                <p className="text-sm text-foreground">{adminReview.split('\nSuggestion:')[1] || 'No suggestions'}</p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default React.memo(BountyList)
