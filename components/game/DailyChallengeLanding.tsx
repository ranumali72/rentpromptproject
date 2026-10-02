"use client"

import React, { memo, useEffect, useRef, useState } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { startDailyChallenge, fetchDailyLeaderboard } from "@/services/game/gameService"
import { toast } from "sonner"
import { Flame, Trophy, Clock, ChevronRight, Crown, CheckCircle2, Sparkles, TimerOff, Copy, Check, Star, X } from "lucide-react"
import { useAuthModal } from "@/components/Auth/AuthModal"
import { useUser } from "@/app/context/UserContext"
import { BackButton } from "@/components/ui/helper/backbutton"
import { track } from "@/lib/analytics"

interface LeaderboardEntry {
  rank: number
  username: string
  profileImage?: string | null
  similarityScore: number
}

interface MeStatus {
  played: boolean
  status?: string
  forfeited?: boolean
  similarityScore?: number | null
  rank?: number | null
  personalBest?: number
  challengeStreak?: number
  yesterday?: { rank: number; prize: number } | null
}

interface YesterdayChallenge {
  date: string
  targetImageUrl: string
  targetPrompt: string
}

const PRIZE_META = [
  { medal: "🥇", color: "text-yellow-300", ring: "border-yellow-500/40 bg-yellow-500/10" },
  { medal: "🥈", color: "text-gray-200", ring: "border-gray-400/40 bg-gray-400/10" },
  { medal: "🥉", color: "text-amber-500", ring: "border-amber-600/40 bg-amber-600/10" },
]

// ── Single leaderboard row (shared by Today + Yesterday) ──
// Memoized: the parent re-renders on tab switches, reveal-modal toggles, etc.
// that don't change `entry` — without memo every row in a 20-50 row board
// re-renders on every one of those unrelated state updates.
const LeaderboardRow = memo(function LeaderboardRow({ entry }: { entry: LeaderboardEntry }) {
  const top3 = entry.rank <= 3
  return (
    <div
      className={`flex items-center justify-between gap-1.5 overflow-hidden rounded-xl border p-3 sm:gap-3 ${
        top3 ? PRIZE_META[entry.rank - 1]?.ring || "border-white/5 bg-[#120c1f]" : "border-white/5 bg-[#120c1f]"
      }`}
    >
      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
        <span className={`w-5 shrink-0 text-center text-sm font-bold sm:w-7 ${top3 ? PRIZE_META[entry.rank - 1]?.color : "text-violet-300"}`}>
          {top3 ? <Crown className="inline h-4 w-4" /> : `#${entry.rank}`}
        </span>
        {entry.profileImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={entry.profileImage}
            alt={entry.username}
            loading="lazy"
            decoding="async"
            className="h-8 w-8 shrink-0 rounded-full border border-white/10 object-cover"
          />
        ) : (
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-violet-500/20 text-xs font-bold uppercase text-violet-200">
            {entry.username?.charAt(0) || "?"}
          </span>
        )}
        <span className="min-w-0 flex-1 truncate text-sm text-white">{entry.username}</span>
      </div>
      <span className="shrink-0 whitespace-nowrap text-sm font-semibold text-violet-300">
        {entry.similarityScore}%<span className="hidden sm:inline"> match</span>
      </span>
    </div>
  )
})

