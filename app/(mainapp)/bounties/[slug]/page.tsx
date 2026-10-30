import React, { cache } from 'react'
import Link from 'next/link'
import {
  Clock,
  Tag,
  AlertCircle,
  CheckCircle2,
  Timer,
  Layers,
  ChevronRight,
  MessageCircle,
} from 'lucide-react'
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

// ── Key-fact cell (main column info row) ─────────────────────────────────────
function Fact({ label, value, alert }: { label: string; value: string; alert?: boolean }) {
  return (
    <div className="min-w-0 basis-1/2 sm:basis-auto py-3 sm:py-0 sm:px-5 sm:first:pl-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className={`mt-1 text-sm font-semibold tabular-nums truncate ${alert ? 'text-destructive' : 'text-foreground'}`}>
        {value}
      </dd>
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
    open:           { label: 'Live',         badge: 'bg-status-info/10 text-status-info border-status-info/25',          dot: 'bg-status-info animate-pulse' },
    in_progress:    { label: 'In Progress',  badge: 'bg-status-warning/10 text-status-warning border-status-warning/25', dot: 'bg-status-warning' },
    completed:      { label: 'Completed',    badge: 'bg-status-success/10 text-status-success border-status-success/25', dot: 'bg-status-success' },
    in_review:      { label: 'Draft',        badge: 'bg-muted/60 text-muted-foreground border-border',                    dot: 'bg-muted-foreground/40' },
    rejected:       { label: 'Rejected',     badge: 'bg-status-danger/10 text-status-danger border-status-danger/25',    dot: 'bg-status-danger' },
    suspended:      { label: 'Suspended',    badge: 'bg-status-danger/10 text-status-danger border-status-danger/25',    dot: 'bg-status-danger' },
    closed_no_hire: { label: 'Expired',      badge: 'bg-muted/60 text-muted-foreground border-border',                    dot: 'bg-muted-foreground/50' },
  }
  return map[lifecycleStage] ?? map.open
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
    return (
      <Container>
        <div className="pt-32 pb-24 flex flex-col items-center text-center">
          <AlertCircle className="w-8 h-8 text-muted-foreground mb-4" />
          <p className="text-lg font-semibold text-foreground">We couldn&apos;t load this bounty</p>
          <p className="text-sm text-muted-foreground mt-1.5 max-w-sm">
            Something went wrong on our side. Please try again in a moment.
          </p>
          <div className="flex items-center gap-3 mt-6">
            <Link
              href={`/bounties/${slug}`}
              className="inline-flex items-center h-10 px-4 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Try again
            </Link>
            <Link
              href="/bounties"
              className="inline-flex items-center h-10 px-4 rounded-xl border border-border text-sm font-medium text-foreground hover:bg-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Browse bounties
            </Link>
          </div>
        </div>
      </Container>
    )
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
  const creatorName  = bounty?.user?.user_name || userName
  // Only link when there's a real public handle — the email-prefix / Anonymous fallbacks aren't profile slugs.
  const creatorHref  = bounty?.user?.user_name ? `/users/${bounty.user.user_name}` : null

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
  const isMultiPhase = sortedPhases.length > 1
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

  const rewardUSD = joulesAsUSD(bounty.estimatedPrice)

  // One line in the action panel summarising where the bounty is in time — same precedence
  // the old stats-card footer used, but it also defers to the backend lifecycle stage so it
  // can't print "N days left" right beside a Completed / Expired badge.
  const lifecycleStage = bounty.effectiveState?.lifecycleStage
  const timeline = isCompleted || lifecycleStage === 'completed'
    ? { icon: <CheckCircle2 className="w-4 h-4 text-status-success" />, text: 'Bounty completed', tone: 'text-foreground' }
    : isExpired
    ? { icon: <AlertCircle className="w-4 h-4 text-destructive" />, text: 'Deadline passed', tone: 'text-destructive' }
    : isHalted || lifecycleStage === 'closed_no_hire'
    ? { icon: <AlertCircle className="w-4 h-4 text-muted-foreground" />, text: isHalted && isOwner ? 'Halted — milestone refunded' : 'Closed to applications', tone: 'text-muted-foreground' }
    : daysLeft > 0
    ? { icon: <Timer className="w-4 h-4 text-muted-foreground" />, text: `${daysLeft} day${daysLeft !== 1 ? 's' : ''} left`, tone: daysLeft <= 3 ? 'text-destructive' : 'text-foreground' }
    : null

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

      {/* ── Breadcrumb ─────────────────────────────────────────────── */}
      <nav aria-label="Breadcrumb" className="pt-20 md:pt-24 pb-5 text-xs text-muted-foreground">
        <ol className="flex items-center gap-1 min-w-0">
          <li className="flex-shrink-0">
            <Link href="/" className="rounded hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              Home
            </Link>
          </li>
          <li aria-hidden="true" className="flex-shrink-0"><ChevronRight className="w-3 h-3" /></li>
          <li className="flex-shrink-0">
            <Link href="/bounties" className="rounded hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              Bounties
            </Link>
          </li>
          <li aria-hidden="true" className="flex-shrink-0"><ChevronRight className="w-3 h-3" /></li>
          <li className="min-w-0 truncate text-foreground/80 capitalize" aria-current="page">
            {bounty.title as string}
          </li>
        </ol>
      </nav>

      {/* ── Page-level notices ─────────────────────────────────────── */}
      {/* Halted notice — progress permanently stopped at a refunded milestone. */}
      {showHaltedNotice && nextPhase && (
        <div role="status" className="mb-6 rounded-xl border border-border bg-muted/30 px-4 sm:px-5 py-3.5 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-foreground">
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
        <div role="status" className="mb-6 rounded-xl border border-status-warning/30 bg-status-warning/[0.06] px-4 sm:px-5 py-3.5 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-status-warning flex-shrink-0 mt-0.5" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-foreground">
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

      {/* ── Main layout ────────────────────────────────────────────────
          Flex column below lg (header → action panel → content); grid from lg so the panel
          gets its own right-hand column spanning both rows and can stick. Not `grid` below lg:
          a global mobile rule forces every .grid to one column with !important gaps. */}
      <div className="flex flex-col gap-8 lg:grid lg:grid-cols-[minmax(0,1fr)_330px] xl:grid-cols-[minmax(0,1fr)_360px] lg:gap-x-8 xl:gap-x-12 pb-16">

        {/* ═══ Header (left column, row 1) ═══ */}
        <header className="min-w-0 lg:col-start-1 lg:row-start-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-xs font-medium ${statusCfg.badge}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${statusCfg.dot} flex-shrink-0`} />
              {statusCfg.label}
            </span>
            {bounty.bountyType && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border border-border text-xs font-medium text-muted-foreground capitalize">
                <Tag className="w-3 h-3" />
                {bounty.bountyType as string}
              </span>
            )}
          </div>

              {/* Title */}
              <h1 className="text-2xl font-bold leading-snug md:text-3xl md:leading-[1.15] md:tracking-tight lg:text-4xl capitalize break-words text-foreground">
                {bounty.title as string}
              </h1>
          <div
            role="heading"
            aria-level={1}
            className="mt-3 text-2xl sm:text-3xl lg:text-[2.125rem] font-bold leading-tight tracking-tight capitalize break-words text-foreground"
          >
            {bounty.title as string}
          </div>

          {/* Creator · posted */}
          <div className="mt-4 flex items-center gap-x-2.5 gap-y-1 flex-wrap text-sm text-muted-foreground">
            <Image
              src={userImage || 'https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095914.webp'}
              width={28}
              height={28}
              alt=""
              className="w-7 h-7 rounded-full object-cover ring-1 ring-border flex-shrink-0"
              loading="lazy"
            />
            <span className="min-w-0 max-w-full truncate">
              Posted by{' '}
              {creatorHref ? (
                <Link
                  href={creatorHref}
                  className="font-medium text-foreground rounded hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {creatorName}
                </Link>
              ) : (
                <span className="font-medium text-foreground">{creatorName}</span>
              )}
            </span>
            <span aria-hidden="true" className="text-border">•</span>
            <span className="inline-flex items-center gap-1 flex-shrink-0">
              <Clock className="w-3.5 h-3.5" />
              {postedAgo}
            </span>
          </div>

          {/* Tags */}
          {Array.isArray(bounty?.tags) && bounty.tags.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Tags">
              {bounty.tags.map((item: string) => (
                <li
                  key={item}
                  className="px-2.5 py-1 rounded-full text-xs font-medium bg-secondary text-secondary-foreground break-all"
                >
                  {item}
                </li>
              ))}
            </ul>
          )}

          {/* Key facts — one flat row instead of a stats card */}
          <dl className="mt-6 flex flex-wrap sm:flex-nowrap border-y border-border sm:py-4 sm:divide-x sm:divide-border">
            <Fact label="Apply by" value={formatDate(bounty?.applyExpireDate)} alert={isApplyExpired} />
            <Fact label="Completion" value={formatDate(bounty?.completionDate)} alert={isExpired && !isCompleted} />
            {/* Multi-phase bounties can vary revisions per phase — shown in the milestone schedule instead. */}
            {isMultiPhase ? (
              <Fact label="Milestones" value={`${sortedPhases.length} stages`} />
            ) : (
              <Fact label="Revisions" value={String(bounty?.phases?.[0]?.revisionLimit ?? 3)} />
            )}
          </dl>
        </header>

        {/* ═══ Action panel (right column, sticky on desktop) ═══ */}
        <aside
          aria-label="Bounty reward and actions"
          className="min-w-0 lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:self-start lg:sticky lg:top-[calc(88px+var(--rp-announcement-h,0px))]"
        >
          <div className="rounded-2xl border border-border bg-secondary/25 p-5 sm:p-6">
            {/* Reward */}
            <p className="text-xs font-medium text-muted-foreground">Reward</p>
            <div className="mt-1.5 flex items-center gap-2.5">
              <Image
                src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                alt="Joules"
                width={28}
                height={28}
                className="w-7 h-7 flex-shrink-0"
                priority
              />
              <span className="text-3xl font-bold text-foreground tabular-nums tracking-tight">
                {bounty.estimatedPrice === 0 ? 'FREE' : (bounty.estimatedPrice as number).toLocaleString()}
              </span>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {rewardUSD ? `≈ ${rewardUSD} USD` : 'Earn up to this'}
            </p>
            {isMultiPhase && (
              <p className="mt-3 flex items-start gap-2 text-xs text-muted-foreground leading-relaxed">
                <Layers className="w-3.5 h-3.5 flex-shrink-0 mt-px" />
                <span>
                  Paid across <span className="font-medium text-foreground">{sortedPhases.length} milestones</span> as
                  work is accepted — see the Milestones tab.
                </span>
              </p>
            )}

            <div className="my-5 border-t border-border" />

            {/* Status + timing */}
            <div className="flex items-center justify-between gap-3">
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-xs font-medium ${statusCfg.badge}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${statusCfg.dot} flex-shrink-0`} />
                {statusCfg.label}
              </span>
              {timeline && (
                <span className={`inline-flex items-center gap-1.5 text-sm font-medium tabular-nums ${timeline.tone}`}>
                  {timeline.icon}
                  {timeline.text}
                </span>
              )}
            </div>

            {/* Participation */}
            <dl className="mt-4 flex gap-4 [&>div]:flex-1">
              <div>
                <dt className="text-xs text-muted-foreground">Applicants</dt>
                <dd className="mt-0.5 text-base font-semibold text-foreground tabular-nums">{applicantsCount}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Max accepted</dt>
                <dd className="mt-0.5 text-base font-semibold text-foreground tabular-nums">
                  {String(bounty?.applicantsLimit ?? '—')}
                </dd>
              </div>
            </dl>

            {/* Primary, state-aware action (apply / status / edit for the owner) */}
            <div className="mt-5">
              <ApplyBounty
                bounty={bounty}
                index={0}
                user={user}
                bountyStatus={bounty.effectiveState?.lifecycleStage || bounty.status}
                isApplicantsLimitReached={isApplicantsLimitReached}
              />
            </div>

            {/* Secondary actions */}
            <div className="mt-3 flex items-stretch gap-2">
              <div className="basis-1/2 grow-0 min-w-0">
                <ShareButton
                  title={bounty.title as string}
                  url={`${process.env.NEXT_PUBLIC_SERVER_URL || ""}/bounties/${bounty.slug}`}
                  label="Share"
                  headerText="Share this bounty"
                  shareText="Check out this bounty:"
                  triggerClassName="inline-flex items-center justify-center gap-2 w-full h-10 px-3 rounded-xl border border-border bg-secondary text-sm font-medium text-foreground hover:border-primary/60 hover:bg-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
                />
              </div>
              <Link
                href="https://discord.gg/kPkYbzMvN3"
                target="_blank"
                rel="noreferrer"
                className="basis-1/2 grow-0 min-w-0 inline-flex items-center justify-center gap-2 h-10 px-3 rounded-xl border border-border bg-secondary text-sm font-medium text-foreground hover:border-primary/60 hover:bg-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
              >
                <MessageCircle className="w-4 h-4" />
                Discord
              </Link>
            </div>
          </div>
        </aside>

        {/* ═══ Content (left column, row 2) ═══ */}
        <div className="min-w-0 lg:col-start-1 lg:row-start-2">
          <ApplicationTabs bounty={bounty} user={user} />
        </div>
      </div>
    </Container>
  )
}

export default Page
