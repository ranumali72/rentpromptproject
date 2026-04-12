"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { fetchMyGameStats } from "@/services/game/gameService"
import RankBadge from "@/components/game/RankBadge"
import { BarChart2, Flame, Trophy, Target, Clock, Zap, CheckCircle2, ThumbsUp, Smile, Dumbbell, XCircle, Gamepad2 } from "lucide-react"
import Link from "next/link"
import { BackButton } from "@/components/ui/helper/backbutton"

interface GameStats {
  totalCoins: number
  weeklyCoins: number
  totalGamesPlayed: number
  easyGamesPlayed: number
  mediumGamesPlayed: number
  hardGamesPlayed: number
  bestScoreEasy: number
  bestScoreMedium: number
  bestScoreHard: number
  currentStreak: number
  longestStreak: number
  rank: string
  lastPlayedAt: string | null
}

interface RecentRound {
  id: string
  difficulty: string
  similarityScore: number
  coinsEarned: number
  grade: string
  targetImageUrl: string
  userImageUrl: string
  userPrompt: string
  timeTaken: number
  createdAt: string
}

const GRADE_ICON: Record<string, React.ReactNode> = {
  perfect: <Trophy className="w-4 h-4 text-yellow-400" />,
  expert: <Flame className="w-4 h-4 text-orange-400" />,
  excellent: <CheckCircle2 className="w-4 h-4 text-green-400" />,
  good: <ThumbsUp className="w-4 h-4 text-blue-400" />,
  try_harder: <Smile className="w-4 h-4 text-slate-400" />,
  keep_trying: <Dumbbell className="w-4 h-4 text-purple-400" />,
  no_match: <XCircle className="w-4 h-4 text-red-400" />,
}

const DIFFICULTY_COLOR: Record<string, string> = {
  easy: "text-emerald-400",
  medium: "text-violet-400",
  hard: "text-orange-400",
}