// ── Pinned "your rank" card — deliberately NOT the same look as a normal row
// (gradient fill, glow ring, bigger avatar, "Your Rank" label) so it reads as
// the logged-in user's own anchor point, not just another leaderboard entry.
const MyRankCard = memo(function MyRankCard({ entry }: { entry: LeaderboardEntry }) {
  const top3 = entry.rank <= 3
  return (
    <div className="relative mb-3 overflow-hidden rounded-2xl border border-violet-400/60 bg-gradient-to-r from-violet-600/30 via-fuchsia-500/15 to-violet-600/30 p-3.5 shadow-[0_0_24px_-6px_rgba(168,85,247,0.6)]">
      <div className="flex items-center justify-between gap-2 sm:gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-black/30 text-sm font-black ${
              top3 ? PRIZE_META[entry.rank - 1]?.color : "text-violet-200"
            }`}
          >
            {top3 ? <Crown className="h-4 w-4" /> : `#${entry.rank}`}
          </span>
          {entry.profileImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={entry.profileImage}
              alt={entry.username}
              loading="lazy"
              decoding="async"
              className="h-10 w-10 shrink-0 rounded-full border-2 border-violet-300/70 object-cover"
            />
          ) : (
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-violet-300/70 bg-violet-500/30 text-sm font-bold uppercase text-white">
              {entry.username?.charAt(0) || "?"}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-black uppercase tracking-wider text-violet-300">Your Rank</p>
            <p className="truncate text-sm font-bold text-white">{entry.username}</p>
          </div>
        </div>
        <span className="shrink-0 whitespace-nowrap text-base font-black text-violet-200">{entry.similarityScore}%</span>
      </div>
    </div>
  )
})

// ── Copy-to-clipboard button for the revealed prompt ──
function CopyPromptButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      toast.success("Prompt copied!")
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error("Couldn't copy — select and copy manually.")
    }
  }
  return (
    <button
      onClick={onCopy}
      className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-semibold text-white transition-colors hover:bg-white/10"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? "Copied" : "Copy"}
    </button>
  )
}

// ── "Resets in Xh Ym" ticker, isolated in its own leaf component ──
// Ticking this in the page component's own state (as it was before) means
// every 60s setInterval tick re-renders the ENTIRE page tree — leaderboard
// rows, cards, everything — just to update a few characters of text. Owning
// its own interval/state here means only this small span re-renders.
function ResetCountdown({ nextResetAt }: { nextResetAt: number | null }) {
  const [label, setLabel] = useState("--h --m")

  useEffect(() => {
    const update = () => {
      const target =
        nextResetAt ??
        (() => {
          const now = new Date()
          return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime()
        })()
      const diffMs = Math.max(0, target - Date.now())
      const hours = Math.floor(diffMs / (1000 * 60 * 60))
      const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60))
      setLabel(`${hours}h ${mins}m`)
    }
    update()
    const interval = setInterval(update, 60 * 1000)
    return () => clearInterval(interval)
  }, [nextResetAt])

  return <span className="text-sm font-black leading-none text-white">{label}</span>
}

