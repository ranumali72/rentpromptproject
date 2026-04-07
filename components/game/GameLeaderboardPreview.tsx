"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useState } from "react"
import { Copy, Share2, Trophy } from "lucide-react"
import { toast } from "sonner"

import { copyLeaderboardShareLink, shareLeaderboardNative } from "@/lib/gameShare"
import { fetchGameDashboardStats } from "@/services/game/gameService"

interface LeaderboardEntry {
  rank: number
  username: string
  totalEarned: number
  gamesCount: number
  profileImage?: string | null
}

export default function GameLeaderboardPreview({
  title = "Today's Leaderboard",
  description = "Top players from today's Say What You See sessions.",
  className = "",
}: {
  title?: string
  description?: string
  className?: string
}) {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadStats = async () => {
      try {
        const dashboardData = await fetchGameDashboardStats()
        setEntries(dashboardData?.daily_stats || [])
      } catch (error) {
        console.error("Failed to load game leaderboard", error)
      } finally {
        setLoading(false)
      }
    }

    loadStats()
  }, [])

  const handleShare = async (entry: LeaderboardEntry) => {
    try {
      const shared = await shareLeaderboardNative(entry)
      if (!shared) {
        await copyLeaderboardShareLink(entry)
        toast.success("Share message copied")
      }
    } catch {
      try {
        await copyLeaderboardShareLink(entry)
        toast.success("Share message copied")
      } catch {
        toast.error("Couldn't share challenge")
      }
    }
  }

  const handleCopy = async (entry: LeaderboardEntry) => {
    try {
      await copyLeaderboardShareLink(entry)
      toast.success("Challenge link copied")
    } catch {
      toast.error("Couldn't copy challenge link")
    }
  }

  return (
    <section className={`max-w-6xl mx-auto ${className}`}>
      <div className="rounded-[2rem] border border-white/10 bg-[#110d22] p-5 md:p-7 shadow-[0_25px_80px_rgba(0,0,0,0.35)]">
        <div className="mb-5 flex items-center justify-between gap-4">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-yellow-500/20 bg-yellow-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.25em] text-yellow-300">
              <Trophy className="h-3.5 w-3.5" />
              Leaderboard
            </div>
            <h2 className="text-2xl font-black text-white md:text-3xl">{title}</h2>
            <p className="mt-1 text-sm text-gray-400">{description}</p>
          </div>
          <Link href="/community#leaderboard" className="text-sm font-semibold text-violet-300 hover:text-violet-200">
            View full -&gt;
          </Link>
        </div>

        <div className="space-y-3">
          {loading &&
            Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="h-[72px] animate-pulse rounded-2xl border border-white/5 bg-white/5" />
            ))}

          {!loading &&
            entries.slice(0, 4).map((entry) => (
              <div
                key={`${entry.rank}-${entry.username}`}
                className="flex flex-col gap-3 rounded-2xl border border-white/6 bg-[#120c1f] p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="text-sm font-black text-violet-300">#{entry.rank}</span>
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-white">{entry.username}</p>
                    <p className="text-xs text-gray-400">{entry.gamesCount} games played</p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <p className="whitespace-nowrap text-sm font-semibold text-white">
                    {entry.totalEarned.toLocaleString()}
                    <Image
                      src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                      alt="Joules"
                      width={14}
                      height={14}
                      className="ml-1 inline-block"
                    />
                  </p>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleShare(entry)}
                      className="inline-flex h-10 items-center justify-center rounded-xl border border-violet-500/30 bg-violet-500/15 px-3 text-violet-100 transition-colors hover:bg-violet-500/25"
                      aria-label={`Share ${entry.username}'s challenge`}
                    >
                      <Share2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleCopy(entry)}
                      className="inline-flex h-10 items-center justify-center rounded-xl border border-white/15 bg-white/10 px-3 text-white transition-colors hover:bg-white/15"
                      aria-label={`Copy ${entry.username}'s challenge link`}
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}

          {!loading && entries.length === 0 && (
            <p className="rounded-2xl border border-dashed border-white/10 px-4 py-8 text-center text-sm text-gray-400">
              Play now to fill the leaderboard.
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
