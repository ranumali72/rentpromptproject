'use client'

import { Edit3, Bot, Lock, Loader2, ArrowLeft, Sparkles, History } from 'lucide-react'
import { useState, useEffect, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useUser } from '@/app/context/UserContext'
import { BountyPackageModal } from './BountyPackageModal'

interface EntryScreenProps {
  onStartManual: () => void
  onStartBot: (sessionId?: string) => void
  isGuest?: boolean
}

export default function EntryScreen({ onStartManual, onStartBot, isGuest = false }: EntryScreenProps) {
  const router = useRouter()
  const { user } = useUser() || {}

  const [isJoulesModalOpen, setIsJoulesModalOpen] = useState(false)
  const [isFetchingSessions, setIsFetchingSessions] = useState(!isGuest)
  const [freeSessions, setFreeSessions] = useState(isGuest ? 1 : 3)
  const [purchasedSessions, setPurchasedSessions] = useState(0)
  const [isStartingBot, setIsStartingBot] = useState(false)
  const [guestExhausted, setGuestExhausted] = useState(false)

  const fingerprintIdRef = useRef<string | null>(null)

  const totalSessions = freeSessions + purchasedSessions
  const hasSessions = totalSessions > 0

  // Load FingerprintJS for guest sessions non-blocking
  useEffect(() => {
    if (!isGuest) return
    import('@fingerprintjs/fingerprintjs')
      .then((FingerprintJS) => FingerprintJS.default.load())
      .then((fp) => fp.get())
      .then((result) => { fingerprintIdRef.current = result.visitorId })
      .catch(() => { /* non-fatal */ })
  }, [isGuest])

  const fetchSessions = useCallback(async () => {
    if (!user || isGuest) return
    setIsFetchingSessions(true)
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/agent-sessions/get-session?serviceType=bounty`,
        { credentials: 'include' },
      )
      const data = await res.json()
      if (data.session) {
        setFreeSessions(data.session.freeSessionsRemaining || 0)
        setPurchasedSessions(data.session.purchasedSessions || 0)
      } else {
        setFreeSessions(3)
        setPurchasedSessions(0)
      }
    } catch {
      // noop
    } finally {
      setIsFetchingSessions(false)
    }
  }, [user, isGuest])

  useEffect(() => {
    if (!isGuest) fetchSessions()
  }, [fetchSessions, isGuest])

  const startGuestBotSession = async () => {
    setIsStartingBot(true)
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounty-guest/start`,
        {
          method: 'POST',
          credentials: 'include', // required: saves rp_guest_id cookie for cross-origin deployments
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fingerprintId: fingerprintIdRef.current }),
        },
      )
      const data = await res.json()

      if (res.status === 403 && data.code === 'GUEST_SESSION_EXHAUSTED') {
        setGuestExhausted(true)
        return
      }

      if (res.status === 429) {
        // Rate-limited — prompt sign-in so they get full account sessions
        router.push(`/sign-in?callbackUrl=${encodeURIComponent('/dashboard/bounty/create?mode=bot')}`)
        return
      }

      if (data.success) {
        onStartBot(data.sessionId)
      }
    } catch {
      // noop
    } finally {
      setIsStartingBot(false)
    }
  }

  const startBotSession = async () => {
    setIsStartingBot(true)
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties/start-free-bot`,
        { method: 'POST', credentials: 'include' },
      )
      const data = await res.json()
      if (data.success) {
        onStartBot(data.sessionId)
      } else if (data.error === 'No sessions available' || data.code === 'INSUFFICIENT_SESSIONS') {
        setIsJoulesModalOpen(true)
      }
    } catch {
      // noop
    } finally {
      setIsStartingBot(false)
    }
  }

  const handleBotStart = async () => {
    if (isGuest) {
      await startGuestBotSession()
      return
    }
    if (freeSessions > 0 || purchasedSessions > 0) {
      await startBotSession()
    } else {
      setIsJoulesModalOpen(true)
    }
  }

  const handlePurchaseSuccess = async (addedSessions: number) => {
    await fetchSessions()
    setIsJoulesModalOpen(false)
    if (addedSessions > 0) {
      await startBotSession()
    }
  }

  if (isGuest && guestExhausted) {
    return (
      <div className="relative flex flex-col items-center justify-center min-h-[80vh] w-full px-4 py-8 animate-in fade-in duration-500">
        <div className="absolute top-4 left-4 sm:top-6 sm:left-6">
          <button
            onClick={() => router.push('/bounties')}
            className="flex items-center gap-1.5 text-sm font-medium transition-opacity hover:opacity-70 text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft size={16} />
            <span className="hidden sm:inline">Back</span>
          </button>
        </div>

        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-primary/10 border border-primary/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Sparkles size={28} className="text-primary" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-3">You&apos;ve used your free session</h2>
          <p className="text-muted-foreground text-sm leading-relaxed mb-8">
            Create a free account to get <span className="text-foreground font-semibold">3 full AI sessions</span> — plus
            the ability to publish bounties, save drafts, and manage your projects.
          </p>
          <div className="flex flex-col gap-3">
            <a
              href={`/sign-in?callbackUrl=${encodeURIComponent('/dashboard/bounty/create?mode=bot')}`}
              className="w-full py-3 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-xl text-sm transition-colors text-center"
            >
              Create Free Account
            </a>
            <a
              href={`/sign-in?callbackUrl=${encodeURIComponent('/dashboard/bounty/create?mode=bot')}`}
              className="w-full py-3 bg-transparent border border-border hover:border-border/80 text-muted-foreground hover:text-foreground font-medium rounded-xl text-sm transition-colors text-center"
            >
              Already have an account? Sign in
            </a>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="relative flex flex-col items-center justify-center min-h-[80vh] w-full px-4 py-8 animate-in fade-in duration-500">
      <div className="absolute top-4 left-4 sm:top-6 sm:left-6">
        <button
          onClick={() => router.push(isGuest ? '/bounties' : '/dashboard/bounty')}
          className="flex items-center gap-1.5 text-sm font-medium transition-opacity hover:opacity-70 text-muted-foreground hover:text-foreground"
          aria-label="Go back"
        >
          <ArrowLeft size={16} />
          <span className="hidden sm:inline">Back</span>
        </button>
      </div>

      <div className="text-center mb-10 max-w-2xl">
        <h1 className="text-3xl md:text-4xl font-bold text-foreground pb-2">Post a Bounty</h1>
        <p className="text-base md:text-lg text-muted-foreground mt-2">
          Describe what you need — our AI will handle the rest
        </p>
        {isGuest && (
          <div className="mt-4 inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-4 py-1.5 text-sm text-primary">
            <Sparkles size={13} className="shrink-0" />
            1 free AI session · No account needed
          </div>
        )}
      </div>

      <div className="grid md:grid-cols-2 gap-6 w-full max-w-3xl items-stretch">
        {/* Manual Card */}
        <button
          onClick={onStartManual}
          className="group flex flex-col items-center h-full justify-between p-6 bg-card rounded-2xl border border-border hover:border-primary/40 shadow-sm hover:shadow-md hover:scale-[1.01] transition-all duration-300 w-full"
        >
          <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
            <Edit3 size={28} className="text-primary transition-colors duration-300" />
          </div>
          <h3 className="text-lg font-bold text-foreground mb-2">Start from Scratch</h3>
          <p className="text-muted-foreground text-sm text-center mb-6 leading-relaxed max-w-[240px]">
            Full control. Fill in every detail yourself.
          </p>
          <span className="w-full py-2.5 bg-primary hover:bg-primary/90 text-primary-foreground font-medium rounded-xl shadow-md text-sm">
            {isGuest ? 'Sign in to Build Manually' : 'Build Manually'}
          </span>
        </button>

        {/* Bot Card */}
        <button
          onClick={handleBotStart}
          disabled={isStartingBot}
          className="group relative flex flex-col items-center h-full justify-between p-6 bg-card rounded-2xl border border-primary/20 hover:border-primary/50 hover:scale-[1.01] transition-all duration-300 w-full ring-1 ring-primary/10 disabled:opacity-70 disabled:cursor-not-allowed"
        >
          <div className="absolute top-0 right-0">
            <div className="bg-primary text-primary-foreground text-[10px] font-bold tracking-wider px-3 py-1 rounded-bl-2xl rounded-tr-2xl uppercase">
              {isGuest ? 'Free Trial' : 'Recommended'}
            </div>
          </div>

          <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
            <Bot size={28} className="text-primary" />
          </div>

          <h3 className="text-lg font-bold text-foreground mb-2">AI-Powered Setup</h3>

          <p className="text-muted-foreground text-sm text-center mb-6 leading-relaxed w-full whitespace-pre-wrap">
            Just describe your project — or drop a PDF. AI fills everything in.
          </p>

          <span
            className={`w-full py-2.5 font-medium rounded-xl transition-all text-sm flex items-center justify-center gap-2 ${
              hasSessions || isGuest
                ? 'bg-primary hover:bg-primary/90 text-primary-foreground'
                : 'bg-muted hover:bg-muted/80 text-muted-foreground'
            }`}
          >
            {!hasSessions && !isGuest && !isFetchingSessions && (
              <Lock size={13} className="opacity-80 shrink-0" />
            )}
            {isStartingBot ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              'Build with AI'
            )}
            {!isStartingBot && (isGuest ? (
              <span className="flex items-center gap-1 bg-white/20 rounded-lg px-2 py-1 text-[11px] font-semibold leading-none shrink-0">
                <span className="text-yellow-300">1</span>
                <span>Free</span>
              </span>
            ) : hasSessions ? (
              <span className="flex items-center gap-1 bg-white/20 rounded-lg px-2 py-1 text-[11px] font-semibold leading-none shrink-0 min-w-[34px] justify-center">
                {isFetchingSessions ? (
                  <Loader2 size={12} className="animate-spin" />
                ) : (
                  <>
                    <span className="text-yellow-300">{totalSessions}</span>
                    <span>{totalSessions === 1 ? 'Session' : 'Sessions'} Left</span>
                  </>
                )}
              </span>
            ) : null)}
          </span>
        </button>
      </div>

      {!isGuest && !isFetchingSessions && (
        <button
          onClick={() => router.push('/dashboard/bounty/create?mode=bot&history=1')}
          className="mt-8 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors group"
        >
          <History size={14} className="shrink-0 group-hover:text-primary transition-colors" />
          View your past sessions
        </button>
      )}

      {isGuest && (
        <p className="mt-8 text-sm text-muted-foreground">
          Already have an account?{' '}
          <a
            href={`/sign-in?callbackUrl=${encodeURIComponent('/dashboard/bounty/create')}`}
            className="text-primary hover:text-primary/80 underline underline-offset-2"
          >
            Sign in
          </a>{' '}
          to access all your sessions.
        </p>
      )}

      {!isGuest && (
        <BountyPackageModal
          isOpen={isJoulesModalOpen}
          onClose={() => setIsJoulesModalOpen(false)}
          onPurchaseSuccess={handlePurchaseSuccess}
        />
      )}
    </div>
  )
}
