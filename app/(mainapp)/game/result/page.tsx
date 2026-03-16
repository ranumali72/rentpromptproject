"use client"

import React, { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import ScoreReveal from "@/components/game/ScoreReveal"
import CoinRain from "@/components/game/CoinRain"
import RankBadge from "@/components/game/RankBadge"
import { Trophy, RefreshCw, BarChart2, ChevronRight } from "lucide-react"

interface GameResult {
  similarityScore: number
  coinsEarned: number
  baseCoins: number
  bonusCoins: number
  bonusReasons: string[]
  grade: string
  targetPrompt: string
  targetImageUrl: string
  userImageUrl: string
  newStreak: number
  newRank: string
  newTotalCoins: number
}

export default function GameResultPage() {
  const router = useRouter()
  const [result, setResult] = useState<GameResult | null>(null)
  const [showCoins, setShowCoins] = useState(false)
  const [showImages, setShowImages] = useState(false)
  const [slider, setSlider] = useState(50)

  useEffect(() => {
    const raw = sessionStorage.getItem("gameResult")
    if (!raw) {
      router.replace("/game")
      return
    }
    setResult(JSON.parse(raw))
  }, [router])

  const handleScoreComplete = () => {
    setTimeout(() => setShowCoins(true), 300)
    setTimeout(() => setShowImages(true), 800)
  }

  if (!result) {
    return (
      <div className="min-h-screen bg-[#070010] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-violet-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#070010] text-white px-4 pt-24 pb-10">
      <CoinRain active={showCoins} coins={result.coinsEarned} />

      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <h1 className="text-3xl font-black text-white mb-2">🎮 Round Complete!</h1>
          <p className="text-[hsl(var(--muted-foreground))]">Here's how you did</p>
        </motion.div>

        {/* Score + Grade */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="flex justify-center"
        >
          <ScoreReveal
            score={result.similarityScore}
            grade={result.grade}
            onComplete={handleScoreComplete}
          />
        </motion.div>

        {/* Coins earned */}
        <AnimatePresence>
          {showCoins && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-gradient-to-r from-yellow-500/10 to-amber-500/10 border border-yellow-500/30 rounded-2xl p-6 text-center"
            >
              <div className="text-5xl font-black text-yellow-300 mb-1">
                +{result.coinsEarned} 🪙
              </div>
              <div className="text-sm text-[hsl(var(--muted-foreground))]">
                {result.baseCoins} base + {result.bonusCoins} bonus coins
              </div>
              {result.bonusReasons.length > 0 && (
                <div className="mt-3 flex flex-wrap justify-center gap-2">
                  {result.bonusReasons.map((reason, i) => (
                    <span key={i} className="bg-yellow-500/20 text-yellow-300 text-xs font-semibold px-3 py-1 rounded-full">
                      {reason}
                    </span>
                  ))}
                </div>
              )}

              {/* Streak + Rank */}
              <div className="mt-4 flex items-center justify-center gap-6">
                {result.newStreak > 0 && (
                  <div className="text-center">
                    <div className="text-2xl font-black text-orange-400">{result.newStreak}🔥</div>
                    <div className="text-xs text-[hsl(var(--muted-foreground))]">Current Streak</div>
                  </div>
                )}
                <div className="text-center">
                  <RankBadge rank={result.newRank as any} size="sm" animate />
                  <div className="text-xs text-[hsl(var(--muted-foreground))] mt-1">Your Rank</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-black text-violet-300">{result.newTotalCoins}</div>
                  <div className="text-xs text-[hsl(var(--muted-foreground))]">Total Coins</div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Image Comparison */}
        <AnimatePresence>
          {showImages && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <h2 className="text-lg font-bold text-white text-center">Image Comparison</h2>

              {/* Slider comparison */}
              <div className="relative aspect-square max-w-lg mx-auto rounded-2xl overflow-hidden border border-[hsl(var(--border))]">
                {/* Target */}
                <img src={result.targetImageUrl} alt="Target" className="absolute inset-0 w-full h-full object-cover" />
                {/* User image with clip */}
                <div className="absolute inset-0 overflow-hidden" style={{ clipPath: `inset(0 ${100 - slider}% 0 0)` }}>
                  <img src={result.userImageUrl} alt="Yours" className="absolute inset-0 w-full h-full object-cover" />
                </div>
                {/* Divider line */}
                <div className="absolute top-0 bottom-0" style={{ left: `${slider}%`, transform: "translateX(-50%)" }}>
                  <div className="w-0.5 h-full bg-white shadow-lg" />
                  <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-xl">
                    <svg className="w-4 h-4 text-gray-800" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8 9l-3 3 3 3M16 9l3 3-3 3" />
                    </svg>
                  </div>
                </div>
                {/* Labels */}
                <div className="absolute top-3 left-3 bg-black/60 rounded-full px-2 py-0.5 text-xs font-bold">🎯 Target</div>
                <div className="absolute top-3 right-3 bg-black/60 rounded-full px-2 py-0.5 text-xs font-bold">✅ Yours</div>
              </div>

              {/* Slider control */}
              <div className="max-w-lg mx-auto px-4">
                <input
                  type="range" min={0} max={100} value={slider}
                  onChange={(e) => setSlider(Number(e.target.value))}
                  className="w-full accent-violet-500"
                />
                <div className="flex justify-between text-xs text-[hsl(var(--muted-foreground))]">
                  <span>🎯 Target</span>
                  <span>Drag to compare</span>
                  <span>✅ Yours</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Target Prompt Reveal */}
        <AnimatePresence>
          {showImages && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="bg-[hsl(var(--card))] border border-violet-500/30 rounded-2xl p-6"
            >
              <h3 className="text-sm font-bold text-violet-300 mb-2 uppercase tracking-wider">
                🔑 Target Prompt Revealed
              </h3>
              <p className="text-white font-medium leading-relaxed">
                "{result.targetPrompt}"
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Action Buttons */}
        <AnimatePresence>
          {showImages && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="flex flex-col sm:flex-row gap-4"
            >
              <button
                onClick={() => {
                  sessionStorage.removeItem("gameResult")
                  router.push("/game")
                }}
                className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white font-bold py-4 rounded-2xl transition-all shadow-lg shadow-violet-500/20"
              >
                <RefreshCw className="w-5 h-5" />
                Play Again
              </button>
              <button
                onClick={() => {
                  sessionStorage.removeItem("gameResult")
                  router.push("/game/leaderboard")
                }}
                className="flex-1 flex items-center justify-center gap-2 bg-[hsl(var(--card))] border border-[hsl(var(--border))] hover:border-violet-500/50 text-white font-bold py-4 rounded-2xl transition-all"
              >
                <Trophy className="w-5 h-5 text-yellow-400" />
                Leaderboard
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  sessionStorage.removeItem("gameResult")
                  router.push("/game/stats")
                }}
                className="flex-1 flex items-center justify-center gap-2 bg-[hsl(var(--card))] border border-[hsl(var(--border))] hover:border-violet-500/50 text-white font-bold py-4 rounded-2xl transition-all"
              >
                <BarChart2 className="w-5 h-5 text-blue-400" />
                My Stats
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
