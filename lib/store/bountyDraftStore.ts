import { create } from 'zustand'
import { BountyDraftState, BountyAction } from '@/app/types/aria'

interface BountyStoreState {
  draft: Partial<BountyDraftState>
  originalDraft: Partial<BountyDraftState> | null
  isDirty: boolean
  pendingAction: BountyAction | null
  updateField: (field: keyof BountyDraftState, value: any) => void
  applyAgentUpdate: (newDraft: Partial<BountyDraftState>) => void
  resetDirtyState: () => void
  setPendingAction: (action: BountyAction | null) => void
}

export const useBountyDraftStore = create<BountyStoreState>((set) => ({
  draft: {},
  originalDraft: null,
  isDirty: false,
  pendingAction: null,

  updateField: (field, value) => set((state) => {
    const newDraft = { ...state.draft, [field]: value }
    const original = state.originalDraft || { ...state.draft }
    return { draft: newDraft, originalDraft: original, isDirty: true }
  }),

  applyAgentUpdate: (newDraft) => set((state) => ({
    draft: { ...state.draft, ...newDraft },
    originalDraft: { ...state.draft, ...newDraft },
    isDirty: false
  })),

  resetDirtyState: () => set((state) => ({
    originalDraft: { ...state.draft },
    isDirty: false
  })),

  setPendingAction: (action) => set({ pendingAction: action })
}))
