"use client"

import React, { useState } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { startGameRound } from "@/services/game/gameService"
import { toast } from "sonner"
import { Zap, Brain, Flame, Clock, ChevronRight, Trophy, Star } from "lucide-react"

type Difficulty = 'easy' | 'medium' | 'hard'

const difficultyConfig = {
  easy: {
    label: "Easy",
    icon: <Zap className="w-8 h-8" />,
    description: "Simple scenes, 1–2 subjects, basic colors",
    example: '"A single red apple resting on a white marble tabletop"',
    timeLimit: "60 seconds",
    maxCoins: 5,
    orbColor1: "bg-emerald-500/10 group-hover:bg-emerald-500/20",
    orbColor2: "bg-teal-500/10 group-hover:bg-teal-500/20",
    borderColor: "border-emerald-500/20 hover:border-emerald-500/50",
    glowColor: "hover:shadow-[0_0_50px_-12px_rgba(16,185,129,0.25)]",
    iconColor: "text-emerald-400",
    badgeColor: "bg-emerald-500/10 text-emerald-300 border border-emerald-500/20",
    gradient: "from-emerald-500 to-teal-500",
  },
  medium: {
    label: "Medium",
    icon: <Brain className="w-8 h-8" />,
    description: "Scene + mood + basic style hint",
    example: '"A cozy brick cafe illuminated at night with warm golden lighting"',
    timeLimit: "3 minutes",
    maxCoins: 10,
    orbColor1: "bg-violet-500/10 group-hover:bg-violet-500/20",
    orbColor2: "bg-fuchsia-500/10 group-hover:bg-fuchsia-500/20",
    borderColor: "border-violet-500/20 hover:border-violet-500/50",
    glowColor: "hover:shadow-[0_0_50px_-12px_rgba(139,92,246,0.25)]",
    iconColor: "text-violet-400",
    badgeColor: "bg-violet-500/10 text-violet-300 border border-violet-500/20",
    gradient: "from-violet-500 to-purple-500",
  },
  hard: {
    label: "Hard",
    icon: <Flame className="w-8 h-8" />,
    description: "Artistic style, detailed composition, lighting",
    example: '"An impressionist oil painting of a misty vineyard at dawn, in the style of Monet"',
    timeLimit: "5 minutes",
    maxCoins: 15,
    orbColor1: "bg-orange-500/10 group-hover:bg-orange-500/20",
    orbColor2: "bg-red-500/10 group-hover:bg-red-500/20",
    borderColor: "border-orange-500/20 hover:border-orange-500/50",
    glowColor: "hover:shadow-[0_0_50px_-12px_rgba(249,115,22,0.25)]",
    iconColor: "text-orange-400",
    badgeColor: "bg-orange-500/10 text-orange-300 border border-orange-500/20",
    gradient: "from-orange-500 to-red-500",
  },
}

export default function DifficultySelector() {
  const router = useRouter()
  const [loading, setLoading] = useState<Difficulty | null>(null)

  const handleSelect = async (difficulty: Difficulty) => {
    setLoading(difficulty)
    try {
      const userRes = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL || 'http://localhost:3001'}/api/users/meapi`, { credentials: 'include' });
      const userData = await userRes.json();
      
      if (!userRes.ok || (!userData.data && !userData.user)) {
        toast.error("Please login to start the game")
        router.push(`/sign-in?from=/game`)
        setLoading(null)
        return
      }

      const data = await startGameRound(difficulty)
      sessionStorage.setItem('gameRound', JSON.stringify({
        roundId: data.roundId,
        targetImageUrl: data.targetImageUrl,
        timeLimit: data.timeLimit,
        difficulty,
      }))
      router.push(`/game/play`)
    } catch (err: any) {
      toast.error(err.message || "Failed to start game")
      if (err.message?.toLowerCase().includes("unauthorized") || err.message?.toLowerCase().includes("login")) {
        router.push(`/sign-in?from=/game`)
      }
      setLoading(null)
    }
  }

  return (
    <div className="min-h-screen bg-[#070010] px-4 pt-24 pb-12">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12"
      >
        <div className="inline-flex items-center gap-2 bg-violet-500/10 border border-violet-500/30 rounded-full px-4 py-1.5 mb-4">
          <Star className="w-4 h-4 text-violet-400" />
          <span className="text-sm text-violet-300 font-medium">AI Image Prompt Challenge</span>
        </div>
        <h1 className="text-4xl md:text-6xl font-black text-white mb-4 tracking-tight">
          Say{" "}
          <span className="text-secondary-foreground">
            What You See
          </span>
        </h1>
        <p className="text-[hsl(var(--muted-foreground))] text-lg max-w-xl mx-auto">
          An AI-generated image is shown. Write the prompt that could recreate it.
          Earn coins based on how close your image looks!
        </p>
      </motion.div>

      {/* Difficulty Cards */}
      <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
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
                relative overflow-hidden text-left rounded-3xl border border-white/5
                bg-gradient-to-br from-[#0d041e]/80 to-[#1b0a33]/60 backdrop-blur-xl group
                ${cfg.borderColor} transition-all duration-500
                shadow-2xl ${cfg.glowColor}
                disabled:opacity-60 disabled:cursor-not-allowed
                p-6
              `}
            >
              {/* Background ambient glows */}
              <div className={`absolute -top-10 -right-10 w-40 h-40 ${cfg.orbColor1} rounded-full blur-3xl -z-10 transition-all duration-500`} />
              <div className={`absolute -bottom-10 -left-10 w-40 h-40 ${cfg.orbColor2} rounded-full blur-3xl -z-10 transition-all duration-500`} />
              
              <div className="relative z-10">
                {/* Icon + Label */}
                <div className={`${cfg.iconColor} mb-4`}>{cfg.icon}</div>
                <div className="flex items-start justify-between mb-3">
                  <h3 className="text-2xl font-black text-white">{cfg.label}</h3>
                  <span className={`text-xs font-semibold px-2 py-1 rounded-full ${cfg.badgeColor} flex items-center`}>
                    Up to {cfg.maxCoins}<Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="Joule" width={14} height={14} className="inline-block mx-1" />
                  </span>
                </div>
                <p className="text-sm text-[hsl(var(--muted-foreground))] mb-4">{cfg.description}</p>
                <p className="text-xs text-[hsl(var(--muted-foreground))] italic mb-5 line-clamp-2">
                  eg: {cfg.example}
                </p>

                {/* Time limit */}
                <div className="flex items-center gap-2 mb-5">
                  <Clock className="w-4 h-4 text-[hsl(var(--muted-foreground))]" />
                  <span className="text-sm text-[hsl(var(--muted-foreground))]">{cfg.timeLimit}</span>
                </div>

                {/* CTA */}
                <div className={`
                  w-full flex items-center justify-center gap-2 
                  bg-gradient-to-tr from-violet-500 to-primary to-40% hover:opacity-80
                  text-white font-bold py-3.5 rounded-full transition-all duration-300
                  shadow-lg group-hover:shadow-[0_0_20px_rgba(139,92,246,0.4)] group-hover:scale-[1.02]
                  ease-in-out transform group-hover:-translate-y-1
                `}>
                  {loading === key ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <span >Start {cfg.label}</span>
                      <ChevronRight className="w-4 h-4" />
                    </>
                  )}
                </div>
              </div>
            </motion.button>
          )
        )}
      </div>

      {/* Info Row */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-4"
      >
      
      </motion.div>
    </div>
  )
}
