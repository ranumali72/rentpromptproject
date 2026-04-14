"use client"

import React, { useState, useCallback, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { generateGameImage, compareGameRound } from "@/services/game/gameService"
import CountdownTimer from "@/components/game/CountdownTimer"
import { toast } from "sonner"
import { Sparkles, Send, ChevronRight, Eye, Info, Lightbulb, Square, Mic, Volume2 } from "lucide-react"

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
  targetImageUrl: string
  timeLimit: number
  difficulty: string
  category?: string
}

export default function GamePlayPage() {
  const router = useRouter()

  const [roundData, setRoundData] = useState<RoundData | null>(null)
  const [userPrompt, setUserPrompt] = useState("")
  const [userImageUrl, setUserImageUrl] = useState<string | null>(null)
  const [phase, setPhase] = useState<"writing" | "generating" | "ready" | "comparing">("writing")
  const [showHint, setShowHint] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const hasExpiredRef = useRef(false)
  const recognitionRef = useRef<any>(null)
  const isListeningRef = useRef(false)

  const handleVoiceInput = () => {
    if (!("webkitSpeechRecognition" in window)) {
      toast.error("Voice input is not supported in this browser.")
      return
    }

    // Toggle off — user clicked to stop
    if (isListeningRef.current) {
      isListeningRef.current = false
      if (recognitionRef.current) {
        recognitionRef.current.stop()
        recognitionRef.current = null
      }
      setIsListening(false)
      return
    }

    // Start listening
    isListeningRef.current = true
    setIsListening(true)
    toast.info("Listening... Click mic again to stop.")

    const startRecognition = () => {
      if (!isListeningRef.current) return

      const recognition = new (window as any).webkitSpeechRecognition()
      recognitionRef.current = recognition
      recognition.continuous = true
      recognition.interimResults = true
      recognition.lang = "en-US"

      recognition.onresult = (event: any) => {
        let finalTranscript = ""
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) finalTranscript += event.results[i][0].transcript
        }
        if (finalTranscript) {
          setUserPrompt((prev) => {
            const trimmed = prev.trim()
            return trimmed ? trimmed + " " + finalTranscript : finalTranscript
          })
        }
      }

      recognition.onerror = (event: any) => {
        // no-speech / audio-capture — onend will fire and we'll restart
        if (event.error === "no-speech" || event.error === "audio-capture") return
        isListeningRef.current = false
        setIsListening(false)
        recognitionRef.current = null
        toast.error("Voice input failed: " + event.error)
      }

      recognition.onend = () => {
        recognitionRef.current = null
        // If user hasn't clicked stop, browser auto-stopped — restart to keep listening
        if (isListeningRef.current) {
          startRecognition()
        } else {
          setIsListening(false)
        }
      }

      recognition.start()
    }

    startRecognition()
  }

  useEffect(() => {
    const raw = sessionStorage.getItem("gameRound")
    if (!raw) {
      toast.error("No active round found. Please start a new game.")
      router.replace("/ai-games")
      return
    }
    setRoundData(JSON.parse(raw))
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
      sessionStorage.removeItem("gameRound")
      router.replace("/ai-games/say-what-you-see")
    }
  }, [phase, userPrompt])

  const handleCompare = async () => {
    if (!roundData?.roundId) return
    setPhase("comparing")
    try {
      const result = await compareGameRound(roundData.roundId)
      sessionStorage.removeItem("gameRound")
      sessionStorage.setItem("gameResult", JSON.stringify({
        ...result,
        userPrompt,
        difficulty: roundData.difficulty,
        category: roundData.category ?? "all",
      }))
      router.push(`/ai-games/result`)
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
      handleCompare()
    } catch (err: any) {
      toast.error(err.message || "Image generation failed")
      setPhase("writing")
    }
  }

  if (!roundData) {
    return (
      <div className="min-h-screen bg-[#070010] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-violet-500 border-t-transparent rounded-full animate-spin" />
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
      <div className="flex-1 w-full max-w-6xl mx-auto px-4 py-6 md:py-8 flex flex-col gap-6 md:gap-8">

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

        {/* ── Row 1: Difficulty + Timer inline ── */}
        <div className="flex-shrink-0 relative grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6">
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

          {/* LEFT: Target Image */}
          <div className="flex flex-col gap-2">
            <div className="flex min-h-14 items-center justify-between">
              <h2 className="text-sm font-bold text-white flex items-center gap-1.5">
                <Eye className={`w-4 h-4 ${theme.icon}`} />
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

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative w-full aspect-square max-w-[500px] mx-auto rounded-2xl overflow-hidden border-2 border-[hsl(var(--border))] shadow-2xl bg-[hsl(var(--card))]"
            >
              <div className={`absolute top-3 right-3 z-30 rounded-full px-2.5 py-1 text-[11px] font-semibold shadow-lg backdrop-blur-sm ${difficultyBadgeClass}`}>
                {DIFFICULTY_LABELS[roundData.difficulty] || roundData.difficulty}
              </div>
              <AnimatePresence>
                {showHint && (
                  <motion.div
                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                    className={`absolute top-14 left-3 right-3 z-30 bg-black/80 backdrop-blur-md border ${theme.hintBorder} rounded-xl px-3.5 py-2.5 text-xs text-white/90 shadow-2xl flex items-start gap-2.5`}
                  >
                    <Lightbulb className={`w-4 h-4 flex-shrink-0 mt-px ${theme.icon}`} />
                    <span className="leading-relaxed font-medium">Study the style, composition, lighting, colors, and subject carefully.</span>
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
              <div className="absolute top-3 left-3 bg-black/60 backdrop-blur rounded-full px-3 py-1 text-xs font-bold text-white">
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

          {/* RIGHT: Your Creation */}
          <div className="flex flex-col gap-2">
            <div className="flex min-h-14 items-center gap-3">
              
              <h2 className="text-sm font-bold text-white flex items-center gap-1.5">
                <Sparkles className={`w-4 h-4 ${theme.icon}`} />
                Your Creation
              </h2>
            </div>

            <div className={`relative w-full aspect-square max-w-[500px] mx-auto rounded-2xl overflow-hidden border-2 bg-[hsl(var(--card))] transition-all duration-300 ${
              userImageUrl ? 'border-green-500/40 shadow-lg' : `border-dashed ${theme.placeholderBorder}`
            }`}>
              {/* Placeholder */}
              {phase === "writing" && !userImageUrl && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-[hsl(var(--muted-foreground))]">
                  <div className={`p-3 rounded-full bg-[hsl(var(--card))] border-2 border-dashed ${theme.placeholderBorder}`}>
                    <Sparkles className={`w-8 h-8 ${theme.icon} opacity-50`} />
                  </div>
                  <div className="text-center px-4">
                    <p className="font-semibold text-sm text-white/80">Your Image Will Appear Here</p>
                    <p className="text-xs mt-1">Write your prompt below and hit Generate!</p>
                  </div>
                </div>
              )}

              {/* Generating */}
              {phase === "generating" && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                  <Sparkles
                    className={`h-8 w-8 ${theme.icon} animate-spin`}
                    style={{ animationDuration: '1.5s' }}
                  />
                  <div className="text-center px-4">
                    <p className="font-semibold text-white text-sm">Generating output...</p>
                    <p className="text-xs text-[hsl(var(--muted-foreground))] mt-1">Please wait…</p>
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
                  <div className="absolute top-3 left-3 bg-green-500/80 backdrop-blur rounded-full px-3 py-1 text-xs font-bold text-white">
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

        {/* ── Row 3: Centered textarea ── */}
        <div className="flex-1 flex flex-col justify-center gap-3 max-w-2xl w-full mx-auto pb-8">
          <div className="flex items-center justify-end md:hidden">
            <CountdownTimer
              totalSeconds={roundData.timeLimit}
              onExpire={handleExpire}
              compact
              className="justify-center rounded-full bg-black/50 p-1 backdrop-blur-sm"
            />
          </div>

          {/* Submit & See Score — above textarea */}
          {userImageUrl && (
            <motion.button
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleCompare}
              disabled={phase === "comparing"}
              className="w-full bg-gradient-to-tr from-violet-500 to-primary to-40% hover:opacity-80 disabled:opacity-60 text-white font-bold py-3.5 rounded-full flex items-center justify-center gap-2 transition-all shadow-lg hover:shadow-[0_0_20px_rgba(139,92,246,0.4)] ease-in-out"
            >
              {phase === "comparing" ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Comparing
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Submit & See Score
                  <ChevronRight className="w-4 h-4" />
                </>
              )}
            </motion.button>
          )}

          <div className="relative group">
            {/* Tooltip — top right */}
            <div className="absolute -top-7 right-0 flex items-center gap-1 text-[10px] text-amber-400/80 font-medium">
              <Info className="w-3 h-3" />
              Copy &amp; paste not allowed — type or use mic
            </div>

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
                  e.preventDefault()
                  if (phase === "writing" && userPrompt.trim()) handleGenerate()
                }
              }}
              className={`w-full bg-[hsl(var(--card))] border-2 border-[hsl(var(--border))] ${theme.textareaHover} ${theme.textareaFocus} rounded-2xl pl-4 pr-24 py-3 text-sm text-white placeholder:text-[hsl(var(--muted-foreground))] resize-none outline-none transition-all duration-200 disabled:opacity-80 shadow-inner`}
            />
            <div className="absolute bottom-3 right-2 sm:right-3 flex items-center gap-1.5">
              {/* Mic button */}
              <button
                onClick={handleVoiceInput}
                disabled={phase !== "writing"}
                title={isListening ? "Stop listening" : "Speak your prompt"}
                className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200 border
                  ${isListening
                    ? "bg-red-500 border-red-400 text-white animate-pulse shadow-lg shadow-red-500/30"
                    : phase !== "writing"
                      ? "bg-white/5 border-white/10 text-white/30 cursor-not-allowed"
                      : "bg-white/5 border-white/10 text-gray-400 hover:bg-white/10 hover:text-white"
                  }`}
              >
                {isListening ? <Volume2 className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>

              {/* Send button */}
              <button
                onClick={handleGenerate}
                disabled={phase !== "writing" || !userPrompt.trim()}
                className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200
                  ${
                    phase !== "writing" || !userPrompt.trim()
                      ? "bg-violet-500/20 text-white/80 cursor-not-allowed border border-violet-400/20"
                      : "bg-primary text-primary-foreground shadow-md shadow-primary/25 hover:shadow-primary/40 hover:scale-105 active:scale-95 border border-white/10"
                  }`}
              >
                {phase === "generating" ? (
                  <div className="flex items-center justify-center w-6 h-6 rounded-md bg-red-500 text-white">
                    <Square className="w-3 h-3 fill-current" />
                  </div>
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
