import React, { cache } from 'react'
import Link from 'next/link'
import {
  Users,
  Calendar,
  Clock,
  Tag,
  AlertCircle,
  CheckCircle2,
  Timer,
  RefreshCw,
  Layers,
} from 'lucide-react'
import { BackButton } from '@/components/ui/helper/backbutton'
import { cookies } from 'next/headers'
import { Metadata } from 'next'
import ApplicationTabs from '@/components/bountysteps/bountyChat'
import { getProfileImageUrl } from '@/lib/utils'
import Image from 'next/image'
import ApplicationStatusMessage from '@/components/bountysteps/ApplicantStatus'
import { notFound, permanentRedirect } from 'next/navigation'
import { getServerSideUser } from '@/lib/payload-utils'
import Container from '@/components/ui/container'
import ShareButton from '@/components/ui/ShareButton'
import ApplyBounty from '@/components/bountysteps/ApplyBounty'
import BountyViewTracker from '@/components/bountysteps/BountyViewTracker'
import { generatePageMetadata } from '@/app/utils/metadataforslug'
import BountySchema from '@/components/seo/BountySchema'
import BountyMilestones from '@/components/bountysteps/BountyMilestones'
import FundMilestoneBanner from '@/components/bountysteps/FundMilestoneBanner'
import { joulesAsUSD } from '@/lib/utils/joulesAsUSD'

interface PageProps {
  params: Promise<{ slug: string }>
}

async function fetchBountyData(url: string, token?: string) {
  let response = await fetch(url, {
    method: 'GET',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    cache: 'no-store',
  })

  if (!response.ok) {
    response = await fetch(url, { method: 'GET', credentials: 'include', cache: 'no-store' })
  }

  if (!response.ok) {
    if (response.status === 404) throw new Error('Bounty not found')
    throw new Error('API fetch failed')
  }

  return await response.json()
}

const getBountyData = cache(async (slug: string, token?: string) => {
  const url = `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties/getBountyData/${slug}?depth=2`
  return await fetchBountyData(url, token)
})

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const params = await props.params;
  try {
    const token = (await cookies()).get('payload-token')?.value
    const result = await getBountyData(params.slug, token)
    const bountyData = result?.data
    return generatePageMetadata({ data: bountyData, type: 'bounties', slug: params?.slug })
  } catch {
    return {
      title: 'Bounty Not Found',
      description: 'The requested bounty could not be found.',
      robots: { index: false, follow: false },
    }
  }
}

// ── Stat row component ──────────────────────────────────────────────────────
function StatRow({
  icon,
  label,
  value,
  dimmed,
}: {
  icon: React.ReactNode
  label: string
  value: string
  dimmed?: boolean
}) {
  return (
    <div className="flex items-center justify-between px-4 py-3">
      <div className="flex items-center gap-2 text-muted-foreground">
        <span className="flex-shrink-0 w-4 h-4">{icon}</span>
        <span className="text-sm">{label}</span>
      </div>
      <span className={`text-sm font-semibold tabular-nums ${dimmed ? 'text-destructive' : 'text-foreground'}`}>
        {value}
      </span>
    </div>
  )
}

// ── Status config ───────────────────────────────────────────────────────────
// Keyed on the corrected lifecycle stage (computeEffectiveBountyState, via
// bounty.effectiveState) — not raw status re-derived locally, which couldn't see a
// refund-halted or nobody-ever-hired bounty and could disagree with the list/homepage
// badges (both of which already use this same single source of truth) for the same bounty.
function getStatusConfig(lifecycleStage: string) {
  const map: Record<string, { label: string; badge: string; dot: string }> = {
    open:           { label: 'Live',         badge: 'bg-status-info/15 text-status-info border border-status-info/30 shadow-sm shadow-status-info/20',       dot: 'bg-status-info animate-pulse' },
    in_progress:    { label: 'In Progress',  badge: 'bg-status-warning/15 text-status-warning border border-status-warning/30 shadow-sm shadow-status-warning/20', dot: 'bg-status-warning animate-pulse' },
    completed:      { label: 'Completed',    badge: 'bg-status-success/15 text-status-success border border-status-success/30 shadow-sm shadow-status-success/20', dot: 'bg-status-success' },
    in_review:      { label: 'Draft',        badge: 'bg-muted/80 text-muted-foreground border border-border',         dot: 'bg-muted-foreground/30' },
    rejected:       { label: 'Rejected',     badge: 'bg-status-danger/15 text-status-danger border border-status-danger/30 shadow-sm shadow-status-danger/20', dot: 'bg-status-danger' },
    suspended:      { label: 'Suspended',    badge: 'bg-status-danger/15 text-status-danger border border-status-danger/30 shadow-sm shadow-status-danger/20', dot: 'bg-status-danger' },
    closed_no_hire: { label: 'Expired',      badge: 'bg-muted/60 text-muted-foreground border border-border/60',      dot: 'bg-muted-foreground/50' },
  }
  return map[lifecycleStage] ?? { label: 'Open', badge: 'bg-status-info/15 text-status-info border border-status-info/30 shadow-sm shadow-status-info/20', dot: 'bg-status-info animate-pulse' }
}

