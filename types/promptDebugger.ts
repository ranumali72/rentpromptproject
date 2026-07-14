export type ChallengeType =
  | "missing-detail"
  | "multi-detail-rewrite"
  | "identify-technique"
  | "add-role"
  | "add-context"
  | "arrange-sequence"
  | "remove-filler"
  | "choose-better"
  | "make-premium"
  | "bug-hunt"

export const REWRITE_TYPES: ChallengeType[] = [
  "missing-detail",
  "multi-detail-rewrite",
  "add-role",
  "add-context",
  "make-premium",
]

// The complete 20-level curriculum — every level teaches a genuinely
// distinct real prompting skill, from absolute basics to advanced. There is
// no tier-repeat/endless mode; the game is complete once level 20 is passed.
export const LEVEL_LABELS: Record<number, string> = {
  1: "Missing Detail",
  2: "Multi-Detail Rewrite",
  3: "Identify the Technique",
  4: "Add Missing Role",
  5: "Add Missing Context",
  6: "Arrange the Sequence",
  7: "Remove the Filler",
  8: "Choose the Better Prompt",
  9: "Make It Premium",
  10: "Bug Hunt",
  11: "Few-Shot Examples",
  12: "Chain-of-Thought Reasoning",
  13: "System vs User Instructions",
  14: "Setting Constraints & Limits",
  15: "Structured Output",
  16: "Avoiding Ambiguity",
  17: "Iterative Refinement",
  18: "Prompt Chaining",
  19: "Conflicting Instructions (Advanced)",
  20: "Prompt Engineering Mastery",
}

export const LEVEL_SKILLS: Record<number, string> = {
  1: "Add the single missing detail.",
  2: "Add several missing details together.",
  3: "Recognize which prompting technique is being used.",
  4: "Add a missing role or persona to the prompt.",
  5: "Add the missing audience or context.",
  6: "Arrange prompt elements in the correct order.",
  7: "Trim filler while keeping the useful instruction.",
  8: "Judge which of two prompts is actually better.",
  9: "Turn a basic prompt into a premium, ready-to-use one.",
  10: "Find hidden bugs before repairing the prompt.",
  11: "Give the AI examples to imitate instead of describing style in words.",
  12: "Ask the AI to reason step by step for more reliable answers.",
  13: "Tell apart a persistent behavior rule from a one-off request.",
  14: "Set explicit, realistic limits: length, tone, include/avoid.",
  15: "Demand a precise output shape — tables, lists, or JSON.",
  16: "Spot instructions that sound complete but are still ambiguous.",
  17: "Give specific, actionable feedback to refine a weak result.",
  18: "Break one big task into an ordered chain of smaller prompts.",
  19: "Catch subtle, non-obvious contradictions in an advanced prompt.",
  20: "Diagnose and repair multiple interacting issues at once — capstone.",
}

export const MAX_DESIGNED_LEVEL = 20 // the whole game — no level exists beyond this

export function getLevelLabel(level: number): string {
  return LEVEL_LABELS[level] ?? `Level ${level}`
}

export function getLevelSkill(level: number): string {
  return LEVEL_SKILLS[level] ?? ""
}

export interface McqOption {
  index: number
  text: string
}

export interface SequenceItem {
  id: number
  text: string
}

export interface FillerSegment {
  index: number
  text: string
}

export interface BugOption {
  index: number
  text: string
}

export interface RoundContent {
  contentId: string
  challengeType: ChallengeType
  level: number
  task: string
  lesson: string
  brokenPrompt?: string
  badOutputExample?: string
  hint?: string
  options?: McqOption[]
  items?: SequenceItem[]
  segments?: FillerSegment[]
  bugBank?: BugOption[]
  bugsRequired?: number
}

export interface StartRoundResponse {
  success: true
  roundId: string
  content: RoundContent
  maxAttempts: number
}

export interface RubricScores {
  clarity: number
  context: number
  specificity: number
  constraints: number
  outputFormat: number
}

export interface RunResult {
  success: true
  scores: RubricScores
  totalScore: number
  feedback: string
  detectedTags: string[]
  selfAwarenessScore: number
  improvedOutput: string
  attemptsUsed: number
  attemptsRemaining: number
}

export interface AnswerResult {
  success: true
  correct: boolean
  totalScore: number
  explanation: string
  lesson: string
}

export interface DetectBugsResult {
  success: true
  correct: number
  wrong: number
  totalReal: number
  realBugs: { index: number; text: string }[]
}

export interface SubmitResult {
  success: true
  totalScore: number
  coinsEarned: number
  newStreak: number
  newRank: string
  unlockedLevel: number
  gameCompleted: boolean
  newTotalCoins: number
  isGuestRound: boolean
}

export const TAG_OPTIONS = [
  "Added Context",
  "Defined Role",
  "Added Examples",
  "Added Constraints",
  "Specified Output Format",
]
