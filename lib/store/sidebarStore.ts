"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { create } from "zustand";

type SidebarState = {
  isOpen: boolean;
  toggleSidebar: () => void;
  setSidebar: (value: boolean) => void;
};

export const useSidebarStore = create<SidebarState>((set) => ({
  isOpen: false,
  toggleSidebar: () => set((state) => ({ isOpen: !state.isOpen })),
  setSidebar: (value) => set({ isOpen: value }),
}));

export const useAutoCloseSidebar = () => {
  const pathname = usePathname();
  const setSidebar = useSidebarStore((state) => state.setSidebar);

  useEffect(() => {
    setSidebar(false); // close sidebar on route change
  }, [pathname, setSidebar]);
};
