import type { Metadata } from "next"

import AiGamesHub from "@/components/game/AiGamesHub"

export const metadata: Metadata = {
  title: "AI Games | RentPrompts",
  description: "Explore featured AI games, challenge modes, and the latest leaderboard on RentPrompts.",
}

export default function AiGamesPage() {
  return <AiGamesHub />
}
