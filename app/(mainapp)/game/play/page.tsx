"use client"

import React, { useState, useCallback, useEffect } from "react"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { generateGameImage, compareGameRound } from "@/services/game/gameService"
import CountdownTimer from "@/components/game/CountdownTimer"
import { toast } from "sonner"
import { Sparkles, Send, ChevronRight, Eye, Info } from "lucide-react"

const DIFFICULTY_LABELS: Record<string, string> = {
  easy: "Easy 🟢",
  medium: "Medium 🟡",
  hard: "Hard 🔴",
}

interface RoundData {
  roundId: string
  targetImageUrl: string
  timeLimit: number
  difficulty: string
}

export default function GamePlayPage() {
  const router = useRouter()

  const [roundData, setRoundData] = useState<RoundData | null>(null)
  const [userPrompt, setUserPrompt] = useState("")
  const [userImageUrl, setUserImageUrl] = useState<string | null>(null)
  const [phase, setPhase] = useState<"writing" | "generating" | "ready" | "comparing">("writing")
  const [showHint, setShowHint] = useState(false)

  // ✅ Read round data from sessionStorage (DALL-E URLs are too long for query params)
  useEffect(() => {
    const raw = sessionStorage.getItem("gameRound")
    if (!raw) {
      toast.error("No active round found. Please start a new game.")
      router.replace("/game")
      return
    }
    setRoundData(JSON.parse(raw))
  }, [router])

  const handleExpire = useCallback(() => {
    if (phase === "writing" && userPrompt.trim()) {
      toast.error("⏰ Time's up! Submitting your prompt...")
      handleGenerate()
    } else if (phase === "writing") {
      toast.error("⏰ Time's up and no prompt entered — round forfeited.")
      sessionStorage.removeItem("gameRound")
      router.replace("/game")
    }
  }, [phase, userPrompt])

  const handleGenerate = async () => {
    if (!userPrompt.trim()) {
      toast.error("Please write a prompt first!")
      return
    }
    if (!roundData?.roundId) return
    setPhase("generating")
    try {
      const data = await generateGameImage(roundData.roundId, userPrompt)
      setUserImageUrl(data.userImageUrl)
      setPhase("ready") // ✅ image ready — wait for user to click Submit
    } catch (err: any) {
      toast.error(err.message || "Image generation failed")
      setPhase("writing")
    }
  }

  const handleCompare = async () => {
    if (!roundData?.roundId) return
    setPhase("comparing")
    try {
      const result = await compareGameRound(roundData.roundId)
      sessionStorage.removeItem("gameRound")
      sessionStorage.setItem("gameResult", JSON.stringify(result))
      router.push(`/game/result`)
    } catch (err: any) {
      toast.error(err.message || "Comparison failed")
      setPhase("comparing")
    }
  }

  // Loading state while reading sessionStorage
  if (!roundData) {
    return (
      <div className="min-h-screen bg-[#070010] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-violet-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#070010] text-white pt-24">
      {/* Top bar */}
      <div className="sticky top-[70px] z-30 border-b border-[hsl(var(--border))] bg-[#070010]/90 backdrop-blur px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold text-[hsl(var(--muted-foreground))]">Difficulty:</span>
            <span className="text-sm font-black text-white">{DIFFICULTY_LABELS[roundData.difficulty]}</span>
          </div>
          <CountdownTimer totalSeconds={roundData.timeLimit} onExpire={handleExpire} />
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

          {/* LEFT: Target Image */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Eye className="w-5 h-5 text-violet-400" />
                Target Image
              </h2>
              <button
                onClick={() => setShowHint(!showHint)}
                className="flex items-center gap-1 text-xs text-[hsl(var(--muted-foreground))] hover:text-white transition-colors"
              >
                <Info className="w-3 h-3" />
                {showHint ? "Hide hint" : "Show hint"}
              </button>
            </div>

            <AnimatePresence>
              {showHint && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-violet-500/10 border border-violet-500/30 rounded-xl px-4 py-2 text-sm text-violet-300"
                >
                  💡 Look at the style, composition, lighting, colors, and subject matter carefully.
                </motion.div>
              )}
            </AnimatePresence>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative aspect-square rounded-2xl overflow-hidden border-2 border-[hsl(var(--border))] shadow-2xl bg-[hsl(var(--card))]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={roundData.targetImageUrl}
                alt="Target image to recreate"
                className="w-full h-full object-cover"
                onError={(e) => {
                  // If URL expired, show placeholder
                  const t = e.currentTarget
                  t.style.display = 'none'
                  t.parentElement!.innerHTML += '<div class="w-full h-full flex flex-col items-center justify-center gap-2 text-red-400"><span class="text-3xl">⚠️</span><span class="text-sm">Image expired. Please start a new round.</span></div>'
                }}
              />
              <div className="absolute top-3 left-3 bg-black/60 backdrop-blur rounded-full px-3 py-1 text-xs font-bold text-white">
                🎯 Target
              </div>
            </motion.div>
          </div>

          {/* RIGHT: Prompt + User Image */}
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-yellow-400" />
              Your Prompt
            </h2>

            <div className="relative">
              <textarea
                value={userPrompt}
                onChange={(e) => setUserPrompt(e.target.value)}
                disabled={phase !== "writing"}
                placeholder="Describe the image in detail... colors, style, mood, composition!"
                maxLength={500}
                rows={5}
                className="w-full bg-[hsl(var(--card))] border-2 border-[hsl(var(--border))] hover:border-violet-500/50 focus:border-violet-500 rounded-2xl px-5 py-4 text-sm text-white placeholder:text-[hsl(var(--muted-foreground))] resize-none outline-none transition-all duration-200 disabled:opacity-60"
              />
              <span className="absolute bottom-3 right-4 text-xs text-[hsl(var(--muted-foreground))]">
                {userPrompt.length}/500
              </span>
            </div>

            {/* Generate button */}
            {phase === "writing" && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleGenerate}
                disabled={!userPrompt.trim()}
                className="w-full bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-violet-500/20"
              >
                <Sparkles className="w-5 h-5" />
                Generate My Image
              </motion.button>
            )}

            {/* Loading state */}
            {phase === "generating" && (
              <div className="w-full bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-2xl p-6 flex flex-col items-center gap-4">
                <div className="w-12 h-12 border-4 border-violet-500 border-t-transparent rounded-full animate-spin" />
                <div className="text-center">
                  <p className="font-semibold text-white">Generating your image...</p>
                  <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1">DALL-E 3 is bringing your prompt to life ✨</p>
                </div>
              </div>
            )}

            {/* User generated image */}
            {userImageUrl && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                <div className="relative aspect-square rounded-2xl overflow-hidden border-2 border-green-500/40 shadow-lg bg-[hsl(var(--card))]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={userImageUrl}
                    alt="Your generated image"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 left-3 bg-green-500/80 backdrop-blur rounded-full px-3 py-1 text-xs font-bold text-white">
                    ✅ Your Image
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleCompare}
                  disabled={phase === "comparing"}
                  className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 disabled:opacity-60 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-green-500/20"
                >
                  {phase === "comparing" ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Comparing with AI...
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      Submit & See Score
                      <ChevronRight className="w-4 h-4" />
                    </>
                  )}
                </motion.button>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
