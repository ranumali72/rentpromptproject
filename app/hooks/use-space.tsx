import { create } from 'zustand';

interface useSpaceStore {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
}

export const useSpace = create<useSpaceStore>((set) => ({
  isOpen: true,
  onOpen: () => set({ isOpen: true }),
  onClose: () => set({ isOpen: false }),
}));