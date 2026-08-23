// shared/types/aria.ts

export interface ARIAResponse {
  responseId: string
  sessionId: string
  timestamp: string
  message: string
  progressSteps?: ProgressStep[]
  components?: ResponseComponent[]
  actions?: ActionGroup
  clarification?: ClarificationWidget[]
  flags?: Flag[]
  tokenMeta?: {
    consumed: number
    remaining: number
    sessionMode: SessionMode
    callType: 'NO_LLM' | 'MINI' | 'FULL'
  }
}

export type SessionMode = 'FULL' | 'COMPRESSED' | 'MINIMAL' | 'LOCKED'

export interface ProgressStep {
  id: string
  label: string
  status: 'PENDING' | 'ACTIVE' | 'DONE' | 'ERROR'
  detail?: string
}

export type ResponseComponent =
  | BountyCardComponent
  | MarketIntelligenceComponent
  | VersionHistoryComponent
  | ApplicantForecastComponent
  | ConflictFlagComponent
  | DescriptionPreviewComponent
  | BudgetOptionsComponent
  | ScopeSummaryComponent
  | BudgetReviewComponent

export interface BountyCardComponent {
  type: 'BOUNTY_CARD'
  bounty: BountyDraftState
  version: number
  editableFields: BountyField[]
  highlightedFields?: BountyField[]
}

export interface MarketIntelligenceComponent {
  type: 'MARKET_INTELLIGENCE'
  category: string
  complexity: ComplexityTier
  dataPoints: number
  timeWindow: string
  priceDistribution: { p10: number; p25: number; p50: number; p75: number; p90: number }
  currentPricePercentile: number
  sweetSpot: { min: number; max: number; completionRate: number }
  timeToFirstApplicant: { atCurrent: string; atRecommended: string }
}

export interface ConflictFlagComponent {
  type: 'CONFLICT_FLAG'
  severity: 'ERROR' | 'WARNING' | 'INFO'
  title: string
  description: string
  autoFix?: { label: string; field: BountyField; newValue: any }
}

export interface VersionHistoryComponent {
  type: 'VERSION_HISTORY'
  versions: { version: number; changedFields: BountyField[]; timestamp: string; summary: string }[]
  currentVersion: number
}

export interface ApplicantForecastComponent {
  type: 'APPLICANT_FORECAST'
  atCurrentBudget: { count: string; quality: string; timeToFirst: string; riskFlag?: string }
  atRecommendedBudget?: { count: string; quality: string; timeToFirst: string }
  insight: string
}

export interface DescriptionPreviewComponent {
  type: 'DESCRIPTION_PREVIEW'
  content: string
  qualityScore: number
  wordCount: number
  sectionsPresent: string[]
  sectionsMissing: string[]
}

export interface BudgetOptionsComponent {
  type: 'BUDGET_OPTIONS'
  options: BudgetOption[]
  marketContext?: { range: { min: number; max: number }; targetBudget?: number | null; floorPrice?: number | null; note?: string }
}

export interface BudgetBreakdownItem { label: string; cost: number; percentage: number }
export type AIToolCategory = 'code_gen' | 'design_gen' | 'test_gen' | 'content_gen' | 'devops' | 'manual'

export interface AITaskBreakdownItem {
  task: string; aiRole: string; humanRole: string; aiAcceleration: number; toolCategory: AIToolCategory; oversightReason: string
}

export interface BudgetOption {
  id: 'lean' | 'standard' | 'premium'
  name: string; price: number; description: string; rationale?: string[]; includes: string[]; excludes: string[]; timeline: string; scopeItems: string[]; isRecommended: boolean
  breakdown?: BudgetBreakdownItem[]
  aiHumanSplit: { aiPercentage: number; humanPercentage: number; aiTasks: string[]; humanTasks: string[]; aiContext?: string; taskBreakdown?: AITaskBreakdownItem[]; leverageLevel?: 'low' | 'medium' | 'high' | 'very_high'; leverageSummary?: string }
  expectedApplicants: { min: number; max: number; timeToFirst: string }
}

export interface ScopeSummaryComponent {
  type: 'SCOPE_SUMMARY'; items: ScopeItem[]; budgetTarget?: number | null
}

export interface ScopeItem {
  id: string; feature: string; category: 'frontend' | 'backend' | 'design' | 'integration' | 'devops' | 'other'
  complexity: 'simple' | 'medium' | 'complex'; aiFriendly: boolean; estimatedHours: number; description: string; tier?: 'must_have' | 'should_have' | 'nice_to_have'
}

