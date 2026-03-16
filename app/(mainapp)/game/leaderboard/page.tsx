"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { fetchGameLeaderboard } from "@/services/game/gameService"
import RankBadge from "@/components/game/RankBadge"
import { Trophy, Users, RefreshCw } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

type Tab = "global" | "weekly"

interface LeaderboardEntry {
  rank: number
  userId: string
  username: string
  profileImage: string | null
  totalCoins: number
  weeklyCoins: number
  rankTitle: string
  currentStreak: number
  gamesPlayed: number
}

export default function LeaderboardPage() {
  const [tab, setTab] = useState<Tab>("global")
  const [data, setData] = useState<LeaderboardEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const load = async (type: Tab) => {
    setLoading(true)
    setError("")
    try {
      const res = await fetchGameLeaderboard(type, 20)
      setData(res.data || [])
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load(tab) }, [tab])

  const MEDAL = ["🥇", "🥈", "🥉"]

  return (
    <div className="min-h-screen bg-[#070010] text-white px-4 pt-24 pb-10">
      <div className="max-w-3xl mx-auto space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <div className="text-5xl mb-3">🏆</div>
          <h1 className="text-3xl font-black mb-2">Leaderboard</h1>
          <p className="text-[hsl(var(--muted-foreground))]">Top prompt engineers ranked by coins earned</p>
        </motion.div>

        {/* Tabs */}
        <div className="flex bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-2xl p-1">
          {(["global", "weekly"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all ${
                tab === t
                  ? "bg-violet-600 text-white shadow"
                  : "text-[hsl(var(--muted-foreground))] hover:text-white"
              }`}
            >
              {t === "global" ? "🌍 Global" : "📅 Weekly"}
            </button>
          ))}
        </div>

        {/* List */}
        <div className="space-y-2">
          {loading && (
            <div className="flex justify-center py-12">
              <div className="w-10 h-10 border-4 border-violet-500 border-t-transparent rounded-full animate-spin" />
            </div>
          )}

          {error && (
            <div className="text-center py-8 text-red-400">{error}</div>
          )}

          {!loading && !error && data.length === 0 && (
            <div className="text-center py-12 text-[hsl(var(--muted-foreground))]">
              <div className="text-4xl mb-3">🎮</div>
              <p>No players yet! Be the first to play.</p>
              <Link href="/game" className="mt-4 inline-block text-violet-400 hover:text-violet-300 font-bold">
                Start Playing →
              </Link>
            </div>
          )}

          {!loading && data.map((entry, i) => (
            <motion.div
              key={entry.userId}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className={`flex items-center gap-4 p-4 rounded-2xl border transition-all ${
                i === 0
                  ? "bg-gradient-to-r from-yellow-500/10 to-amber-500/10 border-yellow-500/30"
                  : i === 1
                  ? "bg-gradient-to-r from-slate-400/10 to-slate-300/10 border-slate-400/30"
                  : i === 2
                  ? "bg-gradient-to-r from-orange-700/10 to-amber-700/10 border-orange-700/30"
                  : "bg-[hsl(var(--card))] border-[hsl(var(--border))]"
              }`}
            >
              {/* Rank */}
              <div className="w-8 text-center font-black text-lg">
                {i < 3 ? MEDAL[i] : <span className="text-[hsl(var(--muted-foreground))] text-sm">#{entry.rank}</span>}
              </div>

              {/* Avatar */}
              <div className="w-10 h-10 rounded-full overflow-hidden bg-violet-500/20 flex items-center justify-center flex-shrink-0">
                {entry.profileImage ? (
                  <img src={entry.profileImage} alt={entry.username} className="w-full h-full object-cover" />
                ) : (
                  <Users className="w-5 h-5 text-violet-400" />
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="font-bold text-white truncate">{entry.username || "Anonymous"}</div>
                <div className="flex items-center gap-2 mt-0.5">
                  <RankBadge rank={entry.rankTitle as any} size="sm" showLabel={false} />
                  <span className="text-xs text-[hsl(var(--muted-foreground))]">
                    {entry.gamesPlayed} games
                  </span>
                  {entry.currentStreak > 0 && (
                    <span className="text-xs text-orange-400">{entry.currentStreak}🔥</span>
                  )}
                </div>
              </div>

              {/* Coins */}
              <div className="text-right flex-shrink-0">
                <div className="font-black text-yellow-300 text-lg">
                  {tab === "global" ? entry.totalCoins : entry.weeklyCoins} 🪙
                </div>
                <div className="text-xs text-[hsl(var(--muted-foreground))]">coins</div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Play CTA */}
        <div className="text-center pt-4">
          <Link
            href="/game"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white font-bold px-8 py-4 rounded-2xl transition-all shadow-lg"
          >
            <Trophy className="w-5 h-5" />
            Play to Climb the Ranks
          </Link>
        </div>
      </div>
    </div>
  )
}
