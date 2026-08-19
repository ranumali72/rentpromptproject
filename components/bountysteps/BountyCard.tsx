'use client'

import React, { useMemo } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { joulesAsUSD } from '@/lib/utils/joulesAsUSD'
import { richTextToPlainText } from '@/lib/utils/richText'
import { Users, Clock, Tag, Star } from 'lucide-react'

// ── Helpers ──────────────────────────────────────────────────────────────────
function stripMarkdown(text: string): string {
  if (!text) return ''
  return text
    .replace(/#{1,6}\s+/g, '').replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1').replace(/__(.*?)__/g, '$1')
    .replace(/_(.*?)_/g, '$1').replace(/`{1,3}(.*?)`{1,3}/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/!?\[.*?\]\(.*?\)/g, '')
    .replace(/[-*+]\s/g, '').replace(/>\s.*/g, '').replace(/\n{2,}/g, ' ')
    .replace(/\n/g, ' ').trim()
}

function timeAgo(dateStr: string): string {
  if (!dateStr) return ''
  const ms = Date.now() - new Date(dateStr).getTime()
  const d  = Math.floor(ms / 86400000)
  if (d >= 30) return `${Math.floor(d / 30)}mo ago`
  if (d >= 7)  return `${Math.floor(d / 7)}w ago`
  if (d >= 1)  return `${d}d ago`
  return 'Today'
}

// `status` here is the CORRECTED lifecycle label the backend already derived
// (computeEffectiveBountyState via getAllBounty.ts/top.ts) — trust it directly rather than
// re-deriving "expired" locally from completionDate alone, which can't see a refund-halted
// or nobody-ever-hired bounty (closed for reasons unrelated to the deadline).
function getStatusConfig(status: string) {
  const map: Record<string, { label: string; cls: string; dot: string; bar: string }> = {
    open:        { label: 'Live',        cls: 'bg-status-info/15 text-status-info border-status-info/30 shadow-sm shadow-status-info/20',       dot: 'bg-status-info animate-pulse',    bar: 'bg-status-info' },
    in_progress: { label: 'In Progress', cls: 'bg-status-warning/15 text-status-warning border-status-warning/30 shadow-sm shadow-status-warning/20', dot: 'bg-status-warning animate-pulse', bar: 'bg-status-warning' },
    completed:   { label: 'Completed',   cls: 'bg-status-success/15 text-status-success border-status-success/30 shadow-sm shadow-status-success/20', dot: 'bg-status-success',              bar: 'bg-status-success' },
    pending:     { label: 'Draft',       cls: 'bg-muted/80 text-muted-foreground border-border',          dot: 'bg-muted-foreground/30',     bar: 'bg-muted-foreground/20' },
    denied:      { label: 'Rejected',    cls: 'bg-status-danger/15 text-status-danger border-status-danger/30 shadow-sm shadow-status-danger/20', dot: 'bg-status-danger',                  bar: 'bg-status-danger' },
    expired:     { label: 'Expired',     cls: 'bg-muted/60 text-muted-foreground border-border/60',       dot: 'bg-muted-foreground/50',     bar: 'bg-muted-foreground/20' },
    suspended:   { label: 'Suspended',   cls: 'bg-status-danger/15 text-status-danger border-status-danger/30 shadow-sm shadow-status-danger/20', dot: 'bg-status-danger',                  bar: 'bg-status-danger' },
  }
  return map[status] ?? { label: 'Open', cls: 'bg-status-info/15 text-status-info border-status-info/30 shadow-sm shadow-status-info/20', dot: 'bg-status-info animate-pulse', bar: 'bg-status-info' }
}

// ── Props ─────────────────────────────────────────────────────────────────────
interface BountyCardProps {
  bounty: any
  index: number
  user: { id: string } | null
  bountyStatus: string
  onDelete?: (bounty: any) => void
}

// ── Component ─────────────────────────────────────────────────────────────────
const BountyCard: React.FC<BountyCardProps> = ({ bounty, index, user, bountyStatus }) => {
  const router = useRouter()

  const daysLeft = useMemo(() => {
    if (!bounty?.completionDate) return null
    return Math.ceil((new Date(bounty.completionDate).getTime() - Date.now()) / 86400000)
  }, [bounty?.completionDate])

  const isExpired   = daysLeft !== null && daysLeft < 0
  const isCompleted = bounty?.status === 'completed'

  const statusCfg = useMemo(
    () => getStatusConfig(bounty?.status || 'open'),
    [bounty?.status],
  )

  const preview = useMemo(() => {
    // Descriptions may be rich-text HTML or older plain/markdown text — flatten either.
    const clean = richTextToPlainText(bounty?.content) || stripMarkdown(bounty?.content || '')
    return clean.length > 150 ? clean.slice(0, 150) + '…' : clean || 'No description provided.'
  }, [bounty?.content])

  const usd = useMemo(() => joulesAsUSD(bounty?.estimatedPrice), [bounty?.estimatedPrice])
  const ago = useMemo(() => timeAgo(bounty?.createdAt), [bounty?.createdAt])

  const applicantCount =
    typeof bounty?.applicants === 'number'
      ? bounty.applicants
      : Array.isArray(bounty?.applicants)
        ? bounty.applicants.length
        : 0

  const isMyBounty = bountyStatus === 'myBounty'

  return (
    <div className="relative">
      {/* Featured badge */}
      {bounty?.isFeatured && (
        <div className="absolute -top-2.5 left-4 z-20">
          <span
            style={{ background: 'var(--gradient-primary)' }}
            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold text-primary-foreground shadow-md"
          >
            <Star className="w-3 h-3 fill-current flex-shrink-0" />
            FEATURED
          </span>
        </div>
      )}

      <Link
        href={`/bounties/${bounty?.slug}`}
        onMouseEnter={() => router.prefetch(`/bounties/${bounty?.slug}`)}
        className={`group relative block rounded-2xl border border-border overflow-hidden transition-all duration-200 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 ${
          isMyBounty ? 'bg-primary/5 hover:bg-primary/10' : 'bg-card hover:bg-secondary/30'
        }`}
      >
        {/* Left accent bar */}
        <div className={`absolute left-0 top-0 bottom-0 w-[3px] rounded-l-2xl ${statusCfg.bar}`} />

        <div className="pb-0 md:p-4">
          {/* Row 1: Status badge + meta */}
          <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${statusCfg.cls}`}>
                <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${statusCfg.dot}`} />
                {statusCfg.label}
              </span>
              {bounty?.bountyType && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-secondary text-secondary-foreground border border-border">
                  <Tag className="w-3 h-3 flex-shrink-0" />
                  {bounty.bountyType}
                </span>
              )}
            </div>
            <div className="flex items-center gap-3 flex-shrink-0 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Users className="w-3.5 h-3.5 flex-shrink-0" />
                {applicantCount > 0 ? `${applicantCount} applied` : 'No applicants'}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 flex-shrink-0" />
                {ago}
              </span>
            </div>
          </div>

          {/* Row 2: Reward */}
          <div className="flex items-center gap-3 mb-3">
            {bounty?.estimatedPrice === 0 ? (
              <div
                style={{ background: 'var(--gradient-primary)' }}
                className="inline-flex px-4 bg-primary/10 border border-primary/20 rounded-xl px-3.5 py-2 py-1.5 rounded-xl text-status-success text-sm font-bold uppercase tracking-wide"
              >
                FREE
              </div>
            ) : (
              <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-xl px-3.5 py-2 flex-shrink-0">
                <Image
                  src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                  alt="Joules"
                  width={18}
                  height={18}
                  className="w-4 h-4 flex-shrink-0"
                  loading="lazy"
                />
                <span className="text-xl font-extrabold text-foreground tabular-nums leading-none">
                  {(bounty?.estimatedPrice ?? 0).toLocaleString()}
                </span>
              </div>
            )}
            {usd && <span className="text-sm text-muted-foreground">≈ {usd}</span>}
          </div>

          {/* Row 3: Title */}
          <h3 className="text-base font-bold text-foreground leading-snug line-clamp-2 mb-2 capitalize pr-2">
            {bounty?.title || 'Untitled Bounty'}
          </h3>

          {/* Row 4: Description preview */}
          <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">
            {preview}
          </p>
        </div>

        {/* Footer: deadline indicator */}
        {!isExpired && !isCompleted && daysLeft !== null && daysLeft > 0 && (
          <>
            <div className="mx-5 border-t border-border/50" />
            <div className="px-5 py-2.5 text-xs">
              {daysLeft <= 3 ? (
                <span className="text-destructive font-semibold">{daysLeft}d left — closing soon</span>
              ) : (
                <span className="text-muted-foreground">{daysLeft} days left</span>
              )}
            </div>
          </>
        )}
      </Link>
    </div>
  )
}

export default BountyCard
