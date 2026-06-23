"use client"

import React, { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { startDailyChallenge, fetchDailyLeaderboard } from "@/services/game/gameService"
import { toast } from "sonner"
import { Flame, Trophy, Clock, ChevronRight, Crown, CheckCircle2, Sparkles } from "lucide-react"
import { useAuthModal } from "@/components/Auth/AuthModal"
import { useUser } from "@/app/context/UserContext"

interface LeaderboardEntry {
  rank: number
  username: string
  profileImage?: string | null
  similarityScore: number
}

interface MeStatus {
  played: boolean
  status?: string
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
  const [me, setMe] = useState<MeStatus>({ played: false })
  const [resetCountdown, setResetCountdown] = useState("--h --m")
  const [gameResult, setGameResult] = useState<any>(null)

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchDailyLeaderboard(20)
        if (data?.prizes) setPrizes(data.prizes)
        setLeaderboard(data?.leaderboard || [])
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
        setMe({ played: true, status: data.status, similarityScore: data.similarityScore })
        toast.info("You've already played today. Come back tomorrow!")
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
      toast.error(err.message || "Failed to start daily challenge")
      if (err.message?.toLowerCase().includes("sign in")) openModal("signin")
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#070010] px-4 pt-24 pb-12">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <div className="inline-flex items-center gap-2 bg-orange-500/10 border border-orange-500/30 rounded-full px-4 py-1.5 mb-4">
          <Flame className="w-4 h-4 text-orange-400" />
          <span className="text-sm text-orange-300 font-medium">One Image Challenge · Hard</span>
        </div>
        <h1 className="text-4xl md:text-6xl font-black text-white mb-4 tracking-tight">
          Daily <span className="bg-gradient-to-r from-orange-400 to-red-500 bg-clip-text text-transparent">Image Challenge</span>
        </h1>
        <p className="text-[hsl(var(--muted-foreground))] text-lg max-w-xl mx-auto">
          Everyone gets the <span className="text-white font-semibold">same image</span> today. Write the prompt that recreates it best.
          The closest 3 prompts win joules at midnight — <span className="text-orange-300 font-semibold">one attempt each</span>.
        </p>
      </motion.div>

      {/* Reset + Prizes */}
      <div className="max-w-3xl mx-auto mb-8 grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div className="bg-[#15102a] border border-[#352c45] rounded-2xl px-4 py-3 flex items-center gap-3 sm:col-span-1">
          <Clock className="w-5 h-5 text-orange-400 shrink-0" />
          <div>
            <p className="text-[10px] text-gray-400 uppercase tracking-wide">Resets in</p>
            <p className="text-lg font-black text-white leading-tight">{resetCountdown}</p>
          </div>
        </div>
        {prizes.map((amount, i) => (
          <div
            key={i}
            className={`rounded-2xl px-4 py-3 flex items-center gap-3 border ${PRIZE_META[i]?.ring || "border-white/10 bg-white/5"}`}
          >
            <span className="text-2xl">{PRIZE_META[i]?.medal || "🏅"}</span>
            <div>
              <p className="text-[10px] text-gray-400 uppercase tracking-wide">Rank #{i + 1}</p>
              <p className={`text-lg font-black leading-tight flex items-center gap-1 ${PRIZE_META[i]?.color || "text-white"}`}>
                {amount}
                <Image
                  src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                  width={16}
                  height={16}
                  alt="Joules"
                  className="object-contain"
                />
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Play / Status card */}
      <div className="max-w-3xl mx-auto mb-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative overflow-hidden rounded-3xl border border-orange-500/20 bg-gradient-to-br from-[#1a0e0a] to-[#0e061b] p-8 text-center"
        >
          <Flame className="absolute -bottom-10 -right-10 w-56 h-56 text-orange-500/5 rotate-12" />
          {me.played ? (
            <div className="relative">
              <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
              <h3 className="text-2xl font-black text-white mb-1">You're in for today!</h3>
              <p className="text-gray-300 mb-4">
                Your match score:{" "}
                <span className="font-bold text-orange-300">{me.similarityScore ?? "—"}%</span>
                {me.rank ? <> · Current rank <span className="font-bold text-yellow-300">#{me.rank}</span></> : null}
              </p>
              
              {gameResult && (
                <div className="mt-6 space-y-6 text-left border-t border-white/10 pt-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs font-bold text-gray-400 mb-2 uppercase">Target Image</p>
                      <img src={gameResult.targetImageUrl} className="rounded-xl w-full aspect-square object-cover" alt="Target" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-gray-400 mb-2 uppercase">Your Image</p>
                      <img src={gameResult.userImageUrl} className="rounded-xl w-full aspect-square object-cover" alt="Yours" />
                    </div>
                  </div>
                  <div className="bg-black/30 p-4 rounded-xl border border-violet-500/20">
                    <p className="text-xs font-bold text-violet-400 mb-1 uppercase">Target Prompt</p>
                    <p className="text-sm text-gray-400 italic">🔒 Hidden for Daily Challenge to prevent sharing. Check back tomorrow!</p>
                  </div>
                  <div className="bg-black/30 p-4 rounded-xl">
                    <p className="text-xs font-bold text-orange-400 mb-1 uppercase">Your Prompt</p>
                    <p className="text-sm text-gray-300">&quot;{gameResult.userPrompt}&quot;</p>
                  </div>
                </div>
              )}

              <p className="text-sm text-gray-400 mt-6">Winners are paid at midnight. Come back tomorrow for a new image!</p>
            </div>
          ) : (
            <div className="relative">
              <Sparkles className="w-12 h-12 text-orange-400 mx-auto mb-3" />
              <h3 className="text-2xl font-black text-white mb-2">Today's image is ready</h3>
              <p className="text-gray-300 mb-6">One shot. 5 minutes. Make your prompt count.</p>
              <button
                onClick={handlePlay}
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-xl h-12 px-10 bg-gradient-to-tr from-orange-500 to-red-500 hover:opacity-90 disabled:opacity-60 text-white font-bold transition-all hover:-translate-y-0.5"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    Play Today's Challenge <ChevronRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </div>
          )}
        </motion.div>
      </div>

      {/* Leaderboard */}
      <div className="max-w-3xl mx-auto bg-[#110d22] border border-[#372c4f] rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <Trophy className="w-5 h-5 text-yellow-400" />
          <h2 className="text-xl font-bold text-white">Today's Top Prompts</h2>
        </div>

        <div className="space-y-2">
          {leaderboard.map((entry) => (
            <div
              key={entry.rank}
              className="flex items-center justify-between gap-3 rounded-xl bg-[#120c1f] p-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className={`w-7 text-center text-sm font-bold ${entry.rank <= 3 ? "text-yellow-300" : "text-violet-300"}`}>
                  {entry.rank <= 3 ? <Crown className="w-4 h-4 inline" /> : `#${entry.rank}`}
                </span>
                <span className="text-sm text-white truncate">{entry.username}</span>
              </div>
              <span className="text-sm font-semibold text-orange-300 whitespace-nowrap">{entry.similarityScore}% match</span>
            </div>
          ))}
          {leaderboard.length === 0 && (
            <p className="text-sm text-gray-400">No one has played yet today. Be the first to set the bar!</p>
          )}
        </div>

        <div className="mt-4 text-center">
          <Link href="/ai-games/say-what-you-see" className="text-sm font-semibold text-violet-400 hover:text-violet-300">
            ← Back to Say What You See
          </Link>
        </div>
      </div>
    </div>
  )
}
