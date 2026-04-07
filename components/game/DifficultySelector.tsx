"use client"

import React, { useState, useEffect } from "react"
import Image from "next/image"
import { useRouter, useSearchParams } from "next/navigation"
import { motion } from "framer-motion"
import Link from "next/link"
import { startGameRound, fetchGameDashboardStats } from "@/services/game/gameService"
import { buildLeaderboardChallengeMessage, copyLeaderboardShareLink, shareLeaderboardNative } from "@/lib/gameShare"
import { toast } from "sonner"
import { Zap, Brain, Flame, Clock, ChevronRight, Trophy, Star, Bolt, User, Sparkles, Share2, Copy, Swords, LayoutGrid } from "lucide-react"
import { Button } from "@/components/ui/button"
// import StreakCard from "./StreakCard"
// import LivePlayersCard from "./LivePlayersCard"

type Difficulty = 'easy' | 'medium' | 'hard'

const difficultyConfig = {
  easy: {
    label: "Cadet",
    label2: "Easy",
    icon: <Zap className="w-8 h-8" />,
    description: "Simple scenes, 1–2 subjects, basic colors",
    example: '"A single red apple resting on a white marble tabletop. The background is slightly blurred."',
    timeLimit: "60 seconds",
    maxCoins: 10,
    orbColor1: "bg-emerald-500/10 group-hover:bg-emerald-500/20",
    orbColor2: "bg-teal-500/10 group-hover:bg-teal-500/20",
    borderColor: "border-emerald-500/20 hover:border-emerald-500/50",
    glowColor: "hover:shadow-[0_0_50px_-12px_rgba(16,185,129,0.25)]",
    iconColor: "text-emerald-400",
    badgeColor: "bg-emerald-500/10 text-emerald-300 border border-emerald-500/20",
    gradient: "from-emerald-500 to-teal-500",
  },
  medium: {
    label: "Warrior",
    label2: "Medium",
    icon: <Brain className="w-8 h-8" />,
    description: "Scene + mood + basic style hint",
    example: '"A warrior standing on a mountain peak at dawn, silhouette against golden light, epic and powerful atmosphere"',
    timeLimit: "3 minutes",
    maxCoins: 20,
    orbColor1: "bg-violet-500/10 group-hover:bg-violet-500/20",
    orbColor2: "bg-fuchsia-500/10 group-hover:bg-fuchsia-500/20",
    borderColor: "border-violet-500/20 hover:border-violet-500/50",
    glowColor: "hover:shadow-[0_0_50px_-12px_rgba(139,92,246,0.25)]",
    iconColor: "text-violet-400",
    badgeColor: "bg-violet-500/10 text-violet-300 border border-violet-500/20",
    gradient: "from-violet-500 to-purple-500",
  },
  hard: {
    label: "Legend",
    label2: "Hard",
    icon: <Flame className="w-8 h-8" />,
    description: "Artistic style, detailed composition, lighting",
    example: '"A phoenix being reborn from intense flames, ultra-detailed feathers, cinematic volumetric lighting, photorealistic style"',
    timeLimit: "5 minutes",
    maxCoins: 50,
    orbColor1: "bg-orange-500/10 group-hover:bg-orange-500/20",
    orbColor2: "bg-red-500/10 group-hover:bg-red-500/20",
    borderColor: "border-orange-500/20 hover:border-orange-500/50",
    glowColor: "hover:shadow-[0_0_50px_-12px_rgba(249,115,22,0.25)]",
    iconColor: "text-orange-400",
    badgeColor: "bg-orange-500/10 text-orange-300 border border-orange-500/20",
    gradient: "from-orange-500 to-red-500",
  },
}

const getRandomPlayingNow = () => Math.floor(Math.random() * (120 - 5 + 1)) + 5