export default function DailyChallengeLanding() {
  const router = useRouter()
  const { openModal } = useAuthModal()
  const { user } = useUser()

  const [initialLoading, setInitialLoading] = useState(true)
  const [loading, setLoading] = useState(false)
  const [prizes, setPrizes] = useState<number[]>([50, 25, 10])
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([])
  const [leaderboardOffset, setLeaderboardOffset] = useState(0)
  const [leaderboardHasMore, setLeaderboardHasMore] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [yesterdayLeaderboard, setYesterdayLeaderboard] = useState<LeaderboardEntry[]>([])
  const [yesterdayOffset, setYesterdayOffset] = useState(0)
  const [yesterdayHasMore, setYesterdayHasMore] = useState(false)
  const [loadingMoreYesterday, setLoadingMoreYesterday] = useState(false)
  const [yesterdayChallenge, setYesterdayChallenge] = useState<YesterdayChallenge | null>(null)
  const [activeTab, setActiveTab] = useState<"today" | "yesterday">("today")
  const [me, setMe] = useState<MeStatus>({ played: false })
  const [nextResetAt, setNextResetAt] = useState<number | null>(null)
  const [gameResult, setGameResult] = useState<any>(null)
  const [showReveal, setShowReveal] = useState(false)
  const wonToastShownRef = useRef(false)
  const pageViewTrackedRef = useRef(false)

  useEffect(() => {
    if (!showReveal) return
    const originalBody = document.body.style.overflow
    const originalHtml = document.documentElement.style.overflow
    document.body.style.overflow = "hidden"
    document.documentElement.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = originalBody
      document.documentElement.style.overflow = originalHtml
    }
  }, [showReveal])

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchDailyLeaderboard(10)
        if (data?.prizes) setPrizes(data.prizes)
        const initialBoard = data?.leaderboard || []
        setLeaderboard(initialBoard)
        setLeaderboardOffset(initialBoard.length)
        setLeaderboardHasMore(!!data?.leaderboardHasMore)
        const initialYesterdayBoard = data?.yesterdayLeaderboard || []
        setYesterdayLeaderboard(initialYesterdayBoard)
        setYesterdayOffset(initialYesterdayBoard.length)
        setYesterdayHasMore(!!data?.yesterdayLeaderboardHasMore)
        setYesterdayChallenge(data?.yesterdayChallenge || null)
        const meData: MeStatus = data?.me || { played: false }
        setMe(meData)

        if (data?.nextResetAt) setNextResetAt(new Date(data.nextResetAt).getTime())

        // Already played today → nudge them to yesterday's reveal (their actionable view).
        if (meData.played) setActiveTab("yesterday")

        // Celebrate a top-3 finish from yesterday, once per visit.
        if (meData.yesterday && !wonToastShownRef.current) {
          wonToastShownRef.current = true
          toast.success(
            `🎉 You placed #${meData.yesterday.rank} in yesterday's challenge — ${meData.yesterday.prize} joules added!`,
          )
        }

        // Only surface the in-page result recap if it belongs to today's completed round.
        const rawResult = sessionStorage.getItem("gameResult")
        if (rawResult) {
          const parsed = JSON.parse(rawResult)
          if (parsed.isDailyChallenge && meData.played && meData.status === "completed") {
            setGameResult(parsed)
          } else {
            sessionStorage.removeItem("gameResult") // stale (old day / forfeited)
          }
        }

        if (!pageViewTrackedRef.current) {
          pageViewTrackedRef.current = true
          track("DAILY_CHALLENGE_PAGE_VIEWED", {
            has_played_today: meData.played,
            is_authenticated: !!user,
          })
        }
      } catch (err: any) {
        console.error("Failed to load daily challenge", err)
      } finally {
        setInitialLoading(false)
      }
    }

    load()
  }, [user])

  const handlePlay = async () => {
    track("DAILY_CHALLENGE_PLAY_CLICKED", { is_authenticated: !!user })

    if (!user) {
      openModal("signin")
      return
    }
    setLoading(true)
    try {
      // The first player of the day triggers image generation, which can take
      // longer than one HTTP request is allowed to. The server answers
      // `preparing` after ~25s and keeps generating; ask again until it's
      // ready, but never spin forever. Retrying is safe: the round is created
      // once per user/day server-side and simply resumed.
      const deadline = Date.now() + 3 * 60_000
      let data = await startDailyChallenge()
      while (data?.preparing) {
        if (Date.now() > deadline) {
          throw new Error("Today's challenge is taking too long to load. Please try again.")
        }
        await new Promise((r) => setTimeout(r, data.retryAfterMs ?? 2000))
        data = await startDailyChallenge()
      }

      if (data?.alreadyPlayed) {
        setMe((prev) => ({ ...prev, played: true, status: data.status, forfeited: data.forfeited, similarityScore: data.similarityScore }))
        if (data.forfeited) {
          toast.error("Time ran out — you didn't submit a prompt in time. Come back tomorrow!")
        } else {
          toast.info("You've already played today. Come back tomorrow!")
        }
        setLoading(false)
        return
      }

      sessionStorage.setItem(
        "gameRound",
        JSON.stringify({
          roundId: data.roundId,
          targetImageUrl: data.targetImageUrl,
          timeLimit: data.timeLimit,
          difficulty: data.difficulty || "easy",
          category: "general",
          startedAt: data.startedAt,
          isDailyChallenge: true,
        }),
      )
      // `resumed: true` means this is an in-progress round being reopened
      // (new tab, refresh) rather than a fresh attempt — the real "started"
      // moment already fired server-side (trackDailyChallengeStarted) when
      // the round was first created, so don't double-count it here.
      if (!data.resumed) track("DAILY_CHALLENGE_STARTED", { started_at: data.startedAt })
      router.push("/ai-games/say-what-you-see/play")
    } catch (err: any) {
      if (err?.status === 401) {
        openModal("signin")
      } else {
        toast.error(err.message || "Failed to start daily challenge")
      }
      setLoading(false)
    }
  }

  const handleLoadMore = async () => {
    if (loadingMore) return
    setLoadingMore(true)
    try {
      const data = await fetchDailyLeaderboard(10, leaderboardOffset)
      const nextRows: LeaderboardEntry[] = data?.leaderboard || []
      setLeaderboard((prev) => [...prev, ...nextRows])
      setLeaderboardOffset((prev) => prev + nextRows.length)
      setLeaderboardHasMore(!!data?.leaderboardHasMore)
    } catch (err: any) {
      toast.error(err.message || "Failed to load more players")
    } finally {
      setLoadingMore(false)
    }
  }

  const handleLoadMoreYesterday = async () => {
    if (loadingMoreYesterday) return
    setLoadingMoreYesterday(true)
    try {
      const data = await fetchDailyLeaderboard(10, leaderboardOffset, yesterdayOffset)
      const nextRows: LeaderboardEntry[] = data?.yesterdayLeaderboard || []
      setYesterdayLeaderboard((prev) => [...prev, ...nextRows])
      setYesterdayOffset((prev) => prev + nextRows.length)
      setYesterdayHasMore(!!data?.yesterdayLeaderboardHasMore)
    } catch (err: any) {
      toast.error(err.message || "Failed to load more players")
    } finally {
      setLoadingMoreYesterday(false)
    }
  }

  const handleOpenReveal = () => {
    setShowReveal(true)
    track("DAILY_CHALLENGE_YESTERDAY_REVEAL_OPENED")
  }

  return (
    <div className="min-h-screen bg-[#070010] px-4 pb-16 pt-24 text-white">
      <div className="mx-auto max-w-5xl">
        <BackButton fallbackUrl="/ai-games/say-what-you-see" className="mb-6" />

        {/* Header */}
        <div className="mb-6 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-1.5">
            <Flame className="h-4 w-4 text-violet-400" />
            <span className="text-sm font-medium text-violet-300">One Image Challenge · Easy</span>
          </div>
          <h1 className="mb-4 text-4xl font-black tracking-tight md:text-6xl">
            Daily <span className="text-secondary-foreground">Image Challenge</span>
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-[hsl(var(--muted-foreground))]">
            Everyone gets the <span className="font-semibold text-white">same challenge</span> today. Write the prompt that recreates it best.
            The closest 3 prompts win joules at midnight — <span className="font-semibold text-violet-300">one attempt each</span>.
          </p>
        </div>

        {/* Won-yesterday banner */}
        {me.yesterday && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 flex items-center justify-center gap-3 rounded-2xl border border-yellow-500/30 bg-gradient-to-r from-yellow-500/10 to-amber-500/5 px-5 py-3 text-center"
          >
            <Trophy className="h-5 w-5 shrink-0 text-yellow-300" />
            <span className="text-sm font-semibold text-yellow-100">
              You placed <span className="font-black text-yellow-300">#{me.yesterday.rank}</span> in yesterday&apos;s challenge and earned{" "}
              <span className="font-black text-yellow-300">{me.yesterday.prize} joules</span>. 🎉
            </span>
          </motion.div>
        )}

        {/* Reset + Prizes + personal stats — compact inline strip */}
        <div className="mb-8 flex flex-wrap items-center justify-center gap-2.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#352c45] bg-[#15102a] px-4 py-2">
            <Clock className="h-4 w-4 shrink-0 text-violet-400" />
            <span className="text-xs text-gray-400">Resets in</span>
            <ResetCountdown nextResetAt={nextResetAt} />
          </div>
          {prizes.map((amount, i) => (
            <div key={i} className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 ${PRIZE_META[i]?.ring || "border-white/10 bg-white/5"}`}>
              <span className="text-base leading-none">{PRIZE_META[i]?.medal || "🏅"}</span>
              <span className="text-xs text-gray-400">#{i + 1}</span>
              <span className={`flex items-center gap-1 text-sm font-black leading-none ${PRIZE_META[i]?.color || "text-white"}`}>
                {amount}
                <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} width={14} height={14} alt="Joules" className="object-contain" />
              </span>
            </div>
          ))}
          {!!me.challengeStreak && me.challengeStreak > 0 && (
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-2">
              <Flame className="h-4 w-4 shrink-0 text-violet-400" />
              <span className="text-sm font-black leading-none text-violet-200">{me.challengeStreak}-day streak</span>
            </div>
          )}
          {!!me.personalBest && me.personalBest > 0 && (
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-2">
              <Star className="h-4 w-4 shrink-0 text-violet-300" />
              <span className="text-xs text-gray-400">Best</span>
              <span className="text-sm font-black leading-none text-violet-200">{me.personalBest}%</span>
            </div>
          )}
        </div>
        <p className="-mt-6 mb-8 text-center text-xs text-gray-500">
          Top 3 finishers need a match score of at least 60% to receive their prize.
        </p>

        {/* Main: play card + leaderboard side-by-side on desktop */}
        <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
          {/* Play / Status card */}
          <div className="relative overflow-hidden rounded-3xl border border-violet-500/20 bg-gradient-to-br from-[#1a1033] to-[#0e061b] p-6 text-center md:p-8">
            <Sparkles className="pointer-events-none absolute -bottom-10 -right-10 h-56 w-56 rotate-12 text-violet-500/5" />
            {initialLoading ? (
              <div className="relative flex flex-col items-center justify-center py-6">
                <div className="mb-4 h-12 w-12 animate-pulse rounded-full bg-white/5" />
                <div className="mb-3 h-6 w-52 animate-pulse rounded-lg bg-white/5" />
                <div className="mb-6 h-4 w-64 animate-pulse rounded bg-white/5" />
                <div className="h-12 w-48 animate-pulse rounded-xl bg-white/5" />
              </div>
            ) : me.played && me.forfeited ? (
              <div className="relative flex flex-col items-center justify-center py-6">
                <TimerOff className="mx-auto mb-3 h-12 w-12 text-violet-400" />
                <h3 className="mb-1 text-2xl font-black text-white">Time ran out</h3>
                <p className="mb-2 max-w-sm text-gray-300">
                  You opened today&apos;s challenge but didn&apos;t submit a prompt before the timer ended.
                </p>
                <p className="text-sm text-gray-400">It&apos;s one shot per day — come back tomorrow for a new image!</p>
              </div>
            ) : me.played ? (
              <div className="relative">
                <CheckCircle2 className="mx-auto mb-3 h-12 w-12 text-emerald-400" />
                <h3 className="mb-1 text-2xl font-black text-white">You&apos;re in for today!</h3>
                <p className="mb-4 text-gray-300">
                  Your match score: <span className="font-bold text-violet-300">{me.similarityScore ?? "—"}%</span>
                  {me.rank ? <> · Current rank <span className="font-bold text-yellow-300">#{me.rank}</span></> : null}
                </p>

                {gameResult && (
                  <div className="mt-6 space-y-6 border-t border-white/10 pt-6 text-left">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="mb-2 text-xs font-bold uppercase text-gray-400">Target Image</p>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={gameResult.targetImageUrl} loading="lazy" decoding="async" className="aspect-square w-full rounded-xl object-cover" alt="Target" />
                      </div>
                      <div>
                        <p className="mb-2 text-xs font-bold uppercase text-gray-400">Your Image</p>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={gameResult.userImageUrl} loading="lazy" decoding="async" className="aspect-square w-full rounded-xl object-cover" alt="Yours" />
                      </div>
                    </div>
                    <div className="rounded-xl border border-white/5 bg-black/30 p-4">
                      <p className="mb-1 text-xs font-bold uppercase text-violet-300">Your Prompt</p>
                      <p className="text-sm text-gray-300">&quot;{gameResult.userPrompt}&quot;</p>
                    </div>
                  </div>
                )}

                <p className="mt-6 text-sm text-gray-400">Winners are paid at midnight. Come back tomorrow for a new image!</p>
              </div>
            ) : (
              <div className="relative flex flex-col items-center justify-center py-6">
                <Sparkles className="mx-auto mb-3 h-12 w-12 text-violet-400" />
                <h3 className="mb-2 text-2xl font-black text-white">Today&apos;s image is ready</h3>
                <p className="mb-6 text-gray-300">One shot. 5 minutes. Make your prompt count.</p>
                <button
                  onClick={handlePlay}
                  disabled={loading}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-tr from-violet-500 to-primary to-40% px-10 font-bold text-primary-foreground transition-all hover:-translate-y-0.5 hover:opacity-90 disabled:opacity-60"
                >
                  {loading ? (
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  ) : (
                    <>
                      Play Today&apos;s Challenge <ChevronRight className="h-5 w-5" />
                    </>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Leaderboard + Yesterday reveal */}
          <div className="rounded-3xl border border-[#352c45] bg-[#15102a] p-5">
            <div className="mb-4 flex items-center gap-2">
              <Trophy className="h-5 w-5 text-yellow-400" />
              <h2 className="text-xl font-bold text-white">Leaderboard</h2>
            </div>

            {/* Today / Yesterday tabs */}
            <div className="mb-4 flex items-center gap-1 rounded-xl border border-[#2a2140] bg-[#0d0918] p-1">
              {([
                { key: "today", label: "Today" },
                { key: "yesterday", label: "Yesterday" },
              ] as const).map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`h-9 flex-1 rounded-lg text-sm font-semibold transition-colors ${
                    activeTab === tab.key ? "bg-violet-500 text-white" : "text-gray-400 hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {initialLoading ? (
              <div className="space-y-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3 rounded-xl border border-white/5 bg-[#120c1f] p-3">
                    <div className="h-8 w-8 shrink-0 animate-pulse rounded-full bg-white/5" />
                    <div className="h-3 w-24 animate-pulse rounded bg-white/5" />
                    <div className="ml-auto h-3 w-12 animate-pulse rounded bg-white/5" />
                  </div>
                ))}
              </div>
            ) : activeTab === "today" ? (
              <div>
                {/* Pinned outside the scroll area — this is the one row that must
                    never move regardless of how far the list below is scrolled. */}
                {user && me.rank && me.similarityScore != null && (
                  <MyRankCard
                    entry={{
                      rank: me.rank,
                      username: user.user_name || "You",
                      profileImage: user.profileImageUrl || user.externalProfileImage || null,
                      similarityScore: me.similarityScore,
                    }}
                  />
                )}

                {/* Fixed-height box: stays the same size as more rows load in via
                    "Load more" — it scrolls internally instead of growing the page. */}
                <div className="no-scrollbar max-h-[440px] space-y-2 overflow-y-auto">
                  {leaderboard.map((entry) => (
                    <LeaderboardRow key={entry.rank} entry={entry} />
                  ))}
                  {leaderboard.length === 0 && (
                    <p className="py-4 text-center text-sm text-gray-400">No one has played yet today. Be the first to set the bar!</p>
                  )}
                </div>

                {leaderboardHasMore && (
                  <button
                    onClick={handleLoadMore}
                    disabled={loadingMore}
                    className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 py-2.5 text-sm font-semibold text-gray-300 transition-colors hover:bg-white/10 disabled:opacity-60"
                  >
                    {loadingMore ? <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-transparent" /> : "Load more"}
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {/* Compact reveal trigger — opens image + prompt in a popup so the
                    tab stays short instead of a tall inline block. */}
                {yesterdayChallenge ? (
                  <button
                    onClick={handleOpenReveal}
                    className="group flex w-full items-center gap-3 rounded-2xl border border-violet-500/20 bg-violet-500/5 p-2.5 text-left transition-colors hover:bg-violet-500/10"
                  >
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={yesterdayChallenge.targetImageUrl} alt="Yesterday's challenge" loading="lazy" decoding="async" className="h-full w-full object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-1.5 text-sm font-bold text-white">
                        <Sparkles className="h-4 w-4 text-violet-300" /> See yesterday&apos;s image &amp; prompt
                      </p>
                      <p className="truncate text-xs text-gray-400">Tap to reveal the winning prompt</p>
                    </div>
                    <ChevronRight className="h-5 w-5 shrink-0 text-gray-400 transition-transform group-hover:translate-x-0.5" />
                  </button>
                ) : (
                  <p className="py-2 text-center text-xs text-gray-500">Yesterday&apos;s image &amp; prompt will appear here once a day completes.</p>
                )}

                {/* Yesterday's winners */}
                <div>
                  <p className="mb-2 px-1 text-xs font-bold uppercase tracking-wider text-gray-400">Winners</p>
                  <div className="no-scrollbar max-h-[440px] space-y-2 overflow-y-auto">
                    {yesterdayLeaderboard.map((entry) => (
                      <LeaderboardRow key={entry.rank} entry={entry} />
                    ))}
                    {yesterdayLeaderboard.length === 0 && (
                      <p className="py-4 text-center text-sm text-gray-400">No results for yesterday yet — winners show up here once a day completes.</p>
                    )}
                  </div>

                  {yesterdayHasMore && (
                    <button
                      onClick={handleLoadMoreYesterday}
                      disabled={loadingMoreYesterday}
                      className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 py-2.5 text-sm font-semibold text-gray-300 transition-colors hover:bg-white/10 disabled:opacity-60"
                    >
                      {loadingMoreYesterday ? (
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-transparent" />
                      ) : (
                        "Load more"
                      )}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Yesterday reveal popup */}
      {showReveal && yesterdayChallenge && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center overscroll-contain bg-black/75 px-4 backdrop-blur-sm"
          onClick={() => setShowReveal(false)}
          onWheel={(e) => {
            if (e.target === e.currentTarget) e.preventDefault()
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#15102a] shadow-2xl sm:flex-row"
          >
            {/* Close */}
            <button
              onClick={() => setShowReveal(false)}
              aria-label="Close"
              className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur transition-colors hover:bg-black/70"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Image side */}
            <div className="relative shrink-0 self-stretch bg-black sm:w-1/2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={yesterdayChallenge.targetImageUrl} alt="Yesterday's challenge image" className="aspect-square w-full object-cover sm:aspect-auto sm:h-full" />
              <span className="absolute left-3 top-3 rounded-full bg-black/60 px-3 py-1 text-xs font-bold text-white backdrop-blur">
                🎯 Yesterday&apos;s Image
              </span>
            </div>

            {/* Prompt side */}
            <div className="flex min-h-0 flex-1 flex-col gap-3 p-5">
              <div className="flex shrink-0 items-center justify-between gap-2 pr-10">
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase text-violet-300">
                  <Sparkles className="h-3.5 w-3.5" /> Revealed Prompt
                </p>
                <CopyPromptButton text={yesterdayChallenge.targetPrompt} />
              </div>
              <p className="flex-1 overflow-y-auto overscroll-contain pr-1 text-sm leading-relaxed text-gray-200">
                {yesterdayChallenge.targetPrompt}
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}
