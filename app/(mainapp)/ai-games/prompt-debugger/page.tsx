import type { Metadata } from "next"
import PromptDebuggerLanding from "@/components/game/promptDebugger/PromptDebuggerLanding"

export const metadata: Metadata = {
  title: "Prompt Debugger — Fix Broken Prompts & Learn AI Prompting | RentPrompts",
  description:
    "Fix broken prompts, compare AI outputs, and learn exactly why better prompts work. Ten levels of hands-on prompt engineering training.",
}

export default function PromptDebuggerPage() {
  return <PromptDebuggerLanding />
}
