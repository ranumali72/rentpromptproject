"use client"

import React, { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import ScoreReveal from "@/components/game/ScoreReveal"
import CoinRain from "@/components/game/CoinRain"
import RankBadge from "@/components/game/RankBadge"
import PromptAnalyzerCard, { PromptAnalysis } from "@/components/game/PromptAnalyzerCard"
import { Trophy, RefreshCw, BarChart2, ChevronRight, Coins, Target, CheckCircle2, Flame, MessageSquare, Key, Gamepad2, Sparkles, Calendar, Gift } from "lucide-react"
import { BackButton } from "@/components/ui/helper/backbutton"
import { useAuthModal } from "@/components/Auth/AuthModal"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import AudioButton from "@/components/game/AudioButton"
import ShareResultButton from "@/components/game/ShareResultButton"

const getBonusReasonIcon = (reason: string) => {
  const r = reason.toLowerCase()
  if (r.includes("streak")) return <Flame className="w-3.5 h-3.5 text-orange-400" />
  if (r.includes("perfect")) return <Target className="w-3.5 h-3.5 text-red-400" />
  if (r.includes("first game") && r.includes("daily")) return <Calendar className="w-3.5 h-3.5 text-blue-400" />
  if (r.includes("first") && r.includes("game")) return <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
  return <Coins className="w-3.5 h-3.5 text-yellow-400" />
}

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
  userPrompt?: string
  newStreak: number
  newRank: string
  newTotalCoins: number
  isGuestRound?: boolean
  promptAnalysis?: PromptAnalysis
  difficulty?: string
  category?: string
}