export interface BudgetReviewComponent {
  type: 'BUDGET_REVIEW'
  sections: {
    scope: { summary: string; items: string[] }
    budget: { total: number; optionName: string; breakdown: Array<string | BudgetBreakdownItem>; note?: string }
    aiHumanSplit: { aiPercentage: number; humanPercentage: number; aiTasks: string[]; humanTasks: string[]; aiContext?: string; taskBreakdown?: AITaskBreakdownItem[]; leverageLevel?: 'low' | 'medium' | 'high' | 'very_high'; leverageSummary?: string }
    applicants: { min: number; max: number; timeToFirst: string }
    timeline: string
  }
}

export interface ActionGroup {
  primary: ActionButton[]
  secondary: ActionButton[]
  destructive?: ActionButton[]
}

export interface ActionButton {
  id: string; label: string; icon: string; variant: 'PRIMARY' | 'SECONDARY' | 'DANGER' | 'GHOST'
  action: BountyAction; disabled?: boolean; disabledReason?: string; badge?: 'RECOMMENDED' | 'SAVES_TOKENS' | 'IRREVERSIBLE'
  tokenCost: 'ZERO' | number; confirmRequired?: boolean
}

export type BountyAction =
  | { type: 'PUBLISH' } | { type: 'SAVE_DRAFT' }
  | { type: 'OPEN_INLINE_EDITOR'; field: BountyField }
  | { type: 'FIELD_UPDATE'; field: BountyField; value: any }
  | { type: 'RESTORE_VERSION'; version: number }
  | { type: 'APPLY_AUTO_FIX'; field: BountyField; value: any }
  | { type: 'SEND_MESSAGE'; message: string }
  | { type: 'NAVIGATE'; url: string }
  | { type: 'CLARIFICATION_ANSWER'; questionId: string; value: string }
  | { type: 'CONTINUE_SESSION'; continuationToken: string }
  | { type: 'CONFIRM_FLAG'; flagId: string }
  | { type: 'CONFIRM_SCOPE' }
  | { type: 'SELECT_BUDGET'; optionId: 'lean' | 'standard' | 'premium' }
  | { type: 'ACCEPT_BUDGET'; amount: number }
  | { type: 'CHANGE_BUDGET' }
  | { type: 'GENERATE_DRAFT' }
  | { type: 'EDIT' }

export interface ClarificationWidget {
  questionId: string; question: string; subtitle?: string; options: ClarificationOption[]; allowFreeText: boolean; maxSelections: 1 | number; minSelections?: number
}

export interface ClarificationOption {
  value: string; label: string; icon: string; badge?: string; description?: string; priceImpact?: string; timelineImpact?: string
}

export interface Flag {
  id: string; type: 'BUDGET_MISMATCH' | 'TIMELINE_RISK' | 'SCOPE_CREEP' | 'LOW_BUDGET_OPTICS' | 'NICHE_SKILL_WARNING' | 'SESSION_LOW'
  severity: 'ERROR' | 'WARNING' | 'INFO'; title: string; detail: string; autoFixAvailable: boolean
}

export interface BountyDraftState {
  id: string; title: string; category: string; complexityTier: ComplexityTier; skillTags: string[]
  description: string; estimatedPrice: number; applicantsLimit: number; applyExpireDate: string; completionDate: string
  product_files?: string[] | string | null
  attachmentFiles?: { id: string; filename?: string; url?: string }[]
  attachmentDecision?: 'pending' | 'none' | 'provided'
  status: 'DRAFT' | 'PUBLISHED'; version: number
  conversationPhase?: 'WELCOME' | 'DISCOVERY' | 'ANALYSIS_SHOWN' | 'BUDGET_SHOWN' | 'DRAFT_READY' | 'REFINING'
  aiHumanSplit?: { aiPercent: number; humanPercent: number; aiTasks: string[]; humanTasks: string[]; priceImpactNote: string }
  detectedScript?: 'devanagari' | 'hinglish' | 'english'
  phases?: { description: string; dueDate?: string; revisionLimit: number; amount: number; status?: string }[]
}

export type BountyField = keyof Omit<BountyDraftState, 'id' | 'status' | 'version'>
export type ComplexityTier = 'MICRO' | 'SMALL' | 'MEDIUM' | 'LARGE' | 'ENTERPRISE'
