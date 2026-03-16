"use client"

import React, { useState } from "react"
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
    example: '"A red apple on a white table"',
    timeLimit: "60 seconds",
    maxCoins: 5,
    color: "from-emerald-500/20 to-teal-500/20",
    borderColor: "border-emerald-500/40 hover:border-emerald-400",
    glowColor: "shadow-emerald-500/20",
    iconColor: "text-emerald-400",
    badgeColor: "bg-emerald-500/20 text-emerald-300",
    gradient: "from-emerald-500 to-teal-500",
  },
  medium: {
    label: "Medium",
    icon: <Brain className="w-8 h-8" />,
    description: "Scene + mood + basic style hint",
    example: '"A cozy café at night with warm lighting"',
    timeLimit: "3 minutes",
    maxCoins: 12,
    color: "from-violet-500/20 to-purple-500/20",
    borderColor: "border-violet-500/40 hover:border-violet-400",
    glowColor: "shadow-violet-500/20",
    iconColor: "text-violet-400",
    badgeColor: "bg-violet-500/20 text-violet-300",
    gradient: "from-violet-500 to-purple-500",
  },
  hard: {
    label: "Hard",
    icon: <Flame className="w-8 h-8" />,
    description: "Artistic style, detailed composition, lighting",
    example: '"Impressionist painting of misty mountains at dawn"',
    timeLimit: "5 minutes",
    maxCoins: 25,
    color: "from-orange-500/20 to-red-500/20",
    borderColor: "border-orange-500/40 hover:border-orange-400",
    glowColor: "shadow-orange-500/20",
    iconColor: "text-orange-400",
    badgeColor: "bg-orange-500/20 text-orange-300",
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
          <span className="bg-gradient-to-r from-violet-400 to-purple-300 bg-clip-text text-transparent">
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
              whileHover={{ scale: 1.03, y: -4 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => handleSelect(key)}
              disabled={loading !== null}
              className={`
                relative overflow-hidden text-left rounded-2xl border-2 p-6
                bg-gradient-to-br ${cfg.color}
                ${cfg.borderColor} transition-all duration-300
                shadow-xl ${cfg.glowColor}
                disabled:opacity-60 disabled:cursor-not-allowed
              `}
            >
              {/* Background shimmer */}
              <div className={`absolute inset-0 bg-gradient-to-br ${cfg.color} opacity-50`} />
              
              <div className="relative z-10">
                {/* Icon + Label */}
                <div className={`${cfg.iconColor} mb-4`}>{cfg.icon}</div>
                <div className="flex items-start justify-between mb-3">
                  <h3 className="text-2xl font-black text-white">{cfg.label}</h3>
                  <span className={`text-xs font-semibold px-2 py-1 rounded-full ${cfg.badgeColor}`}>
                    Up to 🪙 {cfg.maxCoins}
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
                  bg-gradient-to-r ${cfg.gradient}
                  text-white font-bold py-3 rounded-xl transition-all
                `}>
                  {loading === key ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>Start {cfg.label}</span>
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
        {[
          { icon: <Brain className="w-5 h-5 text-violet-400" />, title: "AI-Generated Target", desc: "A unique image is created just for you each round" },
          { icon: <Zap className="w-5 h-5 text-yellow-400" />, title: "DALL-E 3 Generation", desc: "Your prompt generates a real AI image for comparison" },
          { icon: <Trophy className="w-5 h-5 text-amber-400" />, title: "CLIP Similarity Score", desc: "Advanced AI compares both images to calculate your score" },
        ].map((item, i) => (
          <div key={i} className="flex items-start gap-3 bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl p-4">
            <div className="mt-0.5">{item.icon}</div>
            <div>
              <p className="text-sm font-semibold text-white">{item.title}</p>
              <p className="text-xs text-[hsl(var(--muted-foreground))] mt-1">{item.desc}</p>
            </div>
          </div>
        ))}
      </motion.div>
    </div>
  )
}
