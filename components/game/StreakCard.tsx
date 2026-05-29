"use client"

import React, { useState, useEffect } from "react"
import Image from "next/image"
import { motion } from "framer-motion"
import { Flame, Clock, AlertCircle } from "lucide-react"
import { fetchStrikeInfo } from "@/services/game/gameService"

interface StreakData {
  strikeCount: number
  strikeStatus: 'safe' | 'in_danger' | 'broken' | 'no_streak'
  timeRemainingSeconds: number
  timeRemainingFormatted: string
  dailyGameCount: number
  needsPlayToday: boolean
}

export default function StreakCard() {
  const [streak, setStreak] = useState<StreakData | null>(null)
  const [loading, setLoading] = useState(true)
  const [timeRemaining, setTimeRemaining] = useState<string>('')

  useEffect(() => {
    const loadStrike = async () => {
      try {
        const data = await fetchStrikeInfo()
        setStreak(data)
        setTimeRemaining(data.timeRemainingFormatted)
      } catch (error) {
        console.error('Failed to load strike info:', error)
      } finally {
        setLoading(false)
      }
    }

    loadStrike()
    const interval = setInterval(loadStrike, 30000) // Refresh every 30 seconds
    return () => clearInterval(interval)
  }, [])

  // Format time remaining with countdown effect
  useEffect(() => {
    if (!streak) return

    const updateTime = () => {
      const now = new Date()
      const tomorrow = new Date(now)
      tomorrow.setDate(tomorrow.getDate() + 1)
      tomorrow.setHours(0, 0, 0, 0)

      const remaining = tomorrow.getTime() - now.getTime()
      const hours = Math.floor(remaining / (1000 * 60 * 60))
      const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60))
      setTimeRemaining(`${hours}h ${minutes}m`)
    }

    updateTime()
    const timer = setInterval(updateTime, 60000) // Update every minute
    return () => clearInterval(timer)
  }, [streak])

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-violet-500/10 to-indigo-500/10 border border-violet-500/20 rounded-2xl p-6 backdrop-blur-sm">
        <div className="animate-pulse flex items-center gap-4">
          <div className="w-12 h-12 bg-violet-500/20 rounded-full"></div>
          <div className="flex-1">
            <div className="h-4 bg-violet-500/20 rounded w-32 mb-2"></div>
            <div className="h-3 bg-violet-500/10 rounded w-24"></div>
          </div>
        </div>
      </div>
    )
  }

  if (!streak) return null

  const statusConfig = {
    safe: {
      bg: 'from-emerald-500/10 to-teal-500/10',
      border: 'border-emerald-500/30',
      icon: '',
      message: "You're on a {count}-day streak! 🔥",
      subtitle: 'Play today to keep it alive',
      color: 'text-emerald-400',
    },
    in_danger: {
      bg: 'from-amber-500/10 to-orange-500/10',
      border: 'border-amber-500/30',
      icon: '⚠️',
      message: "Play now to save your {count}-day streak!",
      subtitle: 'Time running out',
      color: 'text-amber-400',
    },
    broken: {
      bg: 'from-red-500/10 to-pink-500/10',
      border: 'border-red-500/30',
      icon: '❌',
      message: 'Streak broken. Start a new one!',
      subtitle: 'Play now to begin',
      color: 'text-red-400',
    },
    no_streak: {
      bg: 'from-violet-500/10 to-purple-500/10',
      border: 'border-violet-500/30',
      icon: '✨',
      message: 'Start your first streak today!',
      subtitle: 'Play a game to begin',
      color: 'text-violet-400',
    },
  }

  const config = statusConfig[streak.strikeStatus]

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className={`
        bg-gradient-to-br ${config.bg}
        border ${config.border}
        rounded-2xl p-6 backdrop-blur-sm
        relative overflow-hidden
      `}
    >
      {/* Background decoration */}
      {streak.strikeStatus === 'safe' && (
        <div className="absolute inset-0 opacity-5">
          <Flame className="absolute top-2 right-4 w-16 h-16 text-emerald-400" />
        </div>
      )}

      <div className="relative z-10 flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <Flame className={`w-5 h-5 ${config.color}`} />
            <Image
              src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
              width={18}
              height={18}
              alt="Joules"
              className="object-contain"
            />
            <h3 className="text-lg font-bold text-white">
              {config.message.replace('{count}', streak.strikeCount.toString())}
            </h3>
          </div>

          <p className="text-sm text-gray-300 mb-4">{config.subtitle}</p>

          {streak.strikeStatus !== 'no_streak' && streak.strikeStatus !== 'broken' && (
            <div className="flex items-center gap-3 bg-white/5 rounded-lg p-3">
              <Clock className="w-4 h-4 text-gray-400" />
              <div>
                <p className="text-xs text-gray-400">Time remaining</p>
                <p className="text-sm font-semibold text-white">{timeRemaining}</p>
              </div>
            </div>
          )}

          {streak.strikeStatus === 'in_danger' && (
            <div className="mt-3 flex items-center gap-2 bg-amber-500/10 rounded-lg p-2">
              <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0" />
              <p className="text-xs text-amber-300">You need to play today to keep your streak!</p>
            </div>
          )}
        </div>
      </div>

      {/* Daily games progress indicator */}
      {streak.strikeStatus !== 'broken' && streak.strikeStatus !== 'no_streak' && (
        <div className="mt-4 pt-4 border-t border-white/10">
          <p className="text-xs text-gray-400 mb-2">Games today: {streak.dailyGameCount}</p>
          <div className="w-full bg-white/10 rounded-full h-2">
            <div
              className="bg-gradient-to-r from-emerald-400 to-teal-400 h-2 rounded-full"
              style={{ width: `${Math.min(100, (streak.dailyGameCount / 3) * 100)}%` }}
            />
          </div>
        </div>
      )}
    </motion.div>
  )
}