export default function DifficultySelector() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [loading, setLoading] = useState<Difficulty | null>(null)
  const [livePlayers, setLivePlayers] = useState({ easy: 0, medium: 0, hard: 0, total: 0 })
  const [playingNow, setPlayingNow] = useState<number | null>(null)
  const [topUser, setTopUser] = useState<{ username: string; totalEarned: number } | null>(null)
  const [dailyTopEarners, setDailyTopEarners] = useState<Array<{ rank: number; username: string; totalEarned: number; gamesCount: number; profileImage?: string | null }>>([])
  const [totalJoules, setTotalJoules] = useState(0)
  const [dailyResetCountdown, setDailyResetCountdown] = useState("--h --m")
  const [strikeInfo, setStrikeInfo] = useState<{ strikeCount: number; strikeStatus: string } | null>(null)
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [challengeMessage, setChallengeMessage] = useState<string | null>(null)

  const categories = ['all', 'nature', 'architecture', 'abstract', 'portrait', 'fantasy', 'art', 'food', 'people', 'animals', 'space', 'technology']

  useEffect(() => {
    const loadStats = async () => {
      try {
        const dashboardData = await fetchGameDashboardStats()

        if (dashboardData?.live_players) {
          setLivePlayers(dashboardData.live_players)
        }

        if (dashboardData?.strike_info) {
          setStrikeInfo({
            strikeCount: dashboardData.strike_info.strikeCount,
            strikeStatus: dashboardData.strike_info.strikeStatus,
          })
        }

        const earningUsers = dashboardData?.daily_stats || []
        if (earningUsers.length > 0) {
          setTopUser({ username: earningUsers[0].username, totalEarned: earningUsers[0].totalEarned })
        } else {
          setTopUser(null)
        }

        setDailyTopEarners(earningUsers)

        const total = earningUsers.reduce((sum: number, usr: any) => sum + (usr.totalEarned || 0), 0)
        setTotalJoules(total)

      } catch (err) {
        console.error('Error loading game top stats', err)
      }
    }

    const updateReset = () => {
      const now = new Date()
      const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
      const diffMs = nextMidnight.getTime() - now.getTime()
      const hours = Math.floor(diffMs / (1000 * 60 * 60))
      const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60))
      setDailyResetCountdown(`${hours}h ${mins}m`)
    }

    loadStats()
    setPlayingNow(getRandomPlayingNow())
    updateReset()
    // no polling for dashboard stats after initial load
    const resetInterval = setInterval(updateReset, 60 * 1000)
    const playingNowInterval = setInterval(() => {
      setPlayingNow(getRandomPlayingNow())
    }, 3.5 * 60 * 1000) // 3.5 minutes

    return () => {
      clearInterval(resetInterval)
      clearInterval(playingNowInterval)
    }
  }, [])

  useEffect(() => {
    if (!searchParams.get("challenge")) {
      setChallengeMessage(null)
      return
    }

    const message = buildLeaderboardChallengeMessage(new URLSearchParams(searchParams.toString()))
    setChallengeMessage(message)

    const cacheKey = `game-challenge:${searchParams.toString()}`
    if (sessionStorage.getItem(cacheKey)) return

    toast.success(message)
    sessionStorage.setItem(cacheKey, "1")
  }, [searchParams])

  const handleSelect = async (difficulty: Difficulty) => {
    setLoading(difficulty)
    try {
      const userRes = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL || 'http://localhost:3001'}/api/users/meapi`, { credentials: 'include' });
      const userData = await userRes.json();
      
      if (!userRes.ok || (!userData.data && !userData.user)) {
        toast.error("Please login to start the game")
        router.push(`/sign-in?from=/ai-games/say-what-you-see`)
        setLoading(null)
        return
      }

      const data = await startGameRound(difficulty, selectedCategory === 'all' ? undefined : selectedCategory)
      sessionStorage.setItem('gameRound', JSON.stringify({
        roundId: data.roundId,
        targetImageUrl: data.targetImageUrl,
        timeLimit: data.timeLimit,
        difficulty,
        category: selectedCategory === 'all' ? 'general' : selectedCategory,
      }))
      router.push(`/ai-games/say-what-you-see/play`)
    } catch (err: any) {
      toast.error(err.message || "Failed to start game")
      if (err.message?.toLowerCase().includes("unauthorized") || err.message?.toLowerCase().includes("login")) {
        router.push(`/sign-in?from=/ai-games/say-what-you-see`)
      }
      setLoading(null)
    }
  }

  const handleShareNative = async (entry: { username: string; rank: number; totalEarned: number; gamesCount: number }) => {
    try {
      const shared = await shareLeaderboardNative({
        username: entry.username,
        rank: entry.rank,
        totalEarned: entry.totalEarned,
        gamesCount: entry.gamesCount,
      })

      if (!shared) {
        await copyLeaderboardShareLink({
          username: entry.username,
          rank: entry.rank,
          totalEarned: entry.totalEarned,
          gamesCount: entry.gamesCount,
        })
        toast.success("Share message copied")
      }
    } catch {
      try {
        await copyLeaderboardShareLink({
          username: entry.username,
          rank: entry.rank,
          totalEarned: entry.totalEarned,
          gamesCount: entry.gamesCount,
        })
        toast.success("Share message copied")
      } catch {
        toast.error("Couldn't share challenge")
      }
    }
  }

  const handleCopyShare = async (entry: { username: string; rank: number; totalEarned: number; gamesCount: number }) => {
    try {
      await copyLeaderboardShareLink({
        username: entry.username,
        rank: entry.rank,
        totalEarned: entry.totalEarned,
        gamesCount: entry.gamesCount,
      })
      toast.success("Challenge link copied")
    } catch {
      toast.error("Couldn't copy challenge link")
    }
  }

  return (
    <div className="min-h-screen bg-[#070010] px-4 pt-24 pb-12">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-10"
      >
        <div className="inline-flex items-center gap-2 bg-violet-500/10 border border-violet-500/30 rounded-full px-4 py-1.5 mb-4">
          <Star className="w-4 h-4 text-violet-400" />
          <span className="text-sm text-violet-300 font-medium">AI Image Prompt Challenge</span>
        </div>
        <h1 className="text-4xl md:text-6xl font-black text-white mb-4 tracking-tight">
          Say{" "}
          <span className="text-secondary-foreground">What You See</span>
        </h1>
        <p className="text-[hsl(var(--muted-foreground))] text-lg max-w-xl mx-auto mb-6">
          An AI-generated image is shown. Write the prompt that could recreate it.
          Earn joules based on how close your image looks!
        </p>

        {challengeMessage && (
          <div className="max-w-3xl mx-auto mb-6 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100">
            <span className="font-semibold">Challenge received:</span> {challengeMessage}
          </div>
        )}

        {/* top summary row container uniform width */}
        <div className="max-w-5xl mx-auto w-full">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-4 text-xs sm:text-sm">
            <div className="bg-black/40 border border-white/10 rounded-full px-4 py-2 inline-flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-white font-semibold">{playingNow ?? '—'}</span>
              <span className="text-gray-300">playing now</span>
            </div>
           
            <div className="bg-black/40 border border-white/10 rounded-full px-4 py-2 inline-flex items-center gap-2">
              <Trophy className="w-4 h-4 text-yellow-400" />
              <span className="text-white font-semibold">Top today:</span>
              <span className="text-violet-300">{topUser?.username || '—'}</span>
            </div>
            <div className="bg-black/40 border border-white/10 rounded-full px-4 py-2 inline-flex items-center gap-2">
             
              <Image
                src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                width={16}
                height={16}
                alt="Joules"
                className="object-contain"
              />
              <span className="text-white font-semibold">{totalJoules.toLocaleString()}</span>
              <span className="text-gray-300">Joules awarded today</span>
            </div>
          </div>

          <div className={`rounded-2xl px-4 py-2 mb-4 text-sm text-white flex items-center justify-between gap-2 border ${
            strikeInfo?.strikeStatus === 'safe'
              ? 'bg-emerald-500/10 border-emerald-500/30'
              : strikeInfo?.strikeStatus === 'in_danger'
              ? 'bg-amber-500/10 border-amber-500/30'
              : strikeInfo?.strikeStatus === 'broken'
              ? 'bg-red-500/10 border-red-500/30'
              : 'bg-[#1c1232] border-[#372c4f]'
          }`}>
            <div className="flex items-center gap-2">
              {strikeInfo?.strikeStatus === 'safe' && <Flame className="w-4 h-4 text-emerald-400" />}
              {strikeInfo?.strikeStatus === 'in_danger' && <Flame className="w-4 h-4 text-amber-400 animate-pulse" />}
              {strikeInfo?.strikeStatus === 'broken' && <Sparkles className="w-4 h-4 text-red-400" />}
              {(!strikeInfo || strikeInfo?.strikeStatus === 'no_streak') && <Sparkles className="w-4 h-4 text-gray-400" />}
              <span className="font-semibold">
                {!strikeInfo || strikeInfo.strikeStatus === 'no_streak'
                  ? 'No streak yet — start playing!'
                  : strikeInfo.strikeStatus === 'broken'
                  ? ' Streak broken! Start a new one today'
                  : strikeInfo.strikeStatus === 'in_danger'
                  ? ` ${strikeInfo.strikeCount}-day streak in danger!`
                  : `You're on a ${strikeInfo.strikeCount}-day streak!`}
              </span>
            </div>
            {strikeInfo?.strikeStatus === 'safe' && (
              <div className="text-right text-emerald-300 text-xs sm:text-sm">Streak safe ✓</div>
            )}
            {strikeInfo?.strikeStatus === 'in_danger' && (
              <div className="text-right text-amber-300 text-xs sm:text-sm">Play today to keep it alive · +10 Joules</div>
            )}
            {(!strikeInfo || strikeInfo.strikeStatus === 'no_streak' || strikeInfo.strikeStatus === 'broken') && (
              <div className="text-right text-gray-400 text-xs sm:text-sm">Play now to build a streak</div>
            )}
          </div>
        </div>

        <div className="max-w-5xl mx-auto w-full">
          <div className="bg-[#15102a] border border-[#352c45] rounded-2xl px-4 py-3 mb-5 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wide">Daily Challenge</p>
              <p className="text-xl sm:text-2xl font-black leading-tight">Reset in {dailyResetCountdown}</p>
              <p className="text-xs sm:text-sm text-gray-300 mt-1">Complete 3 rounds today · Earn 200 bonus joules + exclusive badge</p>
            </div>
            <button
              onClick={() => {
                const cardsSection = document.getElementById('difficulty-cards')
                if (cardsSection) {
                  cardsSection.scrollIntoView({ behavior: 'smooth', block: 'start' })
                } else {
                  router.push('/ai-games/say-what-you-see/play')
                }
              }}
              className="text-white bg-violet-500 hover:bg-violet-400 px-5 py-2 rounded-full font-bold text-sm whitespace-nowrap"
            >
              Play Now
            </button>
          </div>

          <div className="flex flex-wrap justify-center gap-2 mb-8 text-xs">
            {categories.map((cat) => {
              const isActive = selectedCategory === cat
              const label = cat.charAt(0).toUpperCase() + cat.slice(1)
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1 rounded-full border text-white ${
                    isActive
                      ? 'bg-violet-500 border-violet-400 text-white'
                      : 'border-white/10 bg-white/5 hover:bg-white/10'
                  }`}
                >
                  {label}
                </button>
              )
            })}
          </div>
        </div>
      </motion.div>

      {/* Difficulty Cards */}
      <div id="difficulty-cards" className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {(Object.entries(difficultyConfig) as [Difficulty, typeof difficultyConfig.easy][]).map(
          ([key, cfg], i) => (
            <motion.button
              key={key}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ scale: 1.02, y: -4 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleSelect(key)}
              disabled={loading !== null}
              className={`
                relative text-left rounded-3xl border border-white/5
                bg-[#0e061b] hover:bg-[#130924]
                transition-all duration-300
                disabled:opacity-60 disabled:cursor-not-allowed
                p-6 flex flex-col
              `}
            >
              <div className={`${cfg.iconColor} mb-4`}>{cfg.icon}</div>
              
              <div className="flex items-start justify-between mb-3 w-full gap-2">
                <h3 className="text-2xl font-bold text-white">{cfg.label}</h3>
                <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${cfg.badgeColor} flex items-center`}>
                  Up to {cfg.maxCoins}
                  <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="Coin" width={14} height={14} className="inline-block ml-1" />
                </span>
              </div>
              
              <p className="text-sm text-[#a1a1aa] mb-4 h-10 line-clamp-2">{cfg.description}</p>
              
              <p className="text-[13px] text-[#71717a] italic mb-6 min-h-[40px]">
                eg: {cfg.example}
              </p>

              <div className="flex items-center gap-2 mb-6">
                <Clock className="w-4 h-4 text-[#71717a]" />
                <span className="text-sm font-medium text-[#a1a1aa]">{cfg.timeLimit}</span>
              </div>

              <div className="mt-auto w-full inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium h-11 px-8 bg-gradient-to-tr from-violet-500 to-primary to-40% hover:opacity-80 transition-all duration-300 text-primary-foreground hover:-translate-y-1">
                {loading === key ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Start {cfg.label2}</span>
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </>
                )}
              </div>
            </motion.button>
          )
        )}
      </div>

      {/* Leaderboard section */}
      <div className="max-w-5xl mx-auto bg-[#110d22] border border-[#372c4f] rounded-2xl p-5 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold text-white">Today’s Leaderboard</h2>
            <p className="text-sm text-gray-400">Top 4 players from today’s game sessions</p>
          </div>
          <Link href="/community#leaderboard" className="text-sm font-semibold text-violet-400 hover:text-violet-300">View full →</Link>
        </div>

        <div className="space-y-2">
          {dailyTopEarners.slice(0, 4).map((entry) => (
            <div key={entry.rank} className="flex flex-col gap-3 rounded-xl bg-[#120c1f] p-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-sm font-bold text-violet-300">#{entry.rank}</span>
                <span className="text-sm text-white truncate">{entry.username}</span>
              </div>
              <div className="flex items-center justify-between gap-2 sm:justify-end">
                <div className="text-left sm:text-right">
                <p className="text-sm font-semibold text-white whitespace-nowrap">{entry.totalEarned.toLocaleString()} <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="Coin" width={14} height={14} className="inline-block ml-1" />
 </p>
                  <p className="text-xs text-gray-400">{entry.gamesCount} games</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    onClick={() => handleShareNative(entry)}
                    className="inline-flex h-10 px-3 sm:px-0 sm:w-9 sm:h-9 items-center justify-center gap-1.5 rounded-xl sm:rounded-full border border-violet-500/30 bg-violet-500/15 text-violet-100 transition-colors hover:bg-violet-500/25"
                    aria-label={`Share ${entry.username}'s challenge`}
                  >
                    <Share2 className="h-4 w-4 text-violet-100 stroke-[2.25]" />
                    <span className="text-xs font-semibold sm:hidden">Share</span>
                  </button>
                  <button
                    onClick={() => handleCopyShare(entry)}
                    className="inline-flex h-10 px-3 sm:px-0 sm:w-9 sm:h-9 items-center justify-center gap-1.5 rounded-xl sm:rounded-full border border-white/15 bg-white/10 text-white transition-colors hover:bg-white/15"
                    aria-label={`Copy ${entry.username}'s challenge link`}
                  >
                    <Copy className="h-4 w-4 text-white stroke-[2.25]" />
                    <span className="text-xs font-semibold sm:hidden">Copy</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
          {dailyTopEarners.length === 0 && <p className="text-sm text-gray-400">Play now to fill the leaderboard.</p>}
        </div>
      </div>

      {/* Prompt Battle & Remix Widgets */}
      <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 mb-8 relative z-10">

        {/* Prompt Battle Card */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          whileHover={{ y: -5 }}
          className="group relative overflow-hidden rounded-3xl border border-purple-500/30 bg-gradient-to-br from-card/90 to-card/50 backdrop-blur-xl shadow-[0_0_30px_rgba(168,85,247,0.15)] hover:shadow-[0_0_50px_rgba(168,85,247,0.25)] transition-all"
        >
          {/* Most Competitive Badge */}
          <div className="absolute top-0 right-0 bg-gradient-to-l from-purple-600 to-violet-600 text-white text-[10px] px-3 py-1 rounded-bl-xl font-black uppercase tracking-wider z-20 shadow-lg">
            Most Competitive
          </div>

          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

          <div className="relative p-8 h-full flex flex-col justify-between min-h-[300px]">
            <div className="space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center shadow-lg shadow-purple-500/30 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500">
                <Swords className="w-8 h-8 text-white animate-pulse" />
              </div>
              <div>
                <h3 className="text-2xl font-black mb-2 group-hover:text-purple-400 transition-colors tracking-tight">Prompt Battle Arena</h3>
                <ul className="space-y-2 text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                    <span>Compete with top creators</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                    <span className="text-foreground font-medium">Win votes & climb ranks</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <span className="text-emerald-400 font-bold">Earn instant Joules</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-8">
              <Link href="/generate/ai-chat?mode=battle">
                <Button variant="outline" size="lg" className="w-full sm:w-auto transition-all duration-200 ease-in-out transform hover:-translate-y-1">
                  Enter Arena <Swords className="w-4 h-4 ml-2" />
                  <span className="absolute inset-x-0 w-3/4 mx-auto -bottom-px bg-gradient-to-r from-transparent via-indigo-500 to-transparent h-px" />
                </Button>
              </Link>
            </div>

            {/* Decorative Background */}
            <Swords className="absolute -bottom-10 -right-10 w-64 h-64 text-purple-500/5 rotate-12 group-hover:rotate-6 transition-transform duration-700" />
          </div>
        </motion.div>

        {/* Remix Station Card */}
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          whileHover={{ y: -5 }}
          className="group relative overflow-hidden rounded-3xl border border-violet-500/30 bg-gradient-to-br from-card/80 to-card/40 backdrop-blur-xl shadow-[0_0_30px_rgba(139,92,246,0.15)] hover:shadow-[0_0_50px_rgba(139,92,246,0.25)] transition-all"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-violet-500/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

          <div className="relative p-8 h-full flex flex-col justify-between min-h-[300px]">
            <div className="space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-500/20 group-hover:scale-110 transition-transform duration-500">
                <LayoutGrid className="w-7 h-7 text-white" />
              </div>
              <div>
                <h3 className="text-2xl font-bold mb-2 group-hover:text-violet-400 transition-colors">Remix Station</h3>
                <ul className="space-y-2 text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />
                    <span>Remix trending prompts</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />
                    <span className="text-foreground font-medium">Gain instant visibility</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                    <span className="text-purple-400 font-bold">Earn passive income</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-8">
              <Link href="/generate/ai-chat?mode=remix">
                <Button variant="gradient" size="lg" className="w-full sm:w-auto inline-flex items-center text-center justify-center gap-2 transition-all duration-200 ease-in-out transform hover:-translate-y-1">
                  Start Remixing <LayoutGrid className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>

            {/* Decorative Background */}
            <LayoutGrid className="absolute -bottom-10 -right-10 w-64 h-64 text-violet-500/5 rotate-12 group-hover:rotate-6 transition-transform duration-700" />
          </div>
        </motion.div>

      </div>

    </div>
  )
}