// ── Page ────────────────────────────────────────────────────────────────────
const Page = async (props: PageProps) => {
  const params = await props.params;

  const {
    slug
  } = params;

  const nextCookies = await cookies()
  const payloadToken = nextCookies.get('payload-token')
  // Performance: the bounty fetch needs only the cookie, not the user lookup, so
  // start it first and let the two round trips overlap. The no-op catch keeps a
  // rejection from being reported as unhandled while meapi is awaited; the
  // original promise still rejects into the try/catch below.
  const bountyPromise = getBountyData(slug, payloadToken?.value)
  bountyPromise.catch(() => {})
  const response = await getServerSideUser(nextCookies)
  const user = ('user' in response ? response.user : null) as any

  let bounty: any
  let responseData: any
  try {
    responseData = await bountyPromise
    bounty = responseData?.data
  } catch (error) {
    if ((error as Error).message === 'Bounty not found') notFound()
    return <div>Error loading bounty. Please try again later.</div>
  }

  if (responseData?.needsRedirect && responseData?.canonicalSlug) {
    permanentRedirect(`/bounties/${responseData.canonicalSlug}`)
  }

  if (!bounty) notFound()

  const getDateOnly = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate())

  const completionDate   = new Date(bounty.completionDate as string)
  const applyExpireDate  = new Date(bounty.applyExpireDate as string)
  const currentDate      = new Date()
  const today            = getDateOnly(currentDate)
  const applyExpireDay   = getDateOnly(applyExpireDate)
  const completionDay    = getDateOnly(completionDate)

  const isApplyExpired          = today > applyExpireDay
  const isCompleted             = bounty.status === 'completed' && today > completionDay
  const isExpired               = today > completionDay

  const timeDiff  = completionDate.getTime() - currentDate.getTime()
  const daysLeft  = Math.ceil(timeDiff / (1000 * 60 * 60 * 24))

  const bountyUser   = bounty.user as any
  const userName     = bountyUser && typeof bountyUser !== 'string'
    ? bountyUser.user_name || bountyUser.email?.split('@')[0]
    : 'Anonymous'

  const userImage         = getProfileImageUrl(bounty?.user?.profileImage)
  const applicants        = bounty.applicants || []
  const applicantsCount   = bounty.applicantStats?.total || 0
  const isApplicantsLimitReached = applicantsCount >= (bounty.applicantsLimit as number)

  const statusCfg = getStatusConfig(bounty.effectiveState?.lifecycleStage || 'open')

  const postedAgo = (() => {
    const created = new Date(bounty.createdAt as any)
    const diffMs  = currentDate.getTime() - created.getTime()
    const days    = Math.floor(diffMs / (1000 * 3600 * 24))
    if (days >= 30) {
      const months = Math.floor(days / 30)
      return `${months}mo ago`
    }
    if (days >= 7) {
      const weeks = Math.floor(days / 7)
      return `${weeks}w ago`
    }
    return `${days}d ago`
  })()

  const formatDate = (d: string | undefined) =>
    d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'

  const bountyOwnerId = typeof bounty.user === 'string' ? bounty.user : (bounty.user as any)?.id
  const isOwner = user?.id && bountyOwnerId && user.id === bountyOwnerId

  // Only an approved applicant can ever act on a milestone, so only they need this warning.
  const myApplicant = applicants.find((a: any) => a?.userId === user?.id)
  const isApprovedApplicant = myApplicant?.applicantStatus === 'approved'
  const sortedPhases = Array.isArray(bounty.phases)
    ? [...(bounty.phases as any[])].sort((a: any, b: any) => (a.phaseNumber ?? 0) - (b.phaseNumber ?? 0))
    : []
  // First not-yet-released phase — never skips past a refunded one (matches the backend).
  const nextPhase = sortedPhases.find((p: any) => p?.status !== 'released')
  const isHalted = nextPhase?.status === 'refunded'
  const showUnfundedWarning =
    isApprovedApplicant && sortedPhases.length > 1 && nextPhase?.status === 'pending'
  // Shown to everyone (owner, applicants, visitors) and for single-milestone bounties too — a refunded
  // milestone closes applications for good, and the Apply-button caption alone explained nothing.
  const showHaltedNotice = isHalted
  // Nobody accepted and nothing was ever paid: the creator can re-open it themselves by saving the bounty
  // again (the backend re-locks milestone 1 + commission). Anything else needs support.
  const canSelfReopen =
    isHalted &&
    !sortedPhases.some((p: any) => p?.status === 'released') &&
    !applicants.some((a: any) => a?.applicantStatus === 'approved')

  return (
    <Container>
      <BountySchema bounty={bounty} />
      <BountyViewTracker
        bountyId={bounty.id}
        bountySlug={bounty.slug}
        bountyTitle={bounty.title}
        bountyStatus={bounty.effectiveState?.lifecycleStage || bounty.status}
        estimatedPrice={bounty.estimatedPrice}
        isOwner={!!isOwner}
      />
      {/* Application status toast triggers (renders nothing visible) */}
      {applicants.map((applicant: any, index: number) => {
        if (applicant?.userId === user?.id) {
          return <ApplicationStatusMessage applicant={applicant} key={index} />
        }
        return null
      })}

      {/* ── Back button ────────────────────────────────────────────── */}
      <div className="pt-20 pb-4 px-1">
        <BackButton fallbackUrl="/bounties" />
      </div>

      {/* Halted notice — progress permanently stopped at a refunded milestone. */}
      {showHaltedNotice && nextPhase && (
        <div className="mb-5 rounded-2xl border-2 border-border bg-muted/40 px-4 sm:px-5 py-3.5 sm:py-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5" />
          <div className="min-w-0">
            <p className="text-sm font-bold text-foreground">
              {isOwner
                ? `Milestone ${nextPhase.phaseNumber} was refunded — progress halted here`
                : 'This bounty is closed to new applications'}
            </p>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1 leading-relaxed">
              {isOwner
                ? canSelfReopen
                  ? `Milestone ${nextPhase.phaseNumber}'s escrow was returned to you (the bounty expired before anyone was accepted), so applications are closed. To make it live again, open Edit and save the bounty (extend the apply-by date first if it has passed) — milestone ${nextPhase.phaseNumber} plus the platform commission is locked from your balance again, and any pending applicants stay on it.`
                  : `This bounty's progress stopped at Milestone ${nextPhase.phaseNumber}: its escrow was returned, so applications, funding and submissions are closed and extending the dates will not reopen it. Contact support to close or restart it.`
                : 'The creator has closed this bounty, so it is no longer accepting applications. Have a look at other open bounties.'}
            </p>
          </div>
        </div>
      )}
      {/* Unfunded-milestone warning — owner and applicant versions are mutually exclusive. */}
      {showUnfundedWarning && nextPhase && (
        <div className="mb-5 rounded-2xl border-2 border-status-warning/40 bg-status-warning/10 px-4 sm:px-5 py-3.5 sm:py-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-status-warning flex-shrink-0 mt-0.5" />
          <div className="min-w-0">
            <p className="text-sm font-bold text-foreground">
              Milestone {nextPhase.phaseNumber} isn&apos;t funded yet — don&apos;t start work
            </p>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1 leading-relaxed">
              You&apos;re approved on this bounty, but the creator hasn&apos;t put Milestone {nextPhase.phaseNumber}&apos;s joules in escrow yet. Nothing can be submitted for it until they do, so any work done before then isn&apos;t protected or guaranteed payment. You&apos;ll be notified the moment it&apos;s funded.
            </p>
          </div>
        </div>
      )}
      {/* Owner side — the landing spot every "fund the next milestone" email/notification links to. */}
      {isOwner && nextPhase?.status === 'pending' && sortedPhases.length > 1 && (
        <FundMilestoneBanner
          bountyId={bounty.id}
          phaseNumber={nextPhase.phaseNumber}
          amount={Number(nextPhase.amount) || 0}
        />
      )}

      {/* ── Main layout ────────────────────────────────────────────── */}
      <div className="flex flex-col lg:flex-row gap-5 lg:gap-7 pb-12 items-start">

        {/* ═══════════════════════════════════════════════════════════
            LEFT: Sticky Sidebar
            ═══════════════════════════════════════════════════════════ */}
        <aside className="w-full lg:w-[370px] xl:w-[400px] flex-shrink-0 space-y-4">

          {/* ── Hero Card ── */}
          <div
            style={{ background: 'var(--gradient-primary)' }}
            className="rounded-2xl shadow-2xl overflow-hidden ring-1 ring-primary/30"
          >
            <div className="p-5 space-y-4">

              {/* Status + Type chips */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${statusCfg.badge}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${statusCfg.dot} flex-shrink-0`} />
                  {statusCfg.label}
                </span>
                {bounty.bountyType && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-foreground/10 text-foreground border border-foreground/15">
                    <Tag className="w-3 h-3" />
                    {bounty.bountyType as string}
                  </span>
                )}
              </div>

              {/* Title */}
              <div
                role="heading"
                aria-level={1}
                className="text-2xl font-bold leading-snug md:text-3xl md:leading-[1.15] md:tracking-tight lg:text-4xl capitalize break-words text-foreground"
              >
                {bounty.title as string}
              </div>

              {/* Reward */}
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 bg-foreground/10 backdrop-blur-sm border border-foreground/15 rounded-xl px-4 py-2.5 flex-shrink-0">
                  <Image
                    src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                    alt="Joules"
                    width={24}
                    height={24}
                    className="w-6 h-6 flex-shrink-0"
                    priority
                  />
                  {bounty.estimatedPrice === 0 ? (
                    <span className="text-2xl font-extrabold text-foreground tracking-tight">FREE</span>
                  ) : (
                    <>
                      <span className="text-2xl font-extrabold text-foreground tabular-nums tracking-tight">
                        {(bounty.estimatedPrice as number).toLocaleString()}
                      </span>
                      {/* <span className="text-sm font-bold text-foreground/70 uppercase tracking-widest">J</span> */}
                    </>
                  )}
                </div>
                <div>
                  <p className="text-xs text-foreground/50 uppercase tracking-wide font-medium leading-none mb-1">
                    Reward
                  </p>
                  <p className="text-xs text-foreground/70 font-medium">
                    {joulesAsUSD(bounty.estimatedPrice) ? `≈ ${joulesAsUSD(bounty.estimatedPrice)} USD` : 'Earn up to this'}
                  </p>
                </div>
              </div>

              {/* Milestone count — the full schedule lives in the right column */}
              {Array.isArray(bounty.phases) && (bounty.phases as any[]).length > 1 && (
                <div className="flex items-center gap-2 rounded-xl border border-foreground/10 bg-foreground/[0.03] px-3.5 py-2.5">
                  <Layers className="w-3.5 h-3.5 text-foreground/60 flex-shrink-0" />
                  <p className="text-xs text-foreground/70">
                    Paid in{' '}
                    <span className="font-semibold text-foreground">
                      {(bounty.phases as any[]).length} milestones
                    </span>{' '}
                    — see the schedule below.
                  </p>
                </div>
              )}

              {/* Tags */}
              {Array.isArray(bounty?.tags) && bounty.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {bounty.tags.map((item: string) => (
                    <span
                      key={item}
                      className="px-2.5 py-1 rounded-full text-xs font-medium bg-foreground/10 text-foreground border border-foreground/15"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              )}

              {/* Divider */}
              <div className="border-t border-foreground/10" />

              {/* Posted by + time */}
              <div className="flex items-center gap-2.5">
                <div className="relative flex-shrink-0">
                  {userImage ? (
                    <Image
                      src={userImage}
                      width={36}
                      height={36}
                      alt={`${userName}'s profile`}
                      className="w-9 h-9 rounded-full object-cover ring-2 ring-foreground/20"
                      loading="lazy"
                    />
                  ) : (
                    <Image
                      src="https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095914.webp"
                      width={36}
                      height={36}
                      alt={`${userName}'s profile`}
                      className="w-9 h-9 rounded-full ring-2 ring-foreground/20"
                      loading="lazy"
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-foreground/50 leading-none mb-0.5">Posted by</p>
                  <p className="text-sm font-semibold text-foreground truncate">
                    {bounty?.user?.user_name || userName}
                  </p>
                </div>
                <div className="flex items-center gap-1 text-xs text-foreground/50 flex-shrink-0">
                  <Clock className="w-3 h-3" />
                  <span>{postedAgo}</span>
                </div>
              </div>
            </div>
          </div>

          {/* ── Stats Card ── */}
          <div className="rounded-2xl border border-border bg-secondary/30 overflow-hidden">
            <div className="px-4 py-3 border-b border-border bg-secondary/40">
              <div
                role="heading"
                aria-level={2}
                className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
              >
                Bounty Details
              </div>
            </div>

            <div className="divide-y divide-border/50">
              <StatRow
                icon={<Users className="w-4 h-4" />}
                label="Total Applicants"
                value={`${applicantsCount}`}
              />
              <StatRow
                icon={<Users className="w-4 h-4" />}
                label="Max Accepted"
                value={String(bounty?.applicantsLimit ?? '—')}
              />
              <StatRow
                icon={<Calendar className="w-4 h-4" />}
                label="Apply By"
                value={formatDate(bounty?.applyExpireDate)}
                dimmed={isApplyExpired}
              />
              <StatRow
                icon={<Calendar className="w-4 h-4" />}
                label="Completion"
                value={formatDate(bounty?.completionDate)}
                dimmed={isExpired && !isCompleted}
              />
              {/* Multi-phase bounties can vary revisions per phase — shown in the
                  breakdown above instead of one number here. */}
              {(!Array.isArray(bounty.phases) || bounty.phases.length <= 1) && (
                <StatRow
                  icon={<RefreshCw className="w-4 h-4" />}
                  label="Revisions Allowed"
                  value={String(bounty?.phases?.[0]?.revisionLimit ?? 3)}
                />
              )}
            </div>

            {/* Time remaining / status footer */}
            {isCompleted ? (
              <div className="px-4 py-3 border-t border-border bg-secondary/20 flex items-center justify-center gap-2">
                {/* text-primary reads as low-contrast murky purple as plain text on this dark
                    background — icon keeps the accent color, label switches to something legible. */}
                <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" />
                <span className="text-xs font-semibold text-foreground uppercase tracking-wide">
                  Bounty Completed
                </span>
              </div>
            ) : isExpired ? (
              <div className="px-4 py-3 border-t border-border bg-destructive/5 flex items-center justify-center gap-2">
                <AlertCircle className="w-4 h-4 text-destructive flex-shrink-0" />
                <span className="text-xs font-semibold text-destructive uppercase tracking-wide">
                  Deadline Passed
                </span>
              </div>
            ) : isHalted ? (
              <div className="px-4 py-3 border-t border-border bg-muted/40 flex items-center justify-center gap-2">
                <AlertCircle className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  {isOwner ? 'Halted — milestone refunded' : 'Closed to applications'}
                </span>
              </div>
            ) : daysLeft > 0 ? (
              <div className="px-4 py-3 border-t border-border bg-primary/5 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Timer className="w-3.5 h-3.5" />
                  <span className="text-xs">Time remaining</span>
                </div>
                <span className={`text-sm font-bold tabular-nums ${daysLeft <= 3 ? 'text-destructive' : 'text-foreground'}`}>
                  {daysLeft} day{daysLeft !== 1 ? 's' : ''} left
                </span>
              </div>
            ) : null}
          </div>

          {/* ── Actions Card ── */}
          <div className="rounded-2xl border border-border bg-secondary/30 p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Link
                href="https://discord.gg/kPkYbzMvN3"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border bg-background/50 hover:bg-accent text-muted-foreground hover:text-foreground transition-colors text-sm"
              >
                <Users className="w-4 h-4" />
                <span className="text-xs font-medium">Discord</span>
              </Link>
              <ShareButton
                title={bounty.title as string}
                url={`${process.env.NEXT_PUBLIC_SERVER_URL || ""}/bounties/${bounty.slug}`}
                headerText="Share this bounty"
                shareText="Check out this bounty:"
              />
            </div>
            <ApplyBounty
              bounty={bounty}
              index={0}
              user={user}
              bountyStatus={bounty.effectiveState?.lifecycleStage || bounty.status}
              isApplicantsLimitReached={isApplicantsLimitReached}
            />
          </div>
        </aside>

        {/* ═══════════════════════════════════════════════════════════
            RIGHT: Tabs content
            ═══════════════════════════════════════════════════════════ */}
        <div className="flex-1 min-w-0 w-full space-y-5">
          <ApplicationTabs bounty={bounty} user={user} />
          <BountyMilestones
            phases={(bounty.phases as any[]) || []}
            estimatedPrice={bounty.estimatedPrice as number}
            bountyTitle={bounty.title as string}
          />
        </div>
      </div>
    </Container>
  )
}

export default Page
