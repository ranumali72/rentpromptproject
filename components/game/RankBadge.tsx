"use client"

import { motion } from "framer-motion"

const RANK_CONFIG = {
  beginner: { icon: "🥉", label: "Beginner", color: "from-amber-700 to-amber-600", border: "border-amber-700/40", coins: "0–50" },
  explorer: { icon: "🥈", label: "Explorer", color: "from-slate-400 to-slate-300", border: "border-slate-400/40", coins: "51–150" },
  creator: { icon: "🥇", label: "Creator", color: "from-yellow-500 to-amber-400", border: "border-yellow-500/40", coins: "151–350" },
  artist: { icon: "💎", label: "Artist", color: "from-cyan-500 to-blue-400", border: "border-cyan-500/40", coins: "351–700" },
  visionary: { icon: "🔥", label: "Visionary", color: "from-orange-500 to-red-500", border: "border-orange-500/40", coins: "701–1200" },
  prompt_master: { icon: "🚀", label: "Prompt Master", color: "from-violet-500 to-purple-500", border: "border-violet-500/40", coins: "1201–2000" },
  legend: { icon: "👑", label: "Legend", color: "from-yellow-400 via-orange-400 to-pink-500", border: "border-yellow-400/40", coins: "2000+" },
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
    sm: { icon: "text-xl", wrapper: "px-3 py-1 text-xs", badge: "gap-1.5" },
    md: { icon: "text-2xl", wrapper: "px-4 py-1.5 text-sm", badge: "gap-2" },
    lg: { icon: "text-4xl", wrapper: "px-6 py-2 text-base", badge: "gap-3" },
  }
  const s = sizeClasses[size]

  const content = (
    <div
      className={`
        inline-flex items-center ${s.badge} ${s.wrapper}
        bg-gradient-to-r ${cfg.color} text-white font-bold rounded-full
        border ${cfg.border} shadow-lg
      `}
    >
      <span className={s.icon}>{cfg.icon}</span>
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
