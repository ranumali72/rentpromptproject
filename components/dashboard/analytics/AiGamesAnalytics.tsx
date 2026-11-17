'use client'

import { useEffect, useMemo, useState } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Box, Flame, Gamepad2, Trophy, UserRound, Users } from 'lucide-react'
import Link from 'next/link'
import { useWindowParams } from '@/app/hooks/use-analytics'

const BACKEND_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL || 'http://localhost:3001'
const CLOUDFLARE_URL = process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2 || ''

interface PlayerRow {
  id: string
  name: string
  profileImage?: string | null
  isGuest: boolean
  totalGamesPlayed: number
  totalCoins: number
  /** null = not tracked for this player (guests have no weekly figure or streak). */
  weeklyCoins: number | null
  currentStreak: number | null
  rank: string
}

function toNumber(value: unknown): number {
  return typeof value === 'number' ? value : Number(value || 0)
}

function normalizePlayer(raw: any): PlayerRow {
  return {
    id: String(raw?.id || ''),
    name: raw?.name || 'Unknown',
    profileImage: raw?.profileImage || null,
    isGuest: raw?.isGuest ?? false,
    totalGamesPlayed: toNumber(raw?.totalGamesPlayed || 0),
    totalCoins: toNumber(raw?.totalCoins || 0),
    weeklyCoins: raw?.weeklyCoins == null ? null : toNumber(raw.weeklyCoins),
    currentStreak: raw?.currentStreak == null ? null : toNumber(raw.currentStreak),
    rank: raw?.rank || '—',
  }
}

function extractDocs(payload: any, mode: 'guests' | 'logged-in'): PlayerRow[] {
  const candidate = mode === 'guests' ? payload?.guests : payload?.loggedIn
  const docs = Array.isArray(candidate?.docs) ? candidate.docs : []
  return docs.map(normalizePlayer)
}

type GameKey = 'all' | 'say-what-you-see' | 'prompt-debugger' | 'daily-challenge'
const GAME_OPTIONS: { key: GameKey; label: string }[] = [
  { key: 'all', label: 'All Games' },
  { key: 'say-what-you-see', label: 'Say What You See' },
  { key: 'daily-challenge', label: 'One Image Challenge' },
  { key: 'prompt-debugger', label: 'Prompt Debugger' },
]

