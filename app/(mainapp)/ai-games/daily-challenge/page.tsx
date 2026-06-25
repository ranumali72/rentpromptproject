"use client"

import React, { useEffect, useState } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { startDailyChallenge, fetchDailyLeaderboard } from "@/services/game/gameService"
import { toast } from "sonner"
import { Flame, Trophy, Clock, ChevronRight, Crown, CheckCircle2, Sparkles, TimerOff } from "lucide-react"
import { useAuthModal } from "@/components/Auth/AuthModal"
import { useUser } from "@/app/context/UserContext"
import { BackButton } from "@/components/ui/helper/backbutton"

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
}

const PRIZE_META = [
  { medal: "🥇", color: "text-yellow-300", ring: "border-yellow-500/40 bg-yellow-500/10" },
  { medal: "🥈", color: "text-gray-200", ring: "border-gray-400/40 bg-gray-400/10" },
  { medal: "🥉", color: "text-amber-500", ring: "border-amber-600/40 bg-amber-600/10" },
]

export default function DailyChallengePage() {
  const router = useRouter()
  const { openModal } = useAuthModal()
  const { user } = useUser()

  const [loading, setLoading] = useState(false)
  const [prizes, setPrizes] = useState<number[]>([50, 25, 10])
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([])
  const [yesterdayLeaderboard, setYesterdayLeaderboard] = useState<LeaderboardEntry[]>([])
  const [activeTab, setActiveTab] = useState<"today" | "yesterday">("today")
  const [me, setMe] = useState<MeStatus>({ played: false })
  const [resetCountdown, setResetCountdown] = useState("--h --m")
  const [gameResult, setGameResult] = useState<any>(null)

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchDailyLeaderboard(20)
        if (data?.prizes) setPrizes(data.prizes)
        setLeaderboard(data?.leaderboard || [])
        setYesterdayLeaderboard(data?.yesterdayLeaderboard || [])
        setMe(data?.me || { played: false })
        
        const rawResult = sessionStorage.getItem("gameResult")
        if (rawResult) {
          const parsed = JSON.parse(rawResult)
          if (parsed.isDailyChallenge) {
            setGameResult(parsed)
          }
        }
      } catch (err: any) {
        console.error("Failed to load daily challenge", err)
      }
    }

    const updateReset = () => {
      const now = new Date()
      const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
      const diffMs = nextMidnight.getTime() - now.getTime()
      const hours = Math.floor(diffMs / (1000 * 60 * 60))
      const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60))
      setResetCountdown(`${hours}h ${mins}m`)
    }

    load()
    updateReset()
    const interval = setInterval(updateReset, 60 * 1000)
    return () => clearInterval(interval)
  }, [user])

  const handlePlay = async () => {
    if (!user) {
      openModal("signin")
      return
    }
    setLoading(true)
    try {
      const data = await startDailyChallenge()

      if (data?.alreadyPlayed) {
        setMe({ played: true, status: data.status, forfeited: data.forfeited, similarityScore: data.similarityScore })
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
          difficulty: "hard",
          category: "general",
          startedAt: data.startedAt,
          isDailyChallenge: true,
        }),
      )
      router.push("/ai-games/say-what-you-see/play")
    } catch (err: any) {
      if (err.message?.toLowerCase().includes("sign in")) {
        openModal("signin")
      } else {
        toast.error(err.message || "Failed to start daily challenge")
      }
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#070010] px-4 pb-16 pt-24 text-white">
      <div className="mx-auto max-w-5xl">
        <BackButton
          fallbackUrl="/ai-games/say-what-you-see"
          className="mb-6 border-white/10 bg-white/5 hover:bg-white/10"
        />

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 text-center"
        >
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-4 py-1.5">
            <Flame className="h-4 w-4 text-orange-400" />
            <span className="text-sm font-medium text-orange-300">One Image Challenge · Hard</span>
          </div>
          <h1 className="mb-4 text-4xl font-black tracking-tight md:text-6xl">
            Daily <span className="bg-gradient-to-r from-orange-400 to-red-500 bg-clip-text text-transparent">Image Challenge</span>
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-[hsl(var(--muted-foreground))]">
            Everyone gets the <span className="font-semibold text-white">same image</span> today. Write the prompt that recreates it best.
            The closest 3 prompts win joules at midnight — <span className="font-semibold text-orange-300">one attempt each</span>.
          </p>
        </motion.div>

        {/* Reset + Prizes — compact inline strip */}
        <div className="mb-8 flex flex-wrap items-center justify-center gap-2.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#352c45] bg-[#15102a] px-4 py-2">
            <Clock className="h-4 w-4 shrink-0 text-orange-400" />
            <span className="text-xs text-gray-400">Resets in</span>
            <span className="text-sm font-black leading-none text-white">{resetCountdown}</span>
          </div>
          {prizes.map((amount, i) => (
            <div
              key={i}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 ${PRIZE_META[i]?.ring || "border-white/10 bg-white/5"}`}
            >
              <span className="text-base leading-none">{PRIZE_META[i]?.medal || "🏅"}</span>
              <span className="text-xs text-gray-400">#{i + 1}</span>
              <span className={`flex items-center gap-1 text-sm font-black leading-none ${PRIZE_META[i]?.color || "text-white"}`}>
                {amount}
                <Image
                  src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                  width={14}
                  height={14}
                  alt="Joules"
                  className="object-contain"
                />
              </span>
            </div>
          ))}
        </div>

        {/* Main: play card + leaderboard side-by-side on desktop */}
        <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
          {/* Play / Status card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative overflow-hidden rounded-3xl border border-orange-500/20 bg-gradient-to-br from-[#1a0e0a] to-[#0e061b] p-6 text-center md:p-8"
          >
            <Flame className="pointer-events-none absolute -bottom-10 -right-10 h-56 w-56 rotate-12 text-orange-500/5" />
            {me.played && me.forfeited ? (
              <div className="relative flex flex-col items-center justify-center py-6">
                <TimerOff className="mx-auto mb-3 h-12 w-12 text-orange-400" />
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
                  Your match score:{" "}
                  <span className="font-bold text-orange-300">{me.similarityScore ?? "—"}%</span>
                  {me.rank ? <> · Current rank <span className="font-bold text-yellow-300">#{me.rank}</span></> : null}
                </p>

                {gameResult && (
                  <div className="mt-6 space-y-6 border-t border-white/10 pt-6 text-left">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="mb-2 text-xs font-bold uppercase text-gray-400">Target Image</p>
                        <img src={gameResult.targetImageUrl} className="aspect-square w-full rounded-xl object-cover" alt="Target" />
                      </div>
                      <div>
                        <p className="mb-2 text-xs font-bold uppercase text-gray-400">Your Image</p>
                        <img src={gameResult.userImageUrl} className="aspect-square w-full rounded-xl object-cover" alt="Yours" />
                      </div>
                    </div>
                    <div className="rounded-xl border border-violet-500/20 bg-black/30 p-4">
                      <p className="mb-1 text-xs font-bold uppercase text-violet-400">Target Prompt</p>
                      <p className="text-sm italic text-gray-400">🔒 Hidden for Daily Challenge to prevent sharing. Check back tomorrow!</p>
                    </div>
                    <div className="rounded-xl bg-black/30 p-4">
                      <p className="mb-1 text-xs font-bold uppercase text-orange-400">Your Prompt</p>
                      <p className="text-sm text-gray-300">&quot;{gameResult.userPrompt}&quot;</p>
                    </div>
                  </div>
                )}

                <p className="mt-6 text-sm text-gray-400">Winners are paid at midnight. Come back tomorrow for a new image!</p>
              </div>
            ) : (
              <div className="relative flex flex-col items-center justify-center py-6">
                <Sparkles className="mx-auto mb-3 h-12 w-12 text-orange-400" />
                <h3 className="mb-2 text-2xl font-black text-white">Today&apos;s image is ready</h3>
                <p className="mb-6 text-gray-300">One shot. 5 minutes. Make your prompt count.</p>
                <button
                  onClick={handlePlay}
                  disabled={loading}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-tr from-orange-500 to-red-500 px-10 font-bold text-white transition-all hover:-translate-y-0.5 hover:opacity-90 disabled:opacity-60"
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
          </motion.div>

          {/* Leaderboard */}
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
                    activeTab === tab.key
                      ? "bg-gradient-to-tr from-orange-500 to-red-500 text-white"
                      : "text-gray-400 hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {(() => {
              const isToday = activeTab === "today"
              const entries = isToday ? leaderboard : yesterdayLeaderboard
              const emptyMsg = isToday
                ? "No one has played yet today. Be the first to set the bar!"
                : "No results for yesterday yet — winners show up here once a day completes."
              return (
                <div className="space-y-2">
                  {entries.map((entry) => (
                    <div
                      key={entry.rank}
                      className={`flex items-center justify-between gap-3 rounded-xl border p-3 ${
                        entry.rank <= 3
                          ? PRIZE_META[entry.rank - 1]?.ring || "border-white/5 bg-[#120c1f]"
                          : "border-white/5 bg-[#120c1f]"
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className={`w-7 shrink-0 text-center text-sm font-bold ${entry.rank <= 3 ? PRIZE_META[entry.rank - 1]?.color : "text-violet-300"}`}>
                          {entry.rank <= 3 ? <Crown className="inline h-4 w-4" /> : `#${entry.rank}`}
                        </span>
                        {entry.profileImage ? (
                          <img
                            src={entry.profileImage}
                            alt={entry.username}
                            className="h-8 w-8 shrink-0 rounded-full border border-white/10 object-cover"
                          />
                        ) : (
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-violet-500/20 text-xs font-bold uppercase text-violet-200">
                            {entry.username?.charAt(0) || "?"}
                          </span>
                        )}
                        <span className="truncate text-sm text-white">{entry.username}</span>
                      </div>
                      <span className="whitespace-nowrap text-sm font-semibold text-orange-300">{entry.similarityScore}% match</span>
                    </div>
                  ))}
                  {entries.length === 0 && <p className="py-4 text-center text-sm text-gray-400">{emptyMsg}</p>}
                </div>
              )
            })()}
          </div>
        </div>
      </div>
    </div>
  )
}
