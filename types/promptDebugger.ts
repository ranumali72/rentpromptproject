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
  | "bug-hunt" // legacy — no level maps to this anymore, kept for old in-flight rounds
  | "bug-detect" // standalone: spot the bugs, scored on detection accuracy alone
  | "bug-repair" // standalone: fix a prompt known to have a bug, scored like any rewrite level

export const REWRITE_TYPES: ChallengeType[] = [
  "missing-detail",
  "multi-detail-rewrite",
  "add-role",
  "add-context",
  "make-premium",
  "bug-repair",
]

// The core 23-level curriculum — every level teaches a genuinely distinct
// real prompting skill, from absolute basics to advanced. Levels never run
// out: once the last core level is cleared, the curriculum cycles (see
// getLevelLabel/getLevelSkill below). Every former "bug-hunt" (spot the bug +
// repair it in one level) is now two separate levels back to back.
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
  10: "Bug Hunt: Spot the Bug",
  11: "Bug Hunt: Fix the Bug",
  12: "Few-Shot Examples",
  13: "Chain-of-Thought Reasoning",
  14: "System vs User Instructions",
  15: "Setting Constraints & Limits",
  16: "Structured Output",
  17: "Avoiding Ambiguity",
  18: "Iterative Refinement",
  19: "Prompt Chaining",
  20: "Conflicting Instructions: Spot It",
  21: "Conflicting Instructions: Fix It",
  22: "Capstone: Spot the Bugs",
  23: "Capstone: Fix the Bugs",
}

export const LEVEL_SKILLS: Record<number, string> = {
  1: "Add the single missing detail.",
  2: "Add several missing details together.",
  3: "Recognize which prompting technique is being used.",
  4: "Add a missing role or persona to the prompt.",
  5: "Add the missing audience or context.",
  6: "Arrange prompt elements in the correct order.",
  7: "Trim filler while keeping the useful instruction.",
  8: "Judge which of several prompts is actually the best.",
  9: "Turn a basic prompt into a premium, ready-to-use one.",
  10: "Find every hidden bug in a prompt before moving on to fix it.",
  11: "Repair a prompt once you know exactly what its hidden bug is.",
  12: "Give the AI examples to imitate instead of describing style in words.",
  13: "Ask the AI to reason step by step for more reliable answers.",
  14: "Tell apart a persistent behavior rule from a one-off request.",
  15: "Set explicit, realistic limits: length, tone, include/avoid.",
  16: "Demand a precise output shape — tables, lists, or JSON.",
  17: "Spot instructions that sound complete but are still ambiguous.",
  18: "Give specific, actionable feedback to refine a weak result.",
  19: "Break one big task into an ordered chain of smaller prompts.",
  20: "Catch a subtle, non-obvious contradiction in an advanced prompt.",
  21: "Repair an advanced prompt once its subtle contradiction is known.",
  22: "Diagnose multiple interacting issues at once — the final spot-the-bug test.",
  23: "Fully repair multiple interacting issues at once — the true capstone.",
}

export const CURRICULUM_LENGTH = 23 // length of the core, hand-designed curriculum — NOT a level cap

// Level 21 maps to slot 1, level 41 to slot 1 again (lap 3), etc. Levels never run out.
function levelCycle(level: number): { lap: number; positionInCycle: number } {
  const lap = Math.floor((level - 1) / CURRICULUM_LENGTH)
  const positionInCycle = ((level - 1) % CURRICULUM_LENGTH) + 1
  return { lap, positionInCycle }
}

export function getLevelLabel(level: number): string {
  const { lap, positionInCycle } = levelCycle(level)
  const base = LEVEL_LABELS[positionInCycle] ?? `Level ${positionInCycle}`
  return lap === 0 ? base : `${base} (Round ${lap + 1})`
}

export function getLevelSkill(level: number): string {
  const { positionInCycle } = levelCycle(level)
  return LEVEL_SKILLS[positionInCycle] ?? ""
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

// Standalone bug-detect level — same detection payload as legacy bug-hunt,
// plus a final score/pass verdict since detection alone is the whole round.
export interface BugDetectApiResult extends DetectBugsResult {
  totalScore: number
  passed: boolean
  lesson: string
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