export default function GameResultPage() {
  const router = useRouter()
  const { openModal } = useAuthModal()
  const [result, setResult] = useState<GameResult | null>(null)
  const [showCoins, setShowCoins] = useState(false)
  const [showImages, setShowImages] = useState(false)
  const [slider, setSlider] = useState(50)

  useEffect(() => {
    const raw = sessionStorage.getItem("gameResult")
    if (!raw) {
      router.replace("/ai-games")
      return
    }
    setResult(JSON.parse(raw))
  }, [router])

  const handleScoreComplete = () => {
    setTimeout(() => setShowCoins(true), 300)
    setTimeout(() => setShowImages(true), 800)
    if (result && result.coinsEarned > 0) {
      toast.success(`You won ${result.coinsEarned} Joules!`)
    }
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

      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row items-center justify-between gap-4"
        >
          {/* Left: Back + Title */}
          <div className="flex items-center gap-2 sm:gap-3 w-full md:w-auto">
            <BackButton
              file="ai-games"
              fallbackUrl="/ai-games/say-what-you-see"
              className="border-white/10 bg-white/5 hover:bg-white/10 flex-shrink-0"
            />
            <div className="bg-violet-500/10 border border-violet-500/20 rounded-full p-2 sm:p-3 flex-shrink-0">
              <Gamepad2 className="w-5 h-5 sm:w-7 sm:h-7 text-violet-400" />
            </div>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-2xl font-black text-white truncate">Round Complete!</h1>
              <p className="text-xs sm:text-sm text-[hsl(var(--muted-foreground))] truncate">Here's how you did</p>
            </div>
          </div>

          {/* Right: Action Buttons */}
          <AnimatePresence>
            {showCoins && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="grid grid-cols-2 md:flex md:flex-row gap-2 md:gap-3 w-full md:w-auto"
              >
                {/* <button
                  onClick={() => {
                    const difficulty = result?.difficulty || "easy"
                    const category = result?.category || "all"
                    sessionStorage.removeItem("gameResult")
                    router.push(`/ai-games/say-what-you-see?autoplay=1&difficulty=${difficulty}&category=${category}`)
                  }}
                  className="flex items-center gap-2 bg-gradient-to-tr from-violet-500 to-primary to-40% hover:opacity-80 text-white font-bold px-4 py-2.5 rounded-xl transition-all shadow-lg hover:shadow-[0_0_20px_rgba(139,92,246,0.4)]"
                >
                  <RefreshCw className="w-4 h-4" />
                  Play Again
                </button> */}
                 <Button
                                   onClick={() => {
                    const difficulty = result?.difficulty || "easy"
                    const category = result?.category || "all"
                    sessionStorage.removeItem("gameResult")
                    router.push(`/ai-games/say-what-you-see?autoplay=1&difficulty=${difficulty}&category=${category}`)
                  }}
                variant="gradient"
               size="lg"
              className="inline-flex items-center text-center justify-center gap-1.5 transition-all duration-200 ease-in-out transform hover:-translate-y-1 max-md:flex-1 max-md:px-2 max-md:text-xs max-md:h-10"
            >
               <RefreshCw className="h-4 w-4 flex-shrink-0" />
              Play Again
             
            </Button>
                    <Button
                                      onClick={() => {
                    sessionStorage.removeItem("gameResult")
                    router.push("/community#leaderboard")
                  }}
            variant="outline" size="lg"
              className="transition-all duration-200 ease-in-out transform hover:-translate-y-1 max-md:flex-1 max-md:px-2 max-md:text-xs max-md:h-10 gap-1"
            >
                <Trophy className="h-4 text-yellow-400" />
                Leaderboard
               <span className="absolute inset-x-0 w-3/4 mx-auto -bottom-px bg-gradient-to-r from-transparent via-indigo-500 to-transparent h-px" />
            </Button>

                 {/* <button
                  onClick={() => {
                    sessionStorage.removeItem("gameResult")
                    router.push("/community#leaderboard")
                  }}
                  className="flex items-center gap-2 bg-[hsl(var(--card))] border border-[hsl(var(--border))] hover:border-violet-500/50 text-white font-bold px-4 py-2.5 rounded-xl transition-all"
                >
                  <Trophy className="w-4 h-4 text-yellow-400" />
                  Leaderboard
                </button> */}
                {!result?.isGuestRound && (
                  <Button
                    onClick={() => {
                      sessionStorage.removeItem("gameResult")
                      router.push("/ai-games/stats")
                    }}
                    variant="outline" size="lg"
                    className="transition-all duration-200 ease-in-out transform hover:-translate-y-1 max-md:flex-1 max-md:px-2 max-md:text-xs max-md:h-10 gap-1"
                  >
                    <BarChart2 className="w-4 h-4 text-blue-400" />
                    My Stats
                    <span className="absolute inset-x-0 w-3/4 mx-auto -bottom-px bg-gradient-to-r from-transparent via-indigo-500 to-transparent h-px" />
                  </Button>
                )}
                
                <ShareResultButton
                  targetImageUrl={result.targetImageUrl}
                  userImageUrl={result.userImageUrl}
                  score={result.similarityScore}
                  rank={result.newRank}
                />
                {/* <button
                  onClick={() => {
                    sessionStorage.removeItem("gameResult")
                    router.push("/ai-games/stats")
                  }}
                  className="flex items-center gap-2 bg-[hsl(var(--card))] border border-[hsl(var(--border))] hover:border-violet-500/50 text-white font-bold px-4 py-2.5 rounded-xl transition-all"
                >
                  <BarChart2 className="w-4 h-4 text-blue-400" />
                  My Stats
                </button> */}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Guest CTA banner — shown when round was played without an account */}
        {result.isGuestRound && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-emerald-500/30 bg-gradient-to-r from-emerald-500/10 to-violet-500/10 px-5 py-4 flex flex-col sm:flex-row items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/20 flex-shrink-0">
                <Gift className="h-5 w-5 text-emerald-400" />
              </div>
              <div>
                <p className="font-bold text-white text-sm">
                  You scored {result.similarityScore}%! Create a free account to start earning Joules.
                </p>
                <p className="text-xs text-gray-400 mt-0.5">
                  Logged-in players get <span className="text-emerald-400 font-semibold">1.5× Joule bonus</span> on their first 10 plays · 15 free plays/day
                </p>
              </div>
            </div>
            <div className="flex gap-2 flex-shrink-0">
              <button
                onClick={() => openModal('signup')}
                className="rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 px-4 py-2 text-sm font-bold text-white hover:opacity-90 active:scale-95 transition-all"
              >
                Sign up free
              </button>
              
            </div>
          </motion.div>
        )}

        {/* 2-Column Dashboard Grid on Desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          
          {/* LEFT COLUMN: Score and Reward Stats Unified Card */}
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-[#0d041e]/80 to-[#1b0a33]/60 backdrop-blur-xl border border-violet-500/20 rounded-3xl p-5 md:p-6 flex flex-col lg:flex-row items-center justify-between gap-6 shadow-2xl transition-all duration-300 relative overflow-hidden group">
              {/* Background ambient glows */}
              <div className="absolute -top-10 -right-10 w-40 h-40 bg-violet-500/10 rounded-full blur-3xl -z-10 group-hover:bg-violet-500/20 transition-all duration-500" />
              <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-fuchsia-500/10 rounded-full blur-3xl -z-10 group-hover:bg-fuchsia-500/20 transition-all duration-500" />

              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
                className="flex-shrink-0"
              >
                <ScoreReveal
                  score={result.similarityScore}
                  grade={result.grade}
                  onComplete={handleScoreComplete}
                />
              </motion.div>

              <AnimatePresence>
                {showCoins && (
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex-grow space-y-5 text-center md:text-left w-full"
                  >
                    <div>
                      <div className="text-4xl font-black text-yellow-300 flex items-center justify-center md:justify-start gap-2 tracking-tight">
                        +{result.coinsEarned} 
                        <img 
                          src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} 
                          alt="Coin" 
                          className="w-10 h-10 select-none filter drop-shadow-[0_0_8px_rgba(234,179,8,0.3)] animate-bounce" 
                        />
                      </div>
                      <div className="text-xs text-[hsl(var(--muted-foreground))] mt-1 font-medium">
                        {result.baseCoins} base + {result.bonusCoins} bonus joules
                      </div>
                    </div>

                    {result.bonusReasons.length > 0 && (
                      <div className="flex flex-wrap justify-center md:justify-start gap-1.5">
                        {result.bonusReasons.map((reason, i) => (
                          <span key={i} className="bg-yellow-500/5 text-yellow-300 text-[10px] font-bold px-2.5 py-1 rounded-full border border-yellow-500/10 flex items-center gap-1 shadow-sm">
                            {getBonusReasonIcon(reason)}
                            {reason}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Streak + Rank Segmented Stat Bar */}
                    <div className="flex divide-x divide-violet-500/20 bg-violet-500/5 backdrop-blur-md border border-violet-500/20 rounded-2xl overflow-hidden shadow-[inset_0_0_12px_rgba(139,92,246,0.05)] w-full">
                      {result.newStreak > 0 && (
                        <div className="flex-1 p-1 md:p-2 text-center flex flex-col items-center justify-center gap-1 transition-all duration-300 hover:bg-violet-500/5">
                          <div className="text-lg font-black text-orange-400 flex items-center gap-1 whitespace-nowrap filter drop-shadow-[0_0_8px_rgba(251,146,60,0.2)]">
                            {result.newStreak}
                            <Flame className="w-5 h-5" />
                          </div>
                          <div className="text-[9px] font-black text-violet-300/80 uppercase tracking-wider">Streak</div>
                        </div>
                      )}
                      
                      <div className="flex-1 p-1 md:p-2 text-center flex flex-col items-center justify-center gap-1 transition-all duration-300 hover:bg-violet-500/5">
                        <div className="flex items-center justify-center h-7 filter drop-shadow-[0_0_8px_rgba(139,92,246,0.3)]">
                          <RankBadge rank={result.newRank as any} size="sm" animate showLabel={false} />
                        </div>
                        <div className="text-[9px] font-black text-violet-300/80 uppercase tracking-wider">Rank</div>
                      </div>

                      <div className="flex-1 p-1 md:p-2 text-center flex flex-col items-center justify-center gap-1 transition-all duration-300 hover:bg-violet-500/5">
                        <div className="text-lg font-black text-violet-200 flex items-center justify-center gap-1 whitespace-nowrap filter drop-shadow-[0_0_8px_rgba(196,181,253,0.2)]">
                          {result.newTotalCoins}
                          <img src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="Coin" className="w-4 h-4 inline-block select-none" />
                        </div>
                        <div className="text-[9px] font-black text-violet-300/80 uppercase tracking-wider">Total</div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Prompt Analyzer Feedback */}
            {result.promptAnalysis && (
              <PromptAnalyzerCard 
                analysis={result.promptAnalysis} 
                userPrompt={result.userPrompt} 
                targetPrompt={result.targetPrompt}
              />
            )}


          </div>

          {/* RIGHT COLUMN: Images and Prompts */}
          <div className="space-y-6">
            <AnimatePresence>
              {showImages && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  

                  {/* Slider comparison */}
                  <div className="relative aspect-square max-w-lg mx-auto rounded-3xl overflow-hidden border border-[hsl(var(--border))] shadow-2xl group">
                    {/* Background: Yours */}
                    <img src={result.userImageUrl} alt="Yours" className="absolute inset-0 w-full h-full object-cover" />
                    
                    {/* Foreground: Target */}
                    <div className="absolute inset-0 overflow-hidden" style={{ clipPath: `inset(0 ${100 - slider}% 0 0)` }}>
                      <img src={result.targetImageUrl} alt="Target" className="absolute inset-0 w-full h-full object-cover" />
                    </div>
                    
                    {/* Invisible Range Input for Dragging */}
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={slider}
                      onChange={(e) => setSlider(Number(e.target.value))}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-20 m-0"
                    />

                    {/* Divider line */}
                    <div className="absolute top-0 bottom-0 pointer-events-none z-10" style={{ left: `${slider}%`, transform: "translateX(-50%)" }}>
                      <div className="w-[3px] h-full bg-white shadow-[0_0_10px_rgba(0,0,0,0.5)]" />
                      <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-2xl transition-transform group-active:scale-95 group-hover:scale-110">
                        <svg className="w-4 h-4 text-gray-800" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M8 9l-3 3 3 3M16 9l3 3-3 3" />
                        </svg>
                      </div>
                    </div>

                    {/* Labels */}
                    <div className="absolute top-3 left-3 bg-black/60 backdrop-blur rounded-full px-2.5 py-1 text-xs font-bold flex items-center gap-1.5 z-10 pointer-events-none">
                      <Target className="w-3.5 h-3.5 text-red-400" />
                      Target
                    </div>
                    <div className="absolute top-3 right-3 bg-black/60 backdrop-blur rounded-full px-2.5 py-1 text-xs font-bold flex items-center gap-1.5 z-10 pointer-events-none">
                      <CheckCircle2 className="w-3.5 h-3.5 text-green-400" />
                      Yours
                    </div>
                  </div>

                  {/* Slider control */}
                  <div className="max-w-lg mx-auto px-4">
                    <input
                      type="range" min={0} max={100} value={slider}
                      onChange={(e) => setSlider(Number(e.target.value))}
                      className="w-full accent-violet-500 h-1.5 bg-violet-500/20 rounded-lg appearance-none cursor-pointer"
                    />
                    <div className="flex justify-between text-xs text-[hsl(var(--muted-foreground))]">
                      <span className="flex items-center gap-1"><Target className="w-3.5 h-3.5" /> Target</span>
                      <span>Drag to compare</span>
                      <span className="flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Yours</span>
                    </div>
                  </div>

                  {/* Target & User Prompt Comparison Display */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4"
                  >
                    {/* Target Prompt */}
                    <div className="bg-[#0a0414]/60 backdrop-blur-xl border border-violet-500/20 rounded-2xl p-5 space-y-3 shadow-2xl">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs font-semibold text-white/80 uppercase tracking-wider flex items-center gap-1.5">
                          <Key className="w-4 h-4 text-violet-400" /> Target Prompt Revealed
                        </h3>
                        <AudioButton text={result.targetPrompt} />
                      </div>
                      <p className="text-gray-300 text-sm leading-relaxed">
                        "{result.targetPrompt}"
                      </p>
                    </div>

                    {/* Your Prompt */}
                    <div className="bg-[#0a0414]/60 backdrop-blur-xl border border-violet-500/20 rounded-2xl p-5 space-y-3 shadow-2xl">
                      <h3 className="text-xs font-semibold text-white/80 uppercase tracking-wider flex items-center gap-1.5">
                        <MessageSquare className="w-4 h-4 text-gray-400" /> Your Prompt
                      </h3>
                      <p className="text-gray-300 text-sm leading-relaxed">
                        "{result.userPrompt || "No prompt available"}"
                      </p>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

          </div>
        </div>

      </div>
    </div>
  )
}
