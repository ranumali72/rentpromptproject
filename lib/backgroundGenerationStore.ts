"use client";

import { create } from 'zustand';
import { GenerationType, Message } from '@/components/generate/MultiGenChatbot';

export interface BackgroundGeneration {
  id: string;
  chatId: string | null;
  type: GenerationType;
  prompt: string;
  modelName: string;
  status: 'pending' | 'generating' | 'completed' | 'error';
  result?: Message;
  error?: string;
  startedAt: number;
}

interface BackgroundGenerationStore {
  // Current active generation
  activeGeneration: BackgroundGeneration | null;
  
  // Track which chat user is currently viewing (for hiding banner when on same chat)
  currentViewingChatId: string | null;
  
  // Track if user is in full chat mode (for hiding banner regardless of chatId)
  isInFullChatMode: boolean;
  
  // Actions
  startGeneration: (data: Omit<BackgroundGeneration, 'id' | 'status' | 'startedAt'>) => string;
  completeGeneration: (id: string, result: Message) => void;
  failGeneration: (id: string, error: string) => void;
  clearGeneration: () => void;
  setCurrentViewingChatId: (chatId: string | null) => void;
  setIsInFullChatMode: (isInFullChatMode: boolean) => void;
  updateGenerationChatId: (id: string, chatId: string) => void; // Update chatId after new chat created
  
  // Get generation by ID
  getGeneration: (id: string) => BackgroundGeneration | null;
}

export const useBackgroundGenerationStore = create<BackgroundGenerationStore>((set, get) => ({
  activeGeneration: null,
  currentViewingChatId: null,
  isInFullChatMode: false,
  
  startGeneration: (data) => {
    const id = `gen_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const generation: BackgroundGeneration = {
      id,
      ...data,
      status: 'generating',
      startedAt: Date.now(),
    };
    
    set({ activeGeneration: generation });
    
    // Request notification permission if not already granted
    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'default') {
        Notification.requestPermission();
      }
    }
    
    return id;
  },
  
  completeGeneration: (id, result) => {
    const current = get().activeGeneration;
    if (current?.id === id) {
      set({
        activeGeneration: {
          ...current,
          status: 'completed',
          result,
        },
      });
      
      // Show browser notification only if NOT viewing the same chat
      const viewingChatId = get().currentViewingChatId;
      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
        // Only notify if user is not on the generating chat
        if (!viewingChatId || viewingChatId !== current.chatId) {
          new Notification(`${current.type.charAt(0).toUpperCase() + current.type.slice(1)} Ready!`, {
            body: `Your ${current.type} generation is complete. Click to view.`,
            icon: '/favicon.ico',
          });
        }
      }
    }
  },
  
  failGeneration: (id, error) => {
    const current = get().activeGeneration;
    if (current?.id === id) {
      set({
        activeGeneration: {
          ...current,
          status: 'error',
          error,
        },
      });
    }
  },
  
  clearGeneration: () => {
    set({ activeGeneration: null });
  },
  
  setCurrentViewingChatId: (chatId) => {
    set({ currentViewingChatId: chatId });
  },
  
  setIsInFullChatMode: (isInFullChatMode) => {
    set({ isInFullChatMode });
  },
  
  getGeneration: (id) => {
    const current = get().activeGeneration;
    return current?.id === id ? current : null;
  },
  
  updateGenerationChatId: (id, chatId) => {
    const current = get().activeGeneration;
    if (current?.id === id) {
      set({
        activeGeneration: {
          ...current,
          chatId,
        },
      });
    }
  },
}));

// Convenience hooks
export const useActiveGeneration = () => useBackgroundGenerationStore((state) => state.activeGeneration);
export const useCurrentViewingChatId = () => useBackgroundGenerationStore((state) => state.currentViewingChatId);
export const useIsInFullChatMode = () => useBackgroundGenerationStore((state) => state.isInFullChatMode);
export const useStartGeneration = () => useBackgroundGenerationStore((state) => state.startGeneration);
export const useCompleteGeneration = () => useBackgroundGenerationStore((state) => state.completeGeneration);
export const useFailGeneration = () => useBackgroundGenerationStore((state) => state.failGeneration);
export const useClearGeneration = () => useBackgroundGenerationStore((state) => state.clearGeneration);
export const useSetCurrentViewingChatId = () => useBackgroundGenerationStore((state) => state.setCurrentViewingChatId);
export const useSetIsInFullChatMode = () => useBackgroundGenerationStore((state) => state.setIsInFullChatMode);
export const useUpdateGenerationChatId = () => useBackgroundGenerationStore((state) => state.updateGenerationChatId);