export const AiGamesAnalytics = () => {
  const w = useWindowParams()
  const windowKey = JSON.stringify(w)
  const windowQuery = new URLSearchParams(w as Record<string, string>).toString()
  // Defaults to the combined total across every game — the backend sums
  // both games' rounds collections per player for 'all'. Switch to a
  // specific game to drill into just that one's numbers (each has
  // different economics: credit costs, no difficulty tiers on Prompt
  // Debugger — so a combined view is additive, never a blended average).
  const [activeGame, setActiveGame] = useState<GameKey>('all')
  const [activeTab, setActiveTab] = useState<'guests' | 'logged-in'>('guests')
  const [guestRows, setGuestRows] = useState<PlayerRow[]>([])
  const [loggedRows, setLoggedRows] = useState<PlayerRow[]>([])
  const [summaryData, setSummaryData] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      try {
        setIsLoading(true)
        const res = await fetch(`${BACKEND_URL}/api/game/admin-analytics?page=1&${windowQuery}&game=${activeGame}`, { credentials: 'include' })
        const data = res.ok ? await res.json() : {}

        if (cancelled) return

        setGuestRows(extractDocs(data, 'guests'))
        setLoggedRows(extractDocs(data, 'logged-in'))
        setSummaryData(data.summary)
      } catch {
        if (cancelled) return
        setGuestRows([])
        setLoggedRows([])
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    load()
    return () => { cancelled = true }
  }, [windowKey, activeGame])

  const currentRows = useMemo(
    () => (activeTab === 'guests' ? guestRows : loggedRows),
    [activeTab, guestRows, loggedRows]
  )

  const summary = useMemo(() => {
    if (summaryData) {
      const s = activeTab === 'guests' ? summaryData.guests : summaryData.loggedIn
      return {
        players: s.players || 0,
        games: s.plays || 0,
        coins: s.coins || 0
      }
    }
    return { players: 0, games: 0, coins: 0 }
  }, [activeTab, summaryData])

  const gameSelector = (
    <div className="flex gap-2">
      {GAME_OPTIONS.map((g) => (
        <button
          key={g.key}
          onClick={() => setActiveGame(g.key)}
          className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
            activeGame === g.key
              ? 'border-primary bg-primary/10 text-primary'
              : 'border-border text-muted-foreground hover:text-foreground'
          }`}
        >
          {g.label}
        </button>
      ))}
    </div>
  )

  if (isLoading) {
    return (
      <div className="space-y-4 animate-in fade-in duration-500">
        {gameSelector}
        <div className="grid gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-xl border bg-card p-4 space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-muted animate-pulse" />
                <div className="h-3 w-16 bg-muted rounded animate-pulse" />
              </div>
              <div className="h-7 w-24 bg-muted rounded animate-pulse" />
            </div>
          ))}
        </div>
        <div className="rounded-xl border bg-card overflow-hidden">
          <div className="border-b px-5 py-4">
            <div className="flex gap-6">
              <div className="h-4 w-24 bg-muted rounded animate-pulse" />
              <div className="h-4 w-24 bg-muted rounded animate-pulse" />
            </div>
          </div>
          <div className="p-4 space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b last:border-0">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-muted animate-pulse" />
                  <div className="h-4 w-32 bg-muted rounded animate-pulse" />
                </div>
                <div className="flex gap-8">
                  <div className="h-4 w-12 bg-muted rounded animate-pulse" />
                  <div className="h-4 w-12 bg-muted rounded animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4 animate-in fade-in duration-500">
      {gameSelector}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-card p-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Users className="w-4 h-4" />
            Players
          </div>
          <div className="mt-2 text-2xl font-bold">{summary.players}</div>
        </div>
        <div className="rounded-xl border bg-card p-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Gamepad2 className="w-4 h-4" />
            Total Played
          </div>
          <div className="mt-2 text-2xl font-bold">{summary.games.toLocaleString()}</div>
        </div>
        <div className="rounded-xl border bg-card p-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Trophy className="w-4 h-4" />
            Total Win
          </div>
          <div className="mt-2 text-2xl font-bold flex items-center gap-1.5">
            {summary.coins.toLocaleString()}
            <img src={`${CLOUDFLARE_URL}/coin-png.webp`} className="w-5 h-5" alt="coins" />
          </div>
        </div>
      </div>

      <div className="rounded-xl border bg-card overflow-hidden">
        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'guests' | 'logged-in')} className="w-full">
          <div className="border-b px-5 pt-4">
            <TabsList className="bg-transparent p-0 h-auto gap-6 rounded-none">
              <TabsTrigger value="guests" className="gap-2 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 pb-3">
                <UserRound className="w-4 h-4" />
                Guest Users
              </TabsTrigger>
              <TabsTrigger value="logged-in" className="gap-2 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 pb-3">
                <Users className="w-4 h-4" />
                Logged-in Users
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="guests" className="mt-0">
            <PlayersTable rows={guestRows} isLoading={false} />
            {!isLoading && (
              <div className="border-t bg-muted/20 p-2 text-center">
                <Link href={`/dashboard/analytics/admin/view/top-gamers?${windowQuery}&playerType=guests&game=${activeGame}`} className="text-xs font-medium text-muted-foreground hover:text-primary hover:underline">
                  See Full List →
                </Link>
              </div>
            )}
          </TabsContent>
          <TabsContent value="logged-in" className="mt-0">
            <PlayersTable rows={loggedRows} isLoading={false} />
            {!isLoading && (
              <div className="border-t bg-muted/20 p-2 text-center">
                <Link href={`/dashboard/analytics/admin/view/top-gamers?${windowQuery}&playerType=logged-in&game=${activeGame}`} className="text-xs font-medium text-muted-foreground hover:text-primary hover:underline">
                  See Full List →
                </Link>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

/** Cartoon SVG avatar for guest users */
const GuestAvatar = () => (
  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center flex-shrink-0">
    <svg viewBox="0 0 32 32" fill="none" className="w-5 h-5" xmlns="http://www.w3.org/2000/svg">
      <circle cx="16" cy="11" r="5" fill="white" opacity="0.9"/>
      <ellipse cx="16" cy="24" rx="8" ry="5" fill="white" opacity="0.9"/>
      {/* Eyes */}
      <circle cx="14" cy="10" r="1" fill="#6366f1"/>
      <circle cx="18" cy="10" r="1" fill="#6366f1"/>
      {/* Smile */}
      <path d="M13.5 13 Q16 15 18.5 13" stroke="#6366f1" strokeWidth="1" strokeLinecap="round" fill="none"/>
    </svg>
  </div>
)

const CLOUDFLARE_URL_COINS = process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2 || ''

const getImageUrl = (url: string | null | undefined) => {
  if (!url) return null
  if (url.startsWith('http')) return url
  return `${BACKEND_URL}${url}`
}

const PlayersTable = ({ rows, isLoading }: { rows: PlayerRow[]; isLoading: boolean }) => {
  if (isLoading) {
    return <div className="p-6 text-sm text-muted-foreground">Loading AI games analytics...</div>
  }

  if (rows.length === 0) {
    return (
      <div className="p-12 text-center text-muted-foreground flex flex-col items-center justify-center gap-2">
        <Box className="w-8 h-8 opacity-20" />
        <p>No AI games analytics found yet.</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto scrollbar-hide">
      <table className="w-full text-sm text-left align-middle">
        <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
          <tr>
            <th className="px-4 py-3 font-medium">Player</th>
            <th className="px-4 py-3 font-medium text-center">Games Played</th>
            <th className="px-4 py-3 font-medium text-center">Current Streak</th>
            <th className="px-4 py-3 font-medium text-center">Weekly Won</th>
            <th className="px-4 py-3 font-medium text-center">Total Won</th>
            <th className="px-4 py-3 font-medium text-center">Rank</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.slice(0, 5).map((row) => (
            <tr key={row.id} className="hover:bg-muted/30 transition-colors">
              <td className="px-4 py-3">
                <div className="flex items-center gap-2.5">
                  {row.isGuest ? (
                    <GuestAvatar />
                  ) : row.profileImage ? (
                    <img
                      src={getImageUrl(row.profileImage) || ''}
                      alt={row.name}
                      className="w-8 h-8 rounded-full object-cover flex-shrink-0 ring-1 ring-border"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 text-xs font-bold text-primary">
                      {row.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <span className="font-medium truncate max-w-[120px]" title={row.name}>{row.name}</span>
                </div>
              </td>
              <td className="px-4 py-3 text-center font-medium">{row.totalGamesPlayed}</td>
              <td className="px-4 py-3 text-center">
                {(row.currentStreak ?? 0) > 0 ? (
                  <span className="inline-flex items-center gap-1 text-orange-500 font-medium">
                    <Flame className="w-3.5 h-3.5" />
                    {row.currentStreak}d
                  </span>
                ) : '—'}
              </td>
              <td className="px-4 py-3 text-center">
                {row.weeklyCoins == null ? (
                  <span className="text-muted-foreground" title="Not tracked for guests">—</span>
                ) : (
                  <div className="flex items-center justify-center gap-1">
                    {row.weeklyCoins.toLocaleString()}
                    <img src={`${CLOUDFLARE_URL}/coin-png.webp`} className="w-3.5 h-3.5" alt="coins" />
                  </div>
                )}
              </td>
              <td className="px-4 py-3 text-center font-bold">
                <div className="flex items-center justify-center gap-1 text-green-600">
                  {row.totalCoins.toLocaleString()}
                  <img src={`${CLOUDFLARE_URL}/coin-png.webp`} className="w-3.5 h-3.5" alt="coins" />
                </div>
              </td>
              <td className="px-4 py-3 text-center capitalize text-muted-foreground">{row.rank}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
