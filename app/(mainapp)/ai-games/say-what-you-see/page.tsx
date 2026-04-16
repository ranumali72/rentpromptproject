import type { Metadata } from "next"

import SayWhatYouSeeLanding from "@/components/game/SayWhatYouSeeLanding"

export const metadata: Metadata = {
  title: "AI Prompt Game - Say What You See | RentPrompts",
  description: "Match AI-generated images with your prompts to earn joules. Test your prompt engineering skills.",
}

export default function SayWhatYouSeePage() {
  return <SayWhatYouSeeLanding />
}
