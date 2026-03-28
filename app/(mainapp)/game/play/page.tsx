"use client"

import React, { useState, useCallback, useEffect } from "react"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { generateGameImage, compareGameRound } from "@/services/game/gameService"
import CountdownTimer from "@/components/game/CountdownTimer"
import { toast } from "sonner"
import { Sparkles, Send, ChevronRight, Eye, Info, Zap, Lightbulb, AlertTriangle } from "lucide-react"

const DIFFICULTY_LABELS: Record<string, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
}

const DIFFICULTY_THEMES: Record<string, {
  spinner: string;
  icon: string;
  hintBg: string;
  hintBorder: string;
  hintText: string;
  textareaHover: string;
  textareaFocus: string;
  btnGrad: string;
  btnHoverGrad: string;
  btnShadow: string;
  placeholderBorder: string;
  ringColor: string;
  badge: string;
}> = {
  easy: {
    spinner: "border-emerald-500",
    icon: "text-emerald-400",
    hintBg: "bg-emerald-500/10",
    hintBorder: "border-emerald-500/30",
    hintText: "text-emerald-300",
    textareaHover: "hover:border-emerald-500/50",
    textareaFocus: "focus:border-emerald-500",
    btnGrad: "from-emerald-600 to-teal-600",
    btnHoverGrad: "hover:from-emerald-500 hover:to-teal-500",
    btnShadow: "shadow-emerald-500/20",
    placeholderBorder: "border-emerald-500/20",
    ringColor: "violet-500",
    badge: "bg-emerald-500/10 text-emerald-300 border border-emerald-500/20",
  },
  medium: {
    spinner: "border-violet-500",
    icon: "text-violet-400",
    hintBg: "bg-violet-500/10",
    hintBorder: "border-violet-500/30",
    hintText: "text-violet-300",
    textareaHover: "hover:border-violet-500/50",
    textareaFocus: "focus:border-violet-500",
    btnGrad: "from-violet-600 to-purple-600",
    btnHoverGrad: "hover:from-violet-500 hover:to-purple-500",
    btnShadow: "shadow-violet-500/20",
    placeholderBorder: "border-violet-500/20",
    ringColor: "violet-500",
    badge: "bg-violet-500/10 text-violet-300 border border-violet-500/20",
  },
  hard: {
    spinner: "border-orange-500",
    icon: "text-orange-400",
    hintBg: "bg-orange-500/10",
    hintBorder: "border-orange-500/30",
    hintText: "text-orange-300",
    textareaHover: "hover:border-orange-500/50",
    textareaFocus: "focus:border-orange-500",
    btnGrad: "from-orange-500 to-red-500",
    btnHoverGrad: "hover:from-orange-400 hover:to-red-400",
    btnShadow: "shadow-orange-500/20",
    placeholderBorder: "border-orange-500/20",
    ringColor: "orange-500",
    badge: "bg-orange-500/10 text-orange-300 border border-orange-500/20",
  },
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

  // Anti-screenshot: disable right-click, keyboard shortcuts, user-select
  useEffect(() => {
    const blockContextMenu = (e: MouseEvent) => e.preventDefault()
    const blockKeys = (e: KeyboardEvent) => {
      // Block PrintScreen, Ctrl+S, Ctrl+Shift+I, F12, Ctrl+P
      if (
        e.key === 'PrintScreen' ||
        (e.ctrlKey && e.key === 's') ||
        (e.ctrlKey && e.shiftKey && e.key === 'i') ||
        (e.ctrlKey && e.shiftKey && e.key === 'I') ||
        e.key === 'F12' ||
        (e.ctrlKey && e.key === 'p')
      ) {
        e.preventDefault()
        e.stopPropagation()
      }
    }
    document.addEventListener('contextmenu', blockContextMenu)
    document.addEventListener('keydown', blockKeys)
    document.body.style.userSelect = 'none'
    return () => {
      document.removeEventListener('contextmenu', blockContextMenu)
      document.removeEventListener('keydown', blockKeys)
      document.body.style.userSelect = ''
    }
  }, [])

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

  const handleCompare = async () => {
    if (!roundData?.roundId) return
    setPhase("comparing")
    try {
      const result = await compareGameRound(roundData.roundId)
      sessionStorage.removeItem("gameRound")
      // Save userPrompt too so Result page can display it
      sessionStorage.setItem("gameResult", JSON.stringify({ ...result, userPrompt }))
      router.push(`/game/result`)
    } catch (err: any) {
      toast.error(err.message || "Comparison failed")
      setPhase("ready")
    }
  }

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
      
      // Auto-trigger comparison
      handleCompare()
    } catch (err: any) {
      toast.error(err.message || "Image generation failed")
      setPhase("writing")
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

  const theme = DIFFICULTY_THEMES[roundData.difficulty] || DIFFICULTY_THEMES.medium

  return (
    <div className="min-h-screen bg-[#070010] text-white pt-24">
      {/* Top bar */}
      <div className="sticky top-[70px] z-30 border-b border-[hsl(var(--border))] bg-[#070010]/90 backdrop-blur px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-[hsl(var(--muted-foreground))]">Difficulty:</span>
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${theme.badge} transition-all duration-300`}>
              {DIFFICULTY_LABELS[roundData.difficulty] || roundData.difficulty}
            </span>
          </div>
          <CountdownTimer totalSeconds={roundData.timeLimit} onExpire={handleExpire} />
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        {/* TOP: Images Row side-by-side */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

          {/* LEFT: Target Image */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Eye className={`w-5 h-5 ${theme.icon}`} />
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
                  className={`${theme.hintBg} border ${theme.hintBorder} rounded-xl px-4 py-2 text-sm ${theme.hintText} flex items-center gap-2`}
                >
                  <Lightbulb className="w-4 h-4 flex-shrink-0" />
                  <span>Look at the style, composition, lighting, colors, and subject matter carefully.</span>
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
                className="w-full h-full object-cover select-none"
                draggable={false}
                onContextMenu={(e) => e.preventDefault()}
                onDragStart={(e) => e.preventDefault()}
                style={{ pointerEvents: 'none', WebkitUserDrag: 'none' } as any}
                onError={(e) => {
                  const t = e.currentTarget
                  t.style.display = 'none'
                  t.parentElement!.innerHTML += '<div class="w-full h-full flex flex-col items-center justify-center gap-2 text-red-400"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-alert-triangle w-8 h-8"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg><span class="text-sm">Image expired. Please start a new round.</span></div>'
                }}
              />
              <div className="absolute top-3 left-3 bg-black/60 backdrop-blur rounded-full px-3 py-1 text-xs font-bold text-white">
                🎯 Target
              </div>
            </motion.div>
          </div>

          {/* RIGHT: User Creation Space */}
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Sparkles className={`w-5 h-5 ${theme.icon}`} />
              Your Creation
            </h2>
            
            <div className={`relative aspect-square rounded-2xl overflow-hidden border-2 bg-[hsl(var(--card))] transition-all duration-300 ${userImageUrl ? 'border-green-500/40 shadow-lg' : `border-dashed ${theme.placeholderBorder}`}`}>
              
              {/* 1. Placeholder State */}
              {phase === "writing" && !userImageUrl && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-[hsl(var(--muted-foreground))]">
                  <div className={`p-4 rounded-full bg-[hsl(var(--card))] border-2 border-dashed ${theme.placeholderBorder}`}>
                    <Sparkles className={`w-10 h-10 ${theme.icon} opacity-50`} />
                  </div>
                  <div className="text-center px-4">
                    <p className="font-semibold text-sm text-white/80">Your Image Will Appear Here</p>
                    <p className="text-xs mt-1">Write your prompt below and hit Generate!</p>
                  </div>
                </div>
              )}

              {/* 2. Loading State */}
              {phase === "generating" && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[hsl(var(--card))/80 backdrop-blur-sm">
                  <Sparkles 
                    className={`h-10 w-10 ${theme.icon} animate-spin`}
                    style={{ animationDuration: '1.5s' }}
                  />
                  <div className="text-center px-4">
                    <p className="font-semibold text-white">Generating output...</p>
                    <p className="text-xs text-[hsl(var(--muted-foreground))] mt-1">Please wait while we process your request...</p>
                  </div>
                  {/* Shimmer overlay effect */}
                  <div className="absolute inset-0 shimmer bg-gradient-to-r from-transparent via-white/5 to-transparent -skew-x-12 animate-shimmer" />
                </div>
              )}

              {/* 3. Image State */}
              {userImageUrl && (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={userImageUrl}
                    alt="Your generated image"
                    className="w-full h-full object-cover select-none"
                    draggable={false}
                    onContextMenu={(e) => e.preventDefault()}
                    onDragStart={(e) => e.preventDefault()}
                    style={{ pointerEvents: 'none', WebkitUserDrag: 'none' } as any}
                  />
                  <div className="absolute top-3 left-3 bg-green-500/80 backdrop-blur rounded-full px-3 py-1 text-xs font-bold text-white">
                    ✅ Your Image
                  </div>
                </>
              )}
            </div>

          </div>
        </div>

        {userImageUrl && (
          <div className="flex justify-center pt-2">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full max-w-sm"
            >
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleCompare}
                disabled={phase === "comparing"}
                className="w-full bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 disabled:opacity-60 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-violet-500/20"
              >
                {phase === "comparing" ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Comparing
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
          </div>
        )}

        {/* BOTTOM: Prompt Section centered */}
        <div className="max-w-3xl mx-auto space-y-4">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-yellow-400" />
            Your Prompt
          </h2>

          <div className="relative group">
            <textarea
              value={userPrompt}
              onChange={(e) => setUserPrompt(e.target.value)}
              onPaste={(e) => e.preventDefault()}
              onDrop={(e) => e.preventDefault()}
              disabled={phase !== "writing"}
              placeholder="Describe the image in detail... colors, style, mood, composition!"
              rows={4}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  if (phase === "writing" && userPrompt.trim()) {
                    handleGenerate();
                  }
                }
              }}
              className={`w-full bg-[hsl(var(--card))] border-2 border-[hsl(var(--border))] ${theme.textareaHover} ${theme.textareaFocus} rounded-2xl pl-5 pr-16 py-4 text-sm text-white placeholder:text-[hsl(var(--muted-foreground))] resize-none outline-none transition-all duration-200 disabled:opacity-60 shadow-inner ${phase !== 'writing' ? 'overflow-hidden' : ''}`}
            />
            
            {/* Inline Send Button */}
            <div className="absolute bottom-3 right-3 flex items-center">
              <button
                onClick={handleGenerate}
                disabled={phase !== "writing" || !userPrompt.trim()}
                className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200
                  ${phase !== "writing" || !userPrompt.trim()
                    ? "bg-white/5 text-white/25 cursor-not-allowed border border-white/5"
                    : "bg-gradient-to-br from-violet-600 to-purple-700 hover:from-violet-500 hover:to-purple-600 text-white shadow-lg shadow-violet-500/30 hover:shadow-violet-500/50 hover:scale-105 active:scale-95 border border-violet-400/20"}
                `}
              >
                {phase === "generating" ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
