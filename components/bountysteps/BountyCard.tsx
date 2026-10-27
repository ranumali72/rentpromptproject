'use client'

import React, { useMemo } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { joulesAsUSD } from '@/lib/utils/joulesAsUSD'
import { richTextToPlainText } from '@/lib/utils/richText'
import { Users, Clock, Star, CalendarX, CheckCircle2 } from 'lucide-react'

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
  const h = Math.floor(ms / 3600000)
  if (h >= 1)  return `${h}h ago`
  return 'Today'
}

function getStatusConfig(status: string, isExpired: boolean = false) {
  if (isExpired || status === 'expired' || status === 'archived') {
    return {
      label: 'Expired',
      cls: 'bg-muted/70 text-muted-foreground border-border/80 shadow-none',
      dot: 'bg-muted-foreground/60',
      bar: 'bg-muted-foreground/30',
    }
  }
  const map: Record<string, { label: string; cls: string; dot: string; bar: string }> = {
    open:        { label: 'Live',        cls: 'bg-status-info/15 text-status-info border-status-info/30 shadow-sm shadow-status-info/20',       dot: 'bg-status-info animate-pulse',    bar: 'bg-status-info' },
    approved:    { label: 'Live',        cls: 'bg-status-info/15 text-status-info border-status-info/30 shadow-sm shadow-status-info/20',       dot: 'bg-status-info animate-pulse',    bar: 'bg-status-info' },
    in_progress: { label: 'In Progress', cls: 'bg-status-warning/8 text-status-warning/85 border-status-warning/20 shadow-none', dot: 'bg-status-warning/80', bar: 'bg-status-warning' },
    completed:   { label: 'Completed',   cls: 'bg-status-success/15 text-status-success border-status-success/30 shadow-sm shadow-status-success/20', dot: 'bg-status-success',              bar: 'bg-status-success' },
    pending:     { label: 'Draft',       cls: 'bg-muted/80 text-muted-foreground border-border',          dot: 'bg-muted-foreground/30',     bar: 'bg-muted-foreground/20' },
    denied:      { label: 'Rejected',    cls: 'bg-status-danger/15 text-status-danger border-status-danger/30 shadow-sm shadow-status-danger/20', dot: 'bg-status-danger',                  bar: 'bg-status-danger' },
    expired:     { label: 'Expired',    cls: 'bg-muted/70 text-muted-foreground border-border/80 shadow-none', dot: 'bg-muted-foreground/60',     bar: 'bg-muted-foreground/30' },
    archived:    { label: 'Expired',    cls: 'bg-muted/70 text-muted-foreground border-border/80 shadow-none', dot: 'bg-muted-foreground/60',     bar: 'bg-muted-foreground/30' },
    suspended:   { label: 'Suspended',   cls: 'bg-status-danger/15 text-status-danger border-status-danger/30 shadow-sm shadow-status-danger/20', dot: 'bg-status-danger',                  bar: 'bg-status-danger' },
  }
  return map[status] ?? { label: 'Live', cls: 'bg-status-info/15 text-status-info border-status-info/30 shadow-sm shadow-status-info/20', dot: 'bg-status-info animate-pulse', bar: 'bg-status-info' }
}

// ── Props ─────────────────────────────────────────────────────────────────────
interface BountyCardProps {
  bounty: any
  index: number
  user: { id: string } | null
  bountyStatus: string
  viewMode?: 'grid' | 'list'
  onDelete?: (bounty: any) => void
}

