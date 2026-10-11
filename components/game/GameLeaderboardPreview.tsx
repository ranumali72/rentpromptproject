"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useState } from "react"
import { Copy, Share2, Trophy } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { toast } from "sonner"

import { copyLeaderboardShareLink, shareLeaderboardNative } from "@/lib/gameShare"
import { fetchLeaderboardStats } from "@/services/community/communityServices"
import { getProfileImageUrl } from "@/lib/utils"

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
  period = "all",
  source = "game",
}: {
  title?: string
  description?: string
  className?: string
  period?: "week" | "month" | "all"
  source?: "all" | "bounty" | "game" | "battle" | "remix"
}) {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadStats = async () => {
      try {
        const res = await fetchLeaderboardStats('earners', period, 4, 1, source)
        if (res?.success && res?.data) {
          const mapped = res.data.map((u: any, idx: number) => ({
            rank: idx + 1,
            username: u.name || u.username || 'Anon',
            totalEarned: u.earnings || 0,
            gamesCount: u.games || 0,
            profileImage: typeof u.avatar === 'string' ? u.avatar : u.avatar?.url
          }))
          setEntries(mapped)
        }
      } catch (error) {
        console.error("Failed to load global game leaderboard", error)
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
      toast.success("Link copied!")
    } catch {
      toast.error("Couldn't copy link")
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
          <Link
            href={`/community?source=${source}&period=${period}#leaderboard`}
            className="text-sm font-semibold text-violet-300 hover:text-violet-200"
          >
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
                <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                  <span className="w-6 text-center text-sm font-black text-violet-300">#{entry.rank}</span>
                  <Avatar className="h-10 w-10 border border-white/10 transition-colors group-hover:border-primary/50">
                    <AvatarImage src={getProfileImageUrl(entry.profileImage)} />
                    <AvatarFallback className="bg-secondary text-xs">
                      {entry.username?.charAt(0) || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <Link
                      href={`/users/${entry.username}`}
                      className="hover:underline decoration-primary/50 underline-offset-2"
                    >
                      <p className="truncate text-sm sm:text-base font-bold text-white">{entry.username}</p>
                    </Link>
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
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-violet-500/20 bg-violet-500/10 text-violet-200 transition-colors hover:bg-violet-500/20"
                      aria-label={`Share ${entry.username}'s challenge`}
                    >
                      <Share2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => handleCopy(entry)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-gray-300 transition-colors hover:bg-white/15 hover:text-white"
                      aria-label={`Copy ${entry.username}'s challenge link`}
                    >
                      <Copy className="h-3.5 w-3.5" />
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
