"use client"

export interface LeaderboardSharePayload {
  username: string
  rank: number
  totalEarned: number
  gamesCount?: number
}

export const buildLeaderboardShareUrl = (payload: LeaderboardSharePayload) => {
  if (typeof window === "undefined") return "/ai-games/say-what-you-see"

  const params = new URLSearchParams({
    challenge: "1",
    username: payload.username,
    rank: String(payload.rank),
    coins: String(payload.totalEarned),
  })

  if (typeof payload.gamesCount === "number") {
    params.set("games", String(payload.gamesCount))
  }

  return `${window.location.origin}/ai-games/say-what-you-see?${params.toString()}`
}

export const buildLeaderboardShareText = (payload: LeaderboardSharePayload) => {
  const parts = [
    `I am currently rank #${payload.rank} on the RentPrompts platform`,
    `with ${payload.totalEarned} joules`,
  ]

  if (typeof payload.gamesCount === "number") {
    parts.push(`${payload.gamesCount} games played`)
  }

  return `${parts.join(" | ")}. Come and beat my score!`
}

export const shareLeaderboardNative = async (payload: LeaderboardSharePayload) => {
  if (!navigator.share) return false

  await navigator.share({
    title: "RentPrompts Game Challenge",
    text: buildLeaderboardShareText(payload),
    url: buildLeaderboardShareUrl(payload),
  })

  return true
}

export const shareLeaderboardWhatsApp = (payload: LeaderboardSharePayload) => {
  const text = `${buildLeaderboardShareText(payload)} ${buildLeaderboardShareUrl(payload)}`
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer")
}

export const copyLeaderboardShareLink = async (payload: LeaderboardSharePayload) => {
  const text = `${buildLeaderboardShareText(payload)} ${buildLeaderboardShareUrl(payload)}`
  await navigator.clipboard.writeText(text)
  return text
}

export const buildLeaderboardChallengeMessage = (params: URLSearchParams) => {
  const username = params.get("username")
  const rank = params.get("rank")
  const coins = params.get("coins")
  const games = params.get("games")

  const parts = [`${username || "A player"} challenged you`]

  if (rank) parts.push(`Rank #${rank}`)
  if (coins) parts.push(`${coins} joules`)
  if (games) parts.push(`${games} games`)

  return parts.join(" | ")
}
