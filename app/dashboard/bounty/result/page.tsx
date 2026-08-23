'use client'
export const dynamic = 'force-dynamic'

import { Suspense, useState, useEffect } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Image from 'next/image'
import { FeedbackModal } from '@/components/ui/FeedbackModal'
import TopHeader from '@/components/ui/topheader'
import { useUser } from '@/app/context/UserContext'

function BountyResultClient() {
  const { user } = useUser()
  const searchParams = useSearchParams()
  const slug = searchParams?.get('slug')
  const router = useRouter()

  const [bounty, setBounty] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [showFeedback, setShowFeedback] = useState(false)

  useEffect(() => {
    if (!slug) return
    const fetchBounty = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties/getBountyData/${slug}?depth=0`,
          { credentials: 'include' },
        )
        if (res.ok) {
          const data = await res.json()
          setBounty(data?.data)
        }
      } catch (err) {
        console.error('Error fetching bounty result:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchBounty()
  }, [slug])

  if (loading) {
    return (
      <div>
        <TopHeader title="Bounty Result" user={user} />
      <div className="flex items-center justify-center px-4 min-h-[calc(100vh-130px)]">
        <div className="w-full max-w-lg bg-card border border-border rounded-xl p-6 shadow-md text-center">
          <div className="h-12 w-12 rounded-full bg-muted-foreground/20 animate-pulse mx-auto mb-4" />

          <div className="h-7 w-64 max-w-full bg-muted-foreground/20 rounded-md animate-pulse mx-auto mb-3" />

          <div className="space-y-2 mb-5">
            <div className="h-4 w-11/12 bg-muted-foreground/20 rounded-md animate-pulse mx-auto" />
            <div className="h-4 w-2/3 bg-muted-foreground/20 rounded-md animate-pulse mx-auto" />
          </div>

          <div className="border border-border rounded-xl p-4 text-left space-y-4 mb-5">
            <div className="space-y-2">
              <div className="h-3.5 w-16 bg-muted-foreground/25 rounded animate-pulse" />
              <div className="h-3.5 w-full bg-muted-foreground/20 rounded animate-pulse" />
              <div className="h-3.5 w-full bg-muted-foreground/20 rounded animate-pulse" />
              <div className="h-3.5 w-4/5 bg-muted-foreground/20 rounded animate-pulse" />
            </div>
            <div className="space-y-2">
              <div className="h-3.5 w-24 bg-muted-foreground/25 rounded animate-pulse" />
              <div className="h-3.5 w-full bg-muted-foreground/20 rounded animate-pulse" />
              <div className="h-3.5 w-3/4 bg-muted-foreground/20 rounded animate-pulse" />
            </div>
          </div>

          <div className="flex gap-3 justify-center flex-wrap">
            <div className="h-9 w-24 bg-muted-foreground/20 rounded-xl animate-pulse" />
            <div className="h-9 w-28 bg-muted-foreground/20 rounded-xl animate-pulse" />
            <div className="h-9 w-32 bg-muted-foreground/20 rounded-xl animate-pulse" />
          </div>
        </div>
      </div>
      </div>
    )
  }

  if (!bounty) return (
    <div>
      <TopHeader title="Bounty Result" user={user} />
      <p className="text-center py-10">Bounty not found.</p>
    </div>
  )

  return (
    <div>
      <TopHeader title="Bounty Result" user={user} />
    <div className="flex items-center justify-center px-4 min-h-[calc(100vh-130px)]">
      {bounty.status === 'approved' ? (
        <div className="border border-status-success/40 bg-status-success/5 rounded-xl p-6 max-w-lg w-full min-w-0 text-center shadow-md">
          <h2 className="text-2xl font-bold mb-3 text-status-success">🎉 Bounty Approved!</h2>
          <p className="mb-4 whitespace-pre-wrap text-foreground/80">
            Your bounty <strong>{bounty?.title}</strong> has been approved and is now live!
          </p>
          {Array.isArray(bounty?.phases) && bounty.phases.length > 1 && (
            <div className="bg-card border border-border rounded-xl p-4 text-left space-y-2.5 mb-5 min-w-0 max-w-full">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Paid in {bounty.phases.length} milestones
              </p>
              {/* Just the approval outcome: what's funded now vs. on hold until its turn.
                  Full milestone details (description, due date) live on the bounty page. */}
              {bounty.phases.map((phase: any) => {
                const statusLabel =
                  phase.status === 'released' ? 'Released'
                  : phase.status === 'escrowed' ? 'Funded now'
                  : phase.status === 'refunded' ? 'Refunded'
                  : 'On hold'
                const statusClass =
                  phase.status === 'released' ? 'bg-status-success/15 text-status-success'
                  : phase.status === 'escrowed' ? 'bg-primary/15 text-primary'
                  : 'bg-muted text-muted-foreground'

                return (
                  <div key={phase.phaseNumber} className="flex items-center justify-between gap-2 min-w-0">
                    <span className="text-sm font-semibold text-foreground flex items-center gap-1.5 min-w-0">
                      Milestone {phase.phaseNumber}
                      <span className={`text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded-full flex-shrink-0 ${statusClass}`}>
                        {statusLabel}
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-sm font-bold text-foreground tabular-nums flex-shrink-0">
                      <Image
                        src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                        alt="Joules"
                        width={14}
                        height={14}
                        className="w-3.5 h-3.5 flex-shrink-0"
                        loading="lazy"
                      />
                      {Number(phase.amount || 0).toLocaleString()}
                    </span>
                  </div>
                )
              })}
              <p className="text-[11px] text-muted-foreground/80 pt-1">
                Milestones on hold are funded automatically as each one before it is released.
              </p>
            </div>
          )}
          <div className="flex gap-3 justify-center flex-wrap">
            <button
              onClick={() => router.push('/dashboard/bounty')}
              className="h-9 px-4 bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-semibold rounded-xl transition-all hover:scale-105 active:scale-95"
            >
              Go to listing
            </button>
            <button
              onClick={() => router.push(`/bounties/${bounty.slug}`)}
              className="h-9 px-4 bg-status-success hover:bg-status-success/90 text-status-success-fg text-sm font-semibold rounded-xl transition-all hover:scale-105 active:scale-95"
            >
              View Bounty
            </button>
            <button
              onClick={() => setShowFeedback(true)}
              className="h-9 px-4 bg-muted text-muted-foreground text-sm rounded-xl hover:bg-accent border border-border transition-all"
            >
              Give Feedback
            </button>
          </div>
        </div>
      ) : bounty.status === 'denied' ? (
        <div className="md:border border-status-danger/30 bg-status-danger/5 rounded-xl md:p-6 max-w-lg text-center md:shadow-md whitespace-pre-wrap">
          <h2 className="text-xl md:text-2xl font-bold mb-3 text-status-danger">❌ Bounty Denied</h2>
          <p className="mb-4 text-muted-foreground">
            Unfortunately, your bounty <strong className="text-foreground">{bounty.title}</strong> was denied.
          </p>
          {bounty.adminReview ? (
            <div className="bg-card border border-border rounded-xl p-4 text-left whitespace-pre-wrap space-y-2">
              <p>
                <strong className="text-status-danger font-semibold">Reason:</strong>{' '}
                <span className="text-foreground/80">{bounty.adminReview.split('\n')[0] || 'No reason provided'}</span>
              </p>
              {bounty.adminReview.includes('\nSuggestion:') && (
                <p>
                  <strong className="text-status-success font-semibold">Suggestion:</strong>{' '}
                  <span className="text-foreground/80">{bounty.adminReview.split('\nSuggestion:')[1] || 'No suggestions available'}</span>
                </p>
              )}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No review notes provided.</p>
          )}
          <div className="flex gap-3 justify-center flex-wrap mt-6">
            <button
              onClick={() => router.push(`/dashboard/bounty/create?Id=${bounty.id}&mode=manual`)}
              className="h-9 px-4 bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-semibold rounded-xl transition-all hover:scale-105 active:scale-95"
            >
              Edit &amp; Resubmit
            </button>
            <button
              onClick={() => router.push('/dashboard/bounty')}
              className="h-9 px-4 bg-muted text-muted-foreground text-sm rounded-xl hover:bg-accent border border-border transition-all"
            >
              Go to listing
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-card border border-border rounded-xl p-4 md:p-6 max-w-lg text-center shadow-md whitespace-pre-wrap">
          <h2 className="text-2xl font-bold mb-3">📝 Draft Saved</h2>
          <p className="mb-4 text-foreground/80">
            Your bounty <strong>{bounty.title}</strong> has been saved as a draft. You can edit it
            anytime and submit for approval when ready.
          </p>
          <div className="flex gap-3 justify-center flex-wrap">
            <button
              onClick={() => router.push(`/dashboard/bounty/create?Id=${bounty.id}&mode=manual`)}
              className="h-9 px-4 bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-semibold rounded-xl transition-all hover:scale-105 active:scale-95"
            >
              Edit Draft
            </button>
            <button
              onClick={() => router.push('/dashboard/bounty')}
              className="h-9 px-4 bg-muted text-muted-foreground text-sm rounded-xl hover:bg-accent border border-border transition-all"
            >
              Go to listing
            </button>
            <button
              onClick={() => setShowFeedback(true)}
              className="h-9 px-4 bg-muted text-muted-foreground text-sm rounded-xl hover:bg-accent border border-border transition-all"
            >
              Give Feedback
            </button>
          </div>
        </div>
      )}
      <FeedbackModal
        isOpen={showFeedback}
        onClose={() => setShowFeedback(false)}
        source="bounty-result"
        sourceId={bounty?.id ? String(bounty.id) : undefined}
        sourceLabel="Bounty Agent"
      />
    </div>
    </div>
  )
}

export default function BountyResultPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center">Loading...</div>}>
      <BountyResultClient />
    </Suspense>
  )
}