// ── Component ─────────────────────────────────────────────────────────────────
const BountyCard: React.FC<BountyCardProps> = ({
  bounty,
  index,
  user,
  bountyStatus,
  viewMode = 'list',
}) => {
  const router = useRouter()

  const daysLeft = useMemo(() => {
    if (!bounty?.completionDate) return null
    return Math.ceil((new Date(bounty.completionDate).getTime() - Date.now()) / 86400000)
  }, [bounty?.completionDate])

  // The server already derives the real stage (completed / in_progress / expired). Only fall back to
  // the date check for statuses where a passed deadline really means closed — otherwise a completed
  // bounty whose deadline has passed is relabelled "Expired".
  const isExpired =
    daysLeft !== null && daysLeft < 0 && bounty?.status !== 'completed' && bounty?.status !== 'in_progress'
  const isExpiredOrArchived = isExpired || bounty?.status === 'expired' || bounty?.status === 'archived'
  const isCompleted = bounty?.status === 'completed'

  const statusCfg = useMemo(
    () => getStatusConfig(bounty?.status || 'open', isExpired),
    [bounty?.status, isExpired],
  )

  const preview = useMemo(() => {
    const clean = richTextToPlainText(bounty?.content) || stripMarkdown(bounty?.content || '')
    const maxChars = viewMode === 'grid' ? 140 : 180
    return clean.length > maxChars ? clean.slice(0, maxChars) + '…' : clean || 'No description provided.'
  }, [bounty?.content, viewMode])

  const usd = useMemo(() => joulesAsUSD(bounty?.estimatedPrice), [bounty?.estimatedPrice])
  const ago = useMemo(() => timeAgo(bounty?.createdAt), [bounty?.createdAt])

  const applicantCount =
    typeof bounty?.applicants === 'number'
      ? bounty.applicants
      : Array.isArray(bounty?.applicants)
        ? bounty.applicants.length
        : 0

  const isMyBounty = bountyStatus === 'myBounty'

  // ══════════════════════════════════════════════════════════════════════════════
  // TILE / GRID CARD LAYOUT
  // ══════════════════════════════════════════════════════════════════════════════
  if (viewMode === 'grid') {
    return (
      <div className="relative h-full flex flex-col">
        {/* Featured badge */}
        {bounty?.isFeatured && (
          <div className="absolute -top-2.5 left-4 z-20">
            <span
              style={{ background: 'var(--gradient-primary)' }}
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold text-primary-foreground shadow-md"
            >
              <Star className="w-3 h-3 fill-current flex-shrink-0" />
              FEATURED
            </span>
          </div>
        )}

        <Link
          href={`/bounties/${bounty?.slug}`}
          onMouseEnter={() => router.prefetch(`/bounties/${bounty?.slug}`)}
          className={`group relative flex flex-col justify-between h-full rounded-2xl border border-border overflow-hidden transition-colors duration-150 hover:bg-secondary/30 ${
            isMyBounty ? 'bg-primary/5 hover:bg-primary/10' : 'bg-card hover:bg-secondary/30'
          }`}
        >

          <div className="p-2.5 flex-1 flex flex-col">
            {/* Row 1: Status badge + Type tag + Time */}
            <div className="flex items-center justify-between gap-2 mb-2 sm:mb-3 flex-wrap">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${statusCfg.cls}`}>
                  {isExpiredOrArchived ? (
                    <CalendarX className="w-3 h-3 flex-shrink-0" />
                  ) : (
                    <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${statusCfg.dot}`} />
                  )}
                  {statusCfg.label}
                </span>

                {(bounty?.type || bounty?.bountyType) && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-secondary text-secondary-foreground border border-border">
                    {bounty.type || bounty.bountyType}
                  </span>
                )}
              </div>

              <span className="flex items-center gap-1 text-xs text-muted-foreground shrink-0">
                <Clock className="w-3 h-3" />
                {ago}
              </span>
            </div>

            {/* Row 2: Reward tile */}
            <div className="flex items-center gap-3 mb-2 sm:mb-3">
              {bounty?.estimatedPrice === 0 ? (
                <div
                  style={{ background: 'var(--gradient-primary)' }}
                  className="inline-flex px-3.5 py-1.5 rounded-xl text-status-success text-sm font-bold uppercase tracking-wide"
                >
                  FREE
                </div>
              ) : (
                <div className="inline-flex items-center gap-2.5 bg-primary/10 border border-primary/20 rounded-xl pl-3 pr-4 py-1.5 sm:py-2 flex-shrink-0">
                  <Image
                    src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                    alt="Joules"
                    width={28}
                    height={28}
                    className="w-6 h-6 sm:w-7 sm:h-7 flex-shrink-0 object-contain"
                    loading="lazy"
                  />
                  <span className="text-xl font-extrabold text-foreground tabular-nums leading-none">
                    {(bounty?.estimatedPrice ?? 0).toLocaleString()}
                  </span>
                  {usd && (
                    <>
                      <span className="h-5 w-px bg-border" aria-hidden />
                      <span className="text-xs font-medium text-muted-foreground tabular-nums">≈ {usd}</span>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Row 3: Title */}
            <h3 className="!text-base font-bold text-foreground leading-tight line-clamp-2 mb-1 capitalize pr-2">
              {bounty?.title || 'Untitled Bounty'}
            </h3>

            {/* Row 4: Description preview */}
            <p className="text-sm text-muted-foreground leading-snug line-clamp-2 mb-2">
              {preview}
            </p>
          </div>

          {/* Footer: Meta & Deadline */}
          <div className="mx-2.5 border-t border-border/50" />
          <div className="px-2.5 py-2 text-xs flex items-center justify-between text-muted-foreground">
            <span className="flex items-center gap-1.5 font-medium">
              <Users className="w-3.5 h-3.5 flex-shrink-0" />
              {applicantCount > 0 ? `${applicantCount} applied` : 'No applicants'}
            </span>

            <div>
              {isExpiredOrArchived ? (
                <span className="inline-flex items-center gap-1 font-medium bg-muted/50 px-2 py-0.5 rounded">
                  <CalendarX className="w-3 h-3" />
                  Expired
                </span>
              ) : isCompleted ? (
                <span className="text-status-success font-medium">Completed</span>
              ) : daysLeft !== null && daysLeft > 0 ? (
                daysLeft <= 3 ? (
                  <span className="text-destructive font-semibold">{daysLeft}d left — closing soon</span>
                ) : (
                  <span>{daysLeft} days left</span>
                )
              ) : (
                <span>Open</span>
              )}
            </div>
          </div>
        </Link>
      </div>
    )
  }

  // ══════════════════════════════════════════════════════════════════════════════
  // LIST ROW CARD LAYOUT (Matches user's exact design, NO blue hover border)
  // ══════════════════════════════════════════════════════════════════════════════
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
        className={`group relative block rounded-2xl border border-border overflow-hidden transition-colors duration-150 hover:bg-secondary/30 ${
          isMyBounty ? 'bg-primary/5 hover:bg-primary/10' : 'bg-card hover:bg-secondary/30'
        }`}
      >

        <div className="p-3 sm:p-5">
          {/* Row 1: Status badge + meta */}
          <div className="flex items-center justify-between gap-2 mb-2 sm:mb-3 flex-wrap">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${statusCfg.cls}`}>
                {isExpiredOrArchived ? (
                  <CalendarX className="w-3 h-3 flex-shrink-0" />
                ) : (
                  <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${statusCfg.dot}`} />
                )}
                {statusCfg.label}
              </span>
              {(bounty?.type || bounty?.bountyType) && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-secondary text-secondary-foreground border border-border">
                  {bounty.type || bounty.bountyType}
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
          <div className="flex items-center gap-3 mb-2 sm:mb-3">
            {bounty?.estimatedPrice === 0 ? (
              <div
                style={{ background: 'var(--gradient-primary)' }}
                className="inline-flex px-3.5 py-1.5 rounded-xl text-status-success text-sm font-bold uppercase tracking-wide"
              >
                FREE
              </div>
            ) : (
              <div className="inline-flex items-center gap-2.5 bg-primary/10 border border-primary/20 rounded-xl pl-3 pr-4 py-1.5 sm:py-2 flex-shrink-0">
                <Image
                  src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                  alt="Joules"
                  width={28}
                  height={28}
                  className="w-6 h-6 sm:w-7 sm:h-7 flex-shrink-0 object-contain"
                  loading="lazy"
                />
                <span className="text-xl font-extrabold text-foreground tabular-nums leading-none">
                  {(bounty?.estimatedPrice ?? 0).toLocaleString()}
                </span>
                {usd && (
                  <>
                    <span className="h-5 w-px bg-border" aria-hidden />
                    <span className="text-xs font-medium text-muted-foreground tabular-nums">≈ {usd}</span>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Row 3: Title */}
          <h3 className="!text-base font-bold text-foreground leading-tight line-clamp-2 mb-1 capitalize pr-2">
            {bounty?.title || 'Untitled Bounty'}
          </h3>

          {/* Row 4: Description preview */}
          <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">
            {preview}
          </p>
        </div>

        {/* Footer: deadline indicator */}
        <div className="mx-3 sm:mx-5 border-t border-border/50" />
        <div className="px-3 sm:px-5 py-2 sm:py-2.5 text-xs text-muted-foreground">
          {isExpiredOrArchived ? (
            <span className="inline-flex items-center gap-1 font-medium bg-muted/50 px-2 py-0.5 rounded">
              <CalendarX className="w-3 h-3" /> Expired
            </span>
          ) : isCompleted ? (
            <span className="text-status-success font-medium">Completed</span>
          ) : daysLeft !== null && daysLeft > 0 ? (
            daysLeft <= 3 ? (
              <span className="text-destructive font-semibold">{daysLeft}d left — closing soon</span>
            ) : (
              <span>{daysLeft} days left</span>
            )
          ) : (
            <span>Open</span>
          )}
        </div>
      </Link>
    </div>
  )
}

export default BountyCard
