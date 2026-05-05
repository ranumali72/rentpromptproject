import type { Metadata } from "next"
import dynamic from "next/dynamic"

export const metadata: Metadata = {
  title: "AI Games | RentPrompts",
  description: "Explore featured AI games, challenge modes, and the latest leaderboard on RentPrompts.",
}

// AiGamesHub is a large client component (Framer Motion + leaderboard fetch).
// Dynamic import keeps it out of the initial page bundle.
const AiGamesHub = dynamic(() => import("@/components/game/AiGamesHub"), {
  ssr: false,
})

export default function AiGamesPage() {
  return <AiGamesHub />
}