function StatsSkeleton() {
  return (
    <div className="min-h-screen bg-[#070010] text-white px-4 pt-24 pb-10">
      <div className="max-w-4xl mx-auto space-y-8 animate-pulse">
        {/* Header Skeleton */}
        <div className="flex flex-col items-center space-y-3">
          <div className="h-8 w-48 bg-white/5 rounded-xl" />
          <div className="h-12 w-32 bg-white/5 rounded-full" />
        </div>

        {/* Key Stats Grid Skeleton (4 cards) */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-2xl p-4 flex flex-col items-center">
              <div className="h-6 w-6 bg-white/10 rounded-full mb-2" />
              <div className="h-6 w-20 bg-white/10 rounded-lg mb-1" />
              <div className="h-3 w-14 bg-white/5 rounded-md" />
            </div>
          ))}
        </div>

        {/* Best Scores Skeleton */}
        <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-2xl p-6">
          <div className="h-5 w-32 bg-white/10 rounded-lg mb-4" />
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="space-y-2">
                <div className="flex justify-between">
                  <div className="h-4 w-12 bg-white/10 rounded-md" />
                  <div className="h-4 w-28 bg-white/5 rounded-md" />
                </div>
                <div className="w-full h-3 bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full w-2/3 bg-white/10 rounded-full" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Rounds Skeleton */}
        <div className="space-y-3">
          <div className="h-5 w-32 bg-white/10 rounded-lg mb-2" />
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-4 bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-2xl p-4">
              {/* Thumbnail */}
              <div className="w-14 h-14 rounded-xl bg-white/5 flex-shrink-0" />
              {/* Info */}
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-2">
                  <div className="h-4 w-12 bg-white/10 rounded-md" />
                  <div className="h-5 w-5 bg-white/5 rounded-md" />
                </div>
                <div className="h-3 w-40 bg-white/5 rounded-md" />
              </div>
              {/* Score + Coins */}
              <div className="space-y-1 flex flex-col items-end">
                <div className="h-5 w-10 bg-white/10 rounded-md" />
                <div className="h-3 w-12 bg-white/5 rounded-md" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function GameStatsPage() {
  const [stats, setStats] = useState<GameStats | null>(null)
  const [recentRounds, setRecentRounds] = useState<RecentRound[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchMyGameStats()
      .then((data) => {
        setStats(data.stats)
        setRecentRounds(data.recentRounds || [])
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return <StatsSkeleton />
  }

  if (!stats) {
    return (
      <div className="min-h-screen bg-[#070010] flex flex-col items-center justify-center text-white gap-4">
        <div className="bg-violet-500/10 border border-violet-500/20 rounded-full p-4">
          <Gamepad2 className="w-10 h-10 text-violet-400" />
        </div>
        <h2 className="text-2xl font-black">No Games Yet!</h2>
        <p className="text-[hsl(var(--muted-foreground))]">Play your first game to see your stats here.</p>
        <Link href="/ai-games" className="bg-gradient-to-r from-violet-600 to-purple-600 text-white font-bold px-8 py-3 rounded-2xl">
          Start Playing
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#070010] text-white px-4 pt-24 pb-10">
      <div className="max-w-4xl mx-auto space-y-8">
        <BackButton label="Back to Game" fallbackUrl="/ai-games" />
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center flex flex-col items-center">
          <div className="bg-violet-500/10 border border-violet-500/20 rounded-full p-3 mb-3">
            <BarChart2 className="w-8 h-8 text-violet-400" />
          </div>
          <h1 className="text-3xl font-black mb-2">My Game Stats</h1>
          <RankBadge rank={stats.rank as any} size="lg" showLabel showCoins animate />
        </motion.div>

        {/* Key stats grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: <Trophy className="w-5 h-5 text-yellow-400" />, label: "Total Coins", value: <span className="flex items-center justify-center gap-1">{stats.totalCoins} <img src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="Joule" className="w-4 h-4" /></span> },
            { icon: <BarChart2 className="w-5 h-5 text-violet-400" />, label: "Games Played", value: stats.totalGamesPlayed },
            { icon: <Flame className="w-5 h-5 text-orange-400" />, label: "Streak", value: <span className="flex items-center justify-center gap-1">{stats.currentStreak} <Flame className="w-4 h-4" /></span> },
            { icon: <Zap className="w-5 h-5 text-emerald-400" />, label: "Weekly Coins", value: <span className="flex items-center justify-center gap-1">{stats.weeklyCoins} <img src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="Joule" className="w-4 h-4" /></span> },
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-2xl p-4 text-center"
            >
              <div className="flex justify-center mb-2">{stat.icon}</div>
              <div className="text-xl font-black text-white">{stat.value}</div>
              <div className="text-xs text-[hsl(var(--muted-foreground))] mt-1">{stat.label}</div>
            </motion.div>
          ))}
        </div>

        {/* Best scores per level */}
        <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-2xl p-6">
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Target className="w-5 h-5 text-violet-400" />
            Best Scores
          </h2>
          <div className="space-y-4">
            {[
              { label: "Cadet", score: stats.bestScoreEasy, games: stats.easyGamesPlayed, color: "from-emerald-500 to-teal-500" },
              { label: "Warrior", score: stats.bestScoreMedium, games: stats.mediumGamesPlayed, color: "from-violet-500 to-purple-500" },
              { label: "Legend", score: stats.bestScoreHard, games: stats.hardGamesPlayed, color: "from-orange-500 to-red-500" },
            ].map((level) => (
              <div key={level.label} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="font-semibold text-white">{level.label}</span>
                  <span className="text-[hsl(var(--muted-foreground))]">
                    {level.score}% best · {level.games} games
                  </span>
                </div>
                <div className="w-full h-3 bg-[hsl(var(--border))] rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${level.score}%` }}
                    transition={{ duration: 1.2, delay: 0.3 }}
                    className={`h-full bg-gradient-to-r ${level.color} rounded-full`}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Streak details */}
          <div className="mt-4 pt-4 border-t border-[hsl(var(--border))] flex items-center justify-between text-sm">
            <span className="text-[hsl(var(--muted-foreground))]">Longest streak:</span>
            <span className="font-black text-orange-400 flex items-center gap-1">{stats.longestStreak} <Flame className="w-4 h-4" /></span>
          </div>
        </div>

        {/* Recent rounds */}
        {recentRounds.length > 0 && (
          <div>
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-400" />
              Recent Rounds
            </h2>
            <div className="space-y-3">
              {recentRounds.map((round, i) => (
                <motion.div
                  key={round.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-center gap-4 bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-2xl p-4"
                >
                  {/* Thumbnail */}
                  <div className="w-14 h-14 rounded-xl overflow-hidden flex-shrink-0 bg-violet-500/10 flex items-center justify-center relative border border-white/5">
                    <Trophy className="absolute w-5 h-5 text-violet-400 opacity-40" />
                    {round.targetImageUrl && (
                      <img 
                        src={round.targetImageUrl} 
                        alt="" 
                        className="w-full h-full object-cover relative z-10 transition-opacity" 
                        onError={(e) => { e.currentTarget.style.opacity = "0"; }} 
                      />
                    )}
                  </div>
                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-bold uppercase ${DIFFICULTY_COLOR[round.difficulty]}`}>
                        {round.difficulty}
                      </span>
                      {GRADE_ICON[round.grade] || <Gamepad2 className="w-4 h-4 text-violet-400" />}
                    </div>
                    <p className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5 truncate">
                      "{round.userPrompt}"
                    </p>
                  </div>
                  {/* Score + Coins */}
                  <div className="text-right flex-shrink-0">
                    <div className="font-black text-white text-lg">{round.similarityScore}%</div>
                    <div className="text-xs text-yellow-400 flex items-center gap-1 justify-end mt-0.5">
                      <span>+{round.coinsEarned}</span>
                      <img src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="Joule" className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Play again */}
        <div className="text-center pt-2">
          <Link
            href="/ai-games/say-what-you-see"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white font-bold px-8 py-4 rounded-2xl transition-all shadow-lg"
          >
            <Gamepad2 className="w-5 h-5" /> Play Another Round
          </Link>
        </div>
      </div>
    </div>
  )
}
