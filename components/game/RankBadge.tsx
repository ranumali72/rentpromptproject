"use client"

import { motion } from "framer-motion"
import { Award, Compass, Wand2, Diamond, Flame, Rocket, Crown } from "lucide-react"

const RANK_CONFIG = {
  beginner: { icon: Award, label: "Beginner", color: "from-amber-700 to-amber-600", border: "border-amber-700/40", coins: "0–50", iconColor: "text-amber-300" },
  explorer: { icon: Compass, label: "Explorer", color: "from-slate-400 to-slate-300", border: "border-slate-400/40", coins: "51–150", iconColor: "text-slate-100" },
  creator: { icon: Wand2, label: "Creator", color: "from-yellow-500 to-amber-400", border: "border-yellow-500/40", coins: "151–350", iconColor: "text-yellow-100" },
  artist: { icon: Diamond, label: "Artist", color: "from-cyan-500 to-blue-400", border: "border-cyan-500/40", coins: "351–700", iconColor: "text-cyan-100" },
  visionary: { icon: Flame, label: "Visionary", color: "from-orange-500 to-red-500", border: "border-orange-500/40", coins: "701–1200", iconColor: "text-orange-100" },
  prompt_master: { icon: Rocket, label: "Prompt Master", color: "from-violet-500 to-purple-500", border: "border-violet-500/40", coins: "1201–2000", iconColor: "text-violet-100" },
  legend: { icon: Crown, label: "Legend", color: "from-yellow-400 via-orange-400 to-pink-500", border: "border-yellow-400/40", coins: "2000+", iconColor: "text-yellow-200" },
}

type Rank = keyof typeof RANK_CONFIG

interface RankBadgeProps {
  rank: Rank
  size?: "sm" | "md" | "lg"
  showLabel?: boolean
  showCoins?: boolean
  animate?: boolean
}

export default function RankBadge({
  rank,
  size = "md",
  showLabel = true,
  showCoins = false,
  animate = false,
}: RankBadgeProps) {
  const cfg = RANK_CONFIG[rank] || RANK_CONFIG.beginner
  const sizeClasses = {
    sm: { iconSize: "w-4 h-4", wrapper: "px-3 py-1 text-xs", badge: "gap-1.5" },
    md: { iconSize: "w-5 h-5", wrapper: "px-4 py-1.5 text-sm", badge: "gap-2" },
    lg: { iconSize: "w-8 h-8", wrapper: "px-6 py-2 text-base", badge: "gap-3" },
  }
  const s = sizeClasses[size]
  const Icon = cfg.icon

  const content = (
    <div
      className={`
        inline-flex items-center ${s.badge} ${s.wrapper}
        bg-gradient-to-r ${cfg.color} text-white font-bold rounded-full
        border ${cfg.border} shadow-lg
      `}
    >
      <Icon className={`${s.iconSize} ${cfg.iconColor || 'text-white'}`} />
      {showLabel && <span>{cfg.label}</span>}
      {showCoins && <span className="opacity-70 text-xs">({cfg.coins} coins)</span>}
    </div>
  )

  if (animate) {
    return (
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", damping: 10, stiffness: 200 }}
      >
        {content}
      </motion.div>
    )
  }

  return content
}
