"use client"

import React, { useState, useCallback, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { generateGameImage, compareGameRound, getGameHint, checkStartStatus, checkGenerateStatus } from "@/services/game/gameService"
import { pollGameStatus } from "@/lib/game/pollGameStatus"
import CountdownTimer from "@/components/game/CountdownTimer"
import { toast } from "sonner"
import { Sparkles, Send, ChevronRight, Eye, Info, Lightbulb, Square, Mic, Volume2 } from "lucide-react"
import { track } from "@/lib/analytics"
import { useVoiceInput } from "@/hooks/useVoiceInput"

const DIFFICULTY_LABELS: Record<string, string> = {
  easy: "Cadet",
  medium: "Warrior",
  hard: "Legend",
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
  // Absent while the target image is still generating (async /game/start) —
  // the mount effect polls start-status and fills these in before the round
  // actually becomes playable.
  targetImageUrl?: string
  timeLimit?: number
  difficulty: "easy" | "medium" | "hard" | "extreme"
  category?: string
  guestToken?: string
  startedAt?: string
  isDailyChallenge?: boolean
}

export default function GamePlayPage() {
  const router = useRouter()

  const [roundData, setRoundData] = useState<RoundData | null>(null)
  const [userPrompt, setUserPrompt] = useState("")
  const [userImageUrl, setUserImageUrl] = useState<string | null>(null)
  const [phase, setPhase] = useState<"preparing" | "writing" | "generating" | "ready" | "comparing">("writing")
  const [showHint, setShowHint] = useState(false)
  const [hintText, setHintText] = useState<string | null>(null)
  const [hintLoading, setHintLoading] = useState(false)
  const [showQuitConfirm, setShowQuitConfirm] = useState(false)
  const hasExpiredRef = useRef(false)
  const voiceBaseTextRef = useRef("")
  const hintRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!showHint) return
    const handleClickOutside = (e: MouseEvent) => {
      if (hintRef.current && !hintRef.current.contains(e.target as Node)) {
        setShowHint(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [showHint])

  // Voice input - click to start, click again to stop
  const {
    isListening,
    startListening,
    stopListening,
    isSupported: voiceSupported,
  } = useVoiceInput({
    onTranscript: (text) =>
      setUserPrompt(voiceBaseTextRef.current ? `${voiceBaseTextRef.current} ${text}` : text),
    onError: (err) => toast.error(err),
  })

  const handleVoiceInput = () => {
    if (!voiceSupported) {
      toast.error("Voice input is not supported in this browser.")
      return
    }
    if (isListening) {
      stopListening()
      return
    }
    voiceBaseTextRef.current = userPrompt.trim()
    startListening()
  }

  useEffect(() => {
    const raw = sessionStorage.getItem("gameRound")
    if (!raw) {
      router.replace("/ai-games/say-what-you-see")
      return
    }

    const parsedData = JSON.parse(raw) as RoundData

    // Target image is still generating (async /game/start) — poll until
    // it's ready. The round's play-time countdown only starts once the
    // target is actually shown, so this wait never eats into it.
    if (!parsedData.targetImageUrl) {
      setRoundData(parsedData)
      setPhase("preparing")
      let cancelled = false
      ;(async () => {
        const outcome = await pollGameStatus({
          fetchStatus: () => checkStartStatus(parsedData.roundId, parsedData.guestToken),
          inProgressStatus: "starting",
          intervalMs: 2000,
          maxAttempts: 60,
          isCancelled: () => cancelled,
        })
        if (cancelled) return

        if (outcome.ok && outcome.data) {
          const ready: RoundData = {
            ...parsedData,
            targetImageUrl: outcome.data.targetImageUrl as string,
            timeLimit: outcome.data.timeLimit as number,
            startedAt: outcome.data.startedAt as string,
          }
          sessionStorage.setItem("gameRound", JSON.stringify(ready))
          setRoundData(ready)
          setPhase("writing")
        } else {
          toast.error((outcome.error as string) || "Couldn't prepare your target image. Please try again.")
          sessionStorage.removeItem("gameRound")
          router.replace(parsedData.isDailyChallenge ? "/ai-games/daily-challenge" : "/ai-games/say-what-you-see")
        }
      })()
      return () => {
        cancelled = true
      }
    }

    if (parsedData.startedAt && parsedData.timeLimit != null) {
      const elapsed = (Date.now() - new Date(parsedData.startedAt).getTime()) / 1000
      const remaining = Math.max(0, Math.floor(parsedData.timeLimit - elapsed))

      if (remaining <= 0) {
        hasExpiredRef.current = true
        // Only run routing once the effect completes
        setTimeout(() => {
          sessionStorage.removeItem("gameRound")
          router.replace(parsedData.isDailyChallenge ? "/ai-games/daily-challenge" : "/ai-games/say-what-you-see")
        }, 100)
        return
      }
      parsedData.timeLimit = remaining
    }
    setRoundData(parsedData)
  }, [router])

  useEffect(() => {
    const blockContextMenu = (e: MouseEvent) => e.preventDefault()
    const blockKeys = (e: KeyboardEvent) => {
      if (
        e.key === 'PrintScreen' ||
        (e.ctrlKey && e.key === 's')  ||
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
    if (hasExpiredRef.current) return
    hasExpiredRef.current = true

    if (phase === "writing" && userPrompt.trim()) {
      toast.success("⏰ Time's up! Submitting your prompt...")
      handleGenerate()
    } else if (phase === "writing") {
      toast.error("⏰ Time's up and no prompt entered — round forfeited.")
      if (roundData?.isDailyChallenge) track("DAILY_CHALLENGE_FORFEITED", { reason: "no_submission" })
      sessionStorage.removeItem("gameRound")
      router.replace(roundData?.isDailyChallenge ? "/ai-games/daily-challenge" : "/ai-games/say-what-you-see")
    }
  }, [phase, userPrompt, roundData, router])

  const handleToggleHint = async () => {
    const next = !showHint
    setShowHint(next)
    if (next && !hintText && !hintLoading && roundData?.roundId) {
      if (roundData.isDailyChallenge) track("DAILY_CHALLENGE_HINT_VIEWED")
      setHintLoading(true)
      try {
        const data = await getGameHint(roundData.roundId, roundData.guestToken)
        setHintText(data.hint)
      } catch (err: any) {
        setHintText("Study the style, composition, lighting, colors, and subject carefully.")
      } finally {
        setHintLoading(false)
      }
    }
  }

  const handleCompare = async () => {
    if (!roundData || !roundData.roundId) return
    setPhase("comparing")
    try {
      const result = await compareGameRound(roundData.roundId, roundData.guestToken)
      sessionStorage.removeItem("gameRound")
      sessionStorage.setItem("gameResult", JSON.stringify({
        ...result,
        userPrompt,
        difficulty: roundData.difficulty,
        category: roundData.category ?? "all",
        isDailyChallenge: roundData.isDailyChallenge,
      }))
      if (roundData.isDailyChallenge) {
        track("DAILY_CHALLENGE_COMPLETED", {
          similarity_score: result.similarityScore,
          grade: result.grade,
        })
        router.push("/ai-games/daily-challenge")
      } else {
        router.push(`/ai-games/result`)
      }
    } catch (err: any) {
      toast.error(err.message || "Comparison failed")
      setPhase("ready")
    }
  }

  const handleGenerate = async () => {
    if (isListening) stopListening()
    if (!userPrompt.trim()) {
      toast.error("Please write a prompt first!")
      return
    }
    if (userPrompt.trim().length > 500) {
      toast.error("Prompt is too long! Keep it under 500 characters.")
      return
    }
    if (!roundData?.roundId) return
    track('GAME_ROUND_SUBMITTED', {
      difficulty: roundData.difficulty,
      prompt_length: userPrompt.trim().length,
      game_mode: roundData.isDailyChallenge ? 'daily_challenge' : 'standard',
    })
    setPhase("generating")
    try {
      await generateGameImage(roundData.roundId, userPrompt, roundData.guestToken)
      const outcome = await pollGameStatus({
        fetchStatus: () => checkGenerateStatus(roundData.roundId, roundData.guestToken),
        inProgressStatus: "submitting",
        intervalMs: 2000,
        maxAttempts: 60,
      })
      if (!outcome.ok || !outcome.data?.userImageUrl) {
        throw new Error((outcome.error as string) || "Image generation failed")
      }
      setUserImageUrl(outcome.data.userImageUrl as string)
      handleCompare()
    } catch (err: any) {
      toast.error(err.message || "Image generation failed")
      if (hasExpiredRef.current) {
        toast.error("⏰ Time's up and submission failed — round forfeited.")
        setTimeout(() => {
          sessionStorage.removeItem("gameRound")
          router.replace(roundData?.isDailyChallenge ? "/ai-games/daily-challenge" : "/ai-games/say-what-you-see")
        }, 1000)
      } else {
        setPhase("writing")
      }
    }
  }

  if (!roundData) {
    return (
      <div className="min-h-screen bg-[#070010] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-violet-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  // Target image is still generating — render nothing round-specific yet.
  // In particular, CountdownTimer must not mount until timeLimit/startedAt
  // are final: it seeds its countdown from `totalSeconds` only once, on
  // mount, with no effect that reacts to the prop changing later.
  if (phase === "preparing") {
    const prepTheme = DIFFICULTY_THEMES[roundData.difficulty] || DIFFICULTY_THEMES.medium
    return (
      <div className="min-h-screen bg-[#070010] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <Sparkles className={`h-12 w-12 ${prepTheme.icon} animate-spin`} style={{ animationDuration: '2s' }} />
            <div className="absolute inset-0 animate-ping opacity-20">
              <Sparkles className={`h-12 w-12 ${prepTheme.icon}`} />
            </div>
          </div>
          <div className="text-center px-4">
            <p className="font-semibold text-white text-base">Preparing your target image...</p>
            <p className="text-xs text-[hsl(var(--muted-foreground))] mt-1">This only takes a few seconds</p>
          </div>
        </div>
      </div>
    )
  }

  const theme = DIFFICULTY_THEMES[roundData.difficulty] || DIFFICULTY_THEMES.medium
  const difficultyBadgeClass =
    roundData.difficulty === "easy"
      ? "bg-black/60 text-white border border-white/10"
      : theme.badge

  return (
    <div className="min-h-[100dvh] bg-[#070010] text-white flex flex-col" style={{ paddingTop: '70px' }}>
      <div className="flex-1 w-full mx-auto px-4 sm:px-6 lg:px-8 max-w-[1350px] py-6 md:py-8 flex flex-col gap-6 md:gap-8 overflow-x-hidden pb-72 md:pb-0">

        {/* ── Comparing Banner ── */}
        {phase === "comparing" && (
          <div className="flex-shrink-0 mx-auto w-full max-w-2xl">
            <div className="flex items-center justify-center gap-3 rounded-2xl border border-violet-500/40 bg-violet-500/10 px-5 py-3 backdrop-blur-md animate-pulse">
              <div className="flex gap-1">
                <span className="w-2 h-2 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
              <span className="text-sm font-bold text-violet-200">AI is comparing your image with the target...</span>
              <div className="flex gap-1">
                <span className="w-2 h-2 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                <span className="w-2 h-2 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: '0ms' }} />
              </div>
            </div>
          </div>
        )}

        {/* ── Grid: Target & Your Creation ── */}
        <div className="flex-shrink-0 relative grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-10">
          {/* Center Stack (Desktop Only) */}
          <div className="hidden md:flex pointer-events-none absolute inset-0 items-center justify-center z-40">
            <div className="flex flex-col items-center gap-3">
              <CountdownTimer
                totalSeconds={roundData.timeLimit}
                onExpire={handleExpire}
                className="justify-center rounded-full bg-black/50 p-1 backdrop-blur-sm"
              />
              <div className="w-14 h-14 flex items-center justify-center bg-[#070010] border-[3px] border-violet-500/30 rounded-full font-black text-xl italic text-violet-300 shadow-[0_0_30px_rgba(139,92,246,0.3)]">
                VS
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3" ref={hintRef}>
            <div className="flex min-h-14 items-center justify-between max-w-[500px] mx-auto w-full">
              <h2 className="text-sm font-bold text-white flex items-center gap-1.5">
                <Eye className={`w-4 h-4 ${theme.icon}`} />
                Target Image
              </h2>
              <button
                onClick={handleToggleHint}
                className="flex items-center gap-1 text-xs text-[hsl(var(--muted-foreground))] hover:text-white transition-colors"
              >
                <Info className="w-3 h-3" />
                {showHint ? "Hide hint" : "Show hint"}
              </button>
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative w-full aspect-square max-w-[500px] mx-auto rounded-3xl overflow-hidden border-2 border-[hsl(var(--border))] shadow-2xl bg-[hsl(var(--card))]"
            >
              <div className={`absolute top-4 right-4 z-30 rounded-full px-3 py-1 text-[11px] font-semibold shadow-lg backdrop-blur-sm ${difficultyBadgeClass}`}>
                {DIFFICULTY_LABELS[roundData.difficulty] || roundData.difficulty}
              </div>
              <AnimatePresence>
                {showHint && (
                  <motion.div
                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                    className={`absolute top-16 left-4 right-4 z-30 bg-black/80 backdrop-blur-md border ${theme.hintBorder} rounded-2xl px-4 py-3 text-sm text-white/90 shadow-2xl flex items-start gap-3`}
                  >
                    <Lightbulb className={`w-5 h-5 flex-shrink-0 mt-px ${theme.icon}`} />
                    {hintLoading ? (
                      <span className="leading-relaxed font-medium flex items-center gap-2">
                        <span className="w-3 h-3 border-2 border-white/40 border-t-transparent rounded-full animate-spin" />
                        Generating hint...
                      </span>
                    ) : (
                      <span className="leading-relaxed font-medium">{hintText}</span>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={roundData.targetImageUrl}
                alt="Target image to recreate"
                className="w-full h-full object-contain select-none"
                draggable={false}
                onContextMenu={(e) => e.preventDefault()}
                onDragStart={(e) => e.preventDefault()}
                style={{ pointerEvents: 'none', WebkitUserDrag: 'none' } as any}
                onError={(e) => {
                  const t = e.currentTarget
                  t.style.display = 'none'
                  t.parentElement!.innerHTML += '<div class="w-full h-full flex flex-col items-center justify-center gap-2 text-red-400"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-8 h-8"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg><span class="text-sm">Image expired. Please start a new round.</span></div>'
                }}
              />
              <div className="absolute top-4 left-4 bg-black/60 backdrop-blur rounded-full px-3.5 py-1.5 text-xs font-bold text-white">
                🎯 Target
              </div>

              {/* Scanning overlay during comparing */}
              {phase === "comparing" && (
                <div className="absolute inset-0 z-20 overflow-hidden rounded-2xl pointer-events-none">
                  <div className="absolute inset-0 bg-violet-500/10" />
                  <motion.div
                    className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-violet-400 to-transparent opacity-90"
                    animate={{ top: ["0%", "100%"] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                  />
                  <div className="absolute inset-0 flex items-end justify-center pb-4">
                    <span className="text-[10px] font-bold text-violet-300 bg-black/60 backdrop-blur px-2 py-1 rounded-full tracking-widest uppercase">Scanning...</span>
                  </div>
                </div>
              )}
            </motion.div>
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex min-h-14 items-center justify-between gap-3 max-w-[500px] mx-auto w-full">
              <h2 className="text-sm font-bold text-white flex items-center gap-1.5">
                <Sparkles className={`w-4 h-4 ${theme.icon}`} />
                Your Creation
              </h2>
              <button
                onClick={() => setShowQuitConfirm(true)}
                className="rounded-lg border border-primary/30 bg-primary/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-primary/20 transition-all"
              >
                Quit
              </button>
            </div>

            <div className={`relative w-full aspect-square max-w-[500px] mx-auto rounded-3xl overflow-hidden border-2 bg-[hsl(var(--card))] transition-all duration-300 ${
              userImageUrl ? 'border-green-500/40 shadow-lg' : `border-dashed ${theme.placeholderBorder}`
            }`}>
              {/* Placeholder */}
              {phase === "writing" && !userImageUrl && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-[hsl(var(--muted-foreground))]">
                  <div className={`p-3 rounded-full bg-[hsl(var(--card))] border-2 border-dashed ${theme.placeholderBorder}`}>
                    <Sparkles className={`w-10 h-10 ${theme.icon} opacity-50`} />
                  </div>
                  <div className="text-center px-4">
                    <p className="font-semibold text-base text-white/80">Your Image Will Appear Here</p>
                    <p className="text-xs mt-1 text-muted-foreground">Write your prompt below and hit Generate!</p>
                  </div>
                </div>
              )}

              {/* Generating */}
              {phase === "generating" && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
                  <div className="relative">
                    <Sparkles
                      className={`h-12 w-12 ${theme.icon} animate-spin`}
                      style={{ animationDuration: '2s' }}
                    />
                    <div className="absolute inset-0 animate-ping opacity-20">
                      <Sparkles className={`h-12 w-12 ${theme.icon}`} />
                    </div>
                  </div>
                  <div className="text-center px-4">
                    <p className="font-semibold text-white text-base">Generating output...</p>
                    <p className="text-xs text-[hsl(var(--muted-foreground))] mt-1">AI is crafting your masterpiece</p>
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -skew-x-12 animate-shimmer" />
                </div>
              )}

              {/* User image */}
              {userImageUrl && (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={userImageUrl}
                    alt="Your generated image"
                    className="w-full h-full object-contain select-none"
                    draggable={false}
                    onContextMenu={(e) => e.preventDefault()}
                    onDragStart={(e) => e.preventDefault()}
                    style={{ pointerEvents: 'none', WebkitUserDrag: 'none' } as any}
                  />
                  <div className="absolute top-4 left-4 bg-green-500/80 backdrop-blur rounded-full px-3.5 py-1.5 text-xs font-bold text-white">
                    ✅ Your Image
                  </div>

                  {/* Scanning overlay during comparing */}
                  {phase === "comparing" && (
                    <div className="absolute inset-0 z-20 overflow-hidden rounded-2xl pointer-events-none">
                      <div className="absolute inset-0 bg-emerald-500/10" />
                      <motion.div
                        className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-emerald-400 to-transparent opacity-90"
                        animate={{ top: ["0%", "100%"] }}
                        transition={{ duration: 1.5, repeat: Infinity, ease: "linear", delay: 0.75 }}
                      />
                      <div className="absolute inset-0 flex items-end justify-center pb-4">
                        <span className="text-[10px] font-bold text-emerald-300 bg-black/60 backdrop-blur px-2 py-1 rounded-full tracking-widest uppercase">Analyzing...</span>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        {/* ── Input Area: Chatbot Style ── */}
        <div className="
          fixed bottom-0 inset-x-0 z-40 bg-[#070010]/95 backdrop-blur-md border-t border-white/10 px-4 pt-3 pb-6 flex flex-col gap-3
          md:relative md:bottom-auto md:inset-x-auto md:z-auto md:bg-transparent md:backdrop-blur-none md:border-none md:px-0 md:pt-0 md:pb-10 md:flex-1 md:justify-center md:gap-4
          max-w-3xl w-full mx-auto
        ">
          <div className="flex items-center justify-end md:hidden">
            <CountdownTimer
              totalSeconds={roundData.timeLimit}
              onExpire={handleExpire}
              compact
              className="justify-center rounded-full bg-black/50 p-1 backdrop-blur-sm"
            />
          </div>

          {/* Submit & See Score — floating above */}
          {userImageUrl && (
            <motion.button
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={handleCompare}
              disabled={phase === "comparing"}
              className="w-full bg-primary hover:opacity-90 disabled:opacity-60 text-primary-foreground font-bold py-4 rounded-2xl flex items-center justify-center gap-3 transition-all shadow-xl hover:shadow-primary/20 ease-in-out border border-white/10"
            >
              {phase === "comparing" ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Comparing Results...
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  Submit & See Score
                  <ChevronRight className="w-5 h-5" />
                </>
              )}
            </motion.button>
          )}

          <div className="bg-background/20 backdrop-blur-2xl border border-white/20 rounded-3xl shadow-[0_20px_40px_-10px_rgba(0,0,0,0.5)] overflow-hidden group/box transition-all duration-300 hover:border-white/30">
            <div className="p-4 relative">
              {/* Tooltip */}
              <div className="absolute -top-6 right-4 flex items-center gap-1.5 text-[10px] text-amber-400 group-hover:text-amber-300 transition-colors font-bold uppercase tracking-wider">
                <Info className="w-3 h-3" />
                Copy &amp; paste blocked
              </div>

              <textarea
                value={userPrompt}
                onChange={(e) => setUserPrompt(e.target.value)}
                onPaste={(e) => e.preventDefault()}
                onDrop={(e) => e.preventDefault()}
                disabled={phase !== "writing"}
                placeholder="Describe the image in detail... colors, style, mood, composition!"
                rows={3}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    if (phase === "writing" && userPrompt.trim()) handleGenerate()
                  }
                }}
                className="w-full bg-transparent border-none outline-none focus:ring-0 text-base text-white placeholder:text-muted-foreground/50 resize-none transition-all duration-200 disabled:opacity-50 scrollbar-hide overflow-y-hidden"
              />
            </div>

            <div className="flex items-center justify-between p-3 px-4 bg-white/[0.02] border-t border-white/[0.05]">
              <div className="text-[10px] font-medium text-muted-foreground hidden sm:block">
                Type your prompt and press Enter
              </div>
              <div className="flex-1 sm:hidden" />
              
              <div className="flex items-center gap-2.5">
                {/* Mic button */}
                <button
                  onClick={handleVoiceInput}
                  disabled={phase !== "writing"}
                  title={isListening ? "Stop listening" : "Speak your prompt"}
                  className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 border shadow-lg
                    ${isListening
                      ? "bg-red-500 border-red-400 text-white animate-pulse shadow-red-500/30"
                      : phase !== "writing"
                        ? "bg-secondary/40 border-white/5 text-white/20 cursor-not-allowed"
                        : "bg-secondary text-foreground hover:bg-secondary/80 border-white/10"
                    }`}
                >
                  {isListening ? (
                    <Volume2 className="w-4 h-4" strokeWidth={2.5} />
                  ) : (
                    <Mic className="w-4 h-4" strokeWidth={2.5} />
                  )}
                </button>

                {/* Send/Stop button */}
                <button
                  onClick={() => phase === "generating" ? null : handleGenerate()}
                  disabled={phase === "writing" && !userPrompt.trim()}
                  className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 shadow-lg active:scale-95 border
                    ${
                      phase === "generating"
                        ? "bg-red-500 border-red-400 text-white shadow-red-500/30"
                        : phase !== "writing" || !userPrompt.trim()
                          ? "bg-zinc-900 border-white/5 text-zinc-600 cursor-not-allowed"
                          : "bg-primary border-white/10 text-primary-foreground shadow-primary/25 hover:opacity-90 active:scale-95"
                    }`}
                >
                  {phase === "generating" ? (
                    <Square className="w-4 h-4 fill-current" />
                  ) : (
                    <Send className="w-4 h-4 ml-0.5" strokeWidth={2.5} />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quit confirmation modal */}
      {showQuitConfirm && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/70 backdrop-blur-sm px-4" onClick={() => setShowQuitConfirm(false)}>
          <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#0f1117] p-6 shadow-2xl" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-bold text-white mb-1">Quit this round?</h2>
            <p className="text-sm text-gray-400 mb-5">
              If you quit now, the credit used for this round will not be refunded — it has already been deducted.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowQuitConfirm(false)}
                className="flex-1 rounded-xl border border-white/10 bg-white/5 py-2.5 text-sm font-semibold text-white hover:bg-white/10 transition-all"
              >
                Continue playing
              </button>
              <button
                onClick={() => router.replace('/ai-games/say-what-you-see')}
                className="flex-1 rounded-xl bg-primary py-2.5 text-sm font-bold text-primary-foreground hover:opacity-90 transition-all"
              >
                Yes, quit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
