"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { fetchGameLeaderboard } from "@/services/game/gameService"
import RankBadge from "@/components/game/RankBadge"
import { Trophy, Users, RefreshCw, Coins, Globe, Calendar, Gamepad2, Flame } from "lucide-react"
import { BackButton } from "@/components/ui/helper/backbutton"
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

function LeaderboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* TOP 3 PODIUMS SKELETON */}
      <div className="flex justify-center items-end relative z-10 w-full max-w-2xl mx-auto -space-x-4 pt-10 pb-4">
        {/* 2nd Place */}
        <div className="relative flex flex-col items-center justify-end w-[28%] z-10">
          <div className="w-12 h-12 sm:w-20 sm:h-20 bg-white/5 rounded-full mb-3" />
          <div className="w-full h-36 sm:h-44 bg-white/5 rounded-t-xl flex flex-col items-center pt-6 space-y-2">
            <div className="h-4 w-16 bg-white/10 rounded-md" />
            <div className="h-5 w-12 bg-white/10 rounded-md" />
          </div>
        </div>
        
        {/* 1st Place */}
        <div className="relative flex flex-col items-center justify-end w-[35%] z-30 -mx-2">
          <div className="w-16 h-16 sm:w-24 sm:h-24 bg-white/10 rounded-full mb-3" />
          <div className="w-full h-44 sm:h-56 bg-white/10 rounded-t-xl flex flex-col items-center pt-8 space-y-2">
            <div className="h-4 w-20 bg-white/10 rounded-md" />
            <div className="h-5 w-16 bg-white/10 rounded-md" />
          </div>
        </div>

        {/* 3rd Place */}
        <div className="relative flex flex-col items-center justify-end w-[28%] z-10">
          <div className="w-12 h-12 sm:w-20 sm:h-20 bg-white/5 rounded-full mb-3" />
          <div className="w-full h-28 sm:h-36 bg-white/5 rounded-t-xl flex flex-col items-center pt-6 space-y-2">
            <div className="h-4 w-16 bg-white/10 rounded-md" />
            <div className="h-4 w-12 bg-white/10 rounded-md" />
          </div>
        </div>
      </div>

      {/* LIST SKELETON */}
      <div className="bg-[#0a0414]/40 backdrop-blur-md rounded-2xl border border-white/10 divide-y divide-white/5 overflow-hidden shadow-2xl mx-auto max-w-3xl">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="flex items-center gap-4 px-4 sm:px-6 py-3 sm:py-4">
            <div className="h-4 w-6 bg-white/5 rounded-md" />
            <div className="w-10 h-10 bg-white/10 rounded-full flex-shrink-0" />
            <div className="flex-1 space-y-1">
              <div className="h-4 w-24 bg-white/10 rounded-md" />
              <div className="h-3 w-16 bg-white/5 rounded-md" />
            </div>
            <div className="h-8 w-20 bg-white/5 rounded-lg" />
          </div>
        ))}
      </div>
    </div>
  )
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
        <BackButton label="Back to Game" fallbackUrl="/game" />
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center flex flex-col items-center"
        >
          <div className="bg-violet-500/10 border border-violet-500/20 rounded-full p-4 mb-3">
            <Trophy className="w-10 h-10 text-yellow-400" />
          </div>
          <h1 className="text-3xl font-black mb-2">Leaderboard</h1>
          <p className="text-[hsl(var(--muted-foreground))]">Top prompt engineers ranked by coins earned</p>
        </motion.div>

        {/* Tabs */}
        <div className="flex bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-2xl p-1">
          {(["global", "weekly"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 ${
                tab === t
                  ? "bg-violet-600 text-white shadow"
                  : "text-[hsl(var(--muted-foreground))] hover:text-white"
              }`}
            >
              {t === "global" ? <Globe className="w-4 h-4" /> : <Calendar className="w-4 h-4" />}
              {t === "global" ? "Global" : "Weekly"}
            </button>
          ))}
        </div>

        {/* List */}
        <div className="space-y-2">
        {/* List / Podiums */}
        <div className="space-y-4">
          {loading && <LeaderboardSkeleton />}

          {error && (
            <div className="text-center py-8 text-red-400">{error}</div>
          )}

          {!loading && !error && data.length === 0 && (
            <div className="text-center py-12 text-[hsl(var(--muted-foreground))] flex flex-col items-center gap-3">
              <div className="bg-violet-500/10 border border-violet-500/20 rounded-full p-4 mb-2">
                <Gamepad2 className="w-8 h-8 text-violet-400" />
              </div>
              <p>No players yet! Be the first to play.</p>
              <Link href="/game" className="mt-4 inline-block text-violet-400 hover:text-violet-300 font-bold">
                Start Playing →
              </Link>
            </div>
          )}

          {!loading && data.length > 0 && (
            <div className="space-y-6">
              
              {/* TOP 3 PODIUMS */}
              {data.length >= 1 && (
                <div className="flex justify-center items-end relative z-10 w-full max-w-2xl mx-auto -space-x-4 pt-10 pb-4">
                  {data[1] && (
                    <PodiumStep 
                      earner={{ name: data[1].username, earnings: tab === "global" ? data[1].totalCoins : data[1].weeklyCoins, avatar: data[1].profileImage }} 
                      rank={2} delay={0.2} filter={tab} 
                      nextEarnerEarnings={tab === "global" ? data[0]?.totalCoins : data[0]?.weeklyCoins}
                    />
                  )}
                  {data[0] && (
                    <PodiumStep 
                      earner={{ name: data[0].username, earnings: tab === "global" ? data[0].totalCoins : data[0].weeklyCoins, avatar: data[0].profileImage }} 
                      rank={1} delay={0.3} filter={tab} 
                    />
                  )}
                  {data[2] && (
                    <PodiumStep 
                      earner={{ name: data[2].username, earnings: tab === "global" ? data[2].totalCoins : data[2].weeklyCoins, avatar: data[2].profileImage }} 
                      rank={3} delay={0.4} filter={tab} 
                      nextEarnerEarnings={tab === "global" ? data[1]?.totalCoins : data[1]?.weeklyCoins}
                    />
                  )}
                </div>
              )}

              {/* LIST OF OTHERS (Ranking 4+) */}
              <div className="bg-[#0a0414]/40 backdrop-blur-md rounded-2xl border border-white/10 divide-y divide-white/5 overflow-hidden shadow-2xl relative mx-auto max-w-3xl">
                {data.slice(3).map((entry, index) => {
                  const actualRank = index + 4;
                  const prevEarner = data[index + 2]; // index 0 (Rank 4) -> index 2 (Rank 3)
                  const prevCoins = prevEarner ? (tab === "global" ? prevEarner.totalCoins : prevEarner.weeklyCoins) : 0;
                  const currentCoins = tab === "global" ? entry.totalCoins : entry.weeklyCoins;
                  const joulesToOvertake = prevCoins > currentCoins ? (prevCoins - currentCoins + 1) : 0;
                  
                  return (
                    <motion.div 
                        key={entry.userId}
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.1 + (index * 0.05) }}
                        className="flex items-center gap-4 px-4 sm:px-6 py-3 sm:py-4 hover:bg-white/5 transition-colors group"
                    >
                        <div className="flex-none w-8 text-center text-sm font-bold text-muted-foreground group-hover:text-white transition-colors">
                            #{entry.rank || actualRank}
                        </div>
                        
                        <div className="flex-none w-10 h-10 border border-white/10 group-hover:border-primary/50 transition-colors rounded-full overflow-hidden flex items-center justify-center bg-violet-500/10">
                            {entry.profileImage ? (
                              <img 
                                src={typeof entry.profileImage === 'string' ? entry.profileImage : (entry.profileImage as any)?.url} 
                                alt={entry.username} 
                                className="w-full h-full object-cover" 
                              />
                            ) : (
                              <Users className="w-5 h-5 text-violet-400" />
                            )}
                        </div>

                        <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4">
                            <div>
                              <Link href={`/users/${entry.username}`} className="hover:underline decoration-white/30 underline-offset-2">
                                <h4 className="text-sm font-bold truncate text-white">{entry.username}</h4>
                              </Link>
                              {joulesToOvertake > 0 && (
                                <div className="text-[10px] text-muted-foreground mt-0.5">
                                  +{joulesToOvertake.toLocaleString()} to overtake #{actualRank - 1}
                                </div>
                              )}
                            </div>
                            <div className="flex items-center gap-2 mt-0.5">
                                <RankBadge rank={entry.rankTitle as any} size="sm" showLabel={false} />
                                {entry.currentStreak > 0 && <span className="text-[10px] text-orange-400 flex items-center gap-0.5">{entry.currentStreak}<Flame className="w-3 h-3" /></span>}
                            </div>
                        </div>

                        <div className="text-right flex items-center gap-2 bg-black/20 px-3 py-1.5 rounded-lg border border-white/5">
                             <span className="text-sm font-bold text-emerald-400">
                                {(tab === "global" ? entry.totalCoins : entry.weeklyCoins).toLocaleString()}
                            </span>
                            <img src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="Joule" className="w-4 h-4" />
                        </div>
                    </motion.div>
                  )
                })}
              </div>

            </div>
          )}
        </div>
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

// ------------------------------------------------------------------
// Sub-components for Legendary Leaderboard (Copied from Community)
// ------------------------------------------------------------------

function PodiumStep({ earner, rank, delay, filter = 'week', nextEarnerEarnings }: { earner: any; rank: number; delay: number; filter?: string; nextEarnerEarnings?: number }) {
    const isFirst = rank === 1;
    const isSecond = rank === 2;
    const isThird = rank === 3;

    // Calculate overtake
    const joulesToOvertake = nextEarnerEarnings ? (nextEarnerEarnings - earner.earnings + 1) : 0;
    const cn = (...classes: any[]) => classes.filter(Boolean).join(" ");
    
    return (
        <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay, type: "spring", stiffness: 80, damping: 20 }}
            className={cn(
                "relative flex flex-col items-center justify-end shrink-0 group",
                isFirst ? "w-[35%] z-30 -mx-2" : "w-[28%] z-10"
            )}
        >
            {/* Avatar & Crown Container */}
            <div className="relative mb-2 sm:mb-4 flex flex-col items-center">
                {isFirst && (
                    <motion.div 
                        initial={{ opacity: 0, scale: 0, rotate: -20 }}
                        animate={{ opacity: 1, scale: 1, rotate: 0 }}
                        transition={{ delay: delay + 0.4, type: "spring" }}
                        className="absolute -top-10 sm:-top-14 text-yellow-500 drop-shadow-[0_0_15px_rgba(234,179,8,0.8)] z-50"
                    >
                         <svg className="w-8 h-8 sm:w-12 sm:h-12 fill-yellow-400" viewBox="0 0 24 24" fill="currentColor"><path d="M5 16L3 5L8.5 10L12 4L15.5 10L21 5L19 16H5M19 19C19 19.6 18.6 20 18 20H6C5.4 20 5 19.6 5 19V18H19V19Z" /></svg>
                    </motion.div>
                )}
                {(isSecond || isThird) && (
                    <div className={cn("absolute -top-6 sm:-top-8 z-40", isSecond ? "text-gray-300" : "text-orange-700")}>
                         <svg className="w-5 h-5 sm:w-7 sm:h-7 fill-current opacity-80" viewBox="0 0 24 24" fill="currentColor"><path d="M5 16L3 5L8.5 10L12 4L15.5 10L21 5L19 16H5M19 19C19 19.6 18.6 20 18 20H6C5.4 20 5 19.6 5 19V18H19V19Z" /></svg>
                    </div>
                )}

                <div className="relative">
                    <div className={cn(
                        "border-4 relative z-20 rounded-full overflow-hidden flex items-center justify-center bg-violet-500/20",
                        isFirst ? "w-16 h-16 sm:w-24 sm:h-24 border-yellow-400 shadow-[0_0_30px_rgba(234,179,8,0.4)]" :
                        isSecond ? "w-12 h-12 sm:w-20 sm:h-20 border-gray-300 shadow-[0_0_20px_rgba(209,213,219,0.2)]" :
                        "w-12 h-12 sm:w-20 sm:h-20 border-orange-700 shadow-[0_0_20px_rgba(194,65,12,0.2)]"
                    )}>
                        {earner.avatar ? (
                          <img src={typeof earner.avatar === 'string' ? earner.avatar : earner.avatar?.url} alt={earner.name} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-white font-black text-lg">{earner.name?.charAt(0) || 'U'}</span>
                        )}
                    </div>
                    
                    {/* Rank Badge */}
                    <div className={cn(
                        "absolute -bottom-3 left-1/2 -translate-x-1/2 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-black text-white shadow-lg border border-white/20 z-30 whitespace-nowrap",
                        isFirst ? "bg-gradient-to-r from-yellow-600 to-yellow-400" :
                        isSecond ? "bg-gradient-to-r from-gray-500 to-gray-400" :
                        "bg-gradient-to-r from-orange-800 to-orange-600"
                    )}>
                        #{rank}
                    </div>
                </div>
            </div>

            {/* 3D Pedestal */}
            <div className={cn(
                "w-full rounded-t-lg sm:rounded-t-xl relative flex flex-col items-center justify-start pt-6 sm:pt-8 pb-4 shadow-2xl border-t border-white/10 overflow-hidden",
                isFirst ? "h-44 sm:h-56 bg-gradient-to-b from-yellow-500/10 via-yellow-900/30 to-black/80 ring-1 ring-yellow-500/20" :
                isSecond ? "h-36 sm:h-44 bg-gradient-to-b from-gray-400/10 via-gray-800/30 to-black/80 ring-1 ring-gray-400/20" :
                "h-28 sm:h-36 bg-gradient-to-b from-orange-700/10 via-orange-900/30 to-black/80 ring-1 ring-orange-800/20"
            )}>
                <div className="relative z-10 text-center px-1 w-full space-y-1">
                    <Link href={`/users/${earner.name}`} className="hover:underline decoration-white/30 underline-offset-2">
                        <h4 className="font-black text-xs sm:text-base text-white truncate px-2">{earner.name}</h4>
                    </Link>
                    <div className="flex items-center justify-center gap-1.5 py-1">
                        <span className={cn("font-black text-base sm:text-xl", 
                            isFirst ? "text-yellow-400" : isSecond ? "text-gray-200" : "text-orange-400"
                        )}>
                            {earner.earnings.toLocaleString()}
                        </span>
                        <img src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="Joule" className="w-4 h-4" />
                    </div>
                    <div className="text-[8px] sm:text-[10px] text-white/40 font-medium">Joules Earned</div>

                    {!isFirst && joulesToOvertake > 0 && (
                      <div className="mt-2 pt-1 border-t border-white/5 text-[9px] text-white/50 w-full px-2">
                         <span><span className="text-white/80 font-bold">+{joulesToOvertake.toLocaleString()}</span> to overtake #{rank - 1}</span>
                      </div>
                    )}
                    {isFirst && (
                       <div className="mt-2 pt-1 border-t border-white/5 text-[9px] text-yellow-500/50 w-full px-2 animate-pulse">
                         Leading Player
                       </div>
                    )}
                </div>
            </div>
        </motion.div>
    );
}
