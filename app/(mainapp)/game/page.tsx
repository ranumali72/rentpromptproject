import DifficultySelector from "@/components/game/DifficultySelector"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "AI Prompt Game — Say What You See | RentPrompts",
  description: "Match AI-generated images with your prompts to earn joules. Test your prompt engineering skills!",
}

export default function GamePage() {
  return <DifficultySelector />
}
