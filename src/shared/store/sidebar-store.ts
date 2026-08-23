import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SidebarState {
  /** Desktop: whether the sidebar is collapsed to icon-only mode. */
  isCollapsed: boolean;
  /** Mobile: whether the off-canvas sidebar drawer is open. */
  isMobileOpen: boolean;
  toggleCollapsed: () => void;
  setCollapsed: (collapsed: boolean) => void;
  openMobile: () => void;
  closeMobile: () => void;
  toggleMobile: () => void;
}

export const useSidebarStore = create<SidebarState>()(
  persist(
    (set) => ({
      isCollapsed: false,
      isMobileOpen: false,
      toggleCollapsed: () => set((s) => ({ isCollapsed: !s.isCollapsed })),
      setCollapsed: (collapsed) => set({ isCollapsed: collapsed }),
      openMobile: () => set({ isMobileOpen: true }),
      closeMobile: () => set({ isMobileOpen: false }),
      toggleMobile: () => set((s) => ({ isMobileOpen: !s.isMobileOpen })),
    }),
    {
      name: 'houseops-sidebar',
      // Only persist the collapsed preference — mobile-open should never
      // survive a reload/navigation.
      partialize: (s) => ({ isCollapsed: s.isCollapsed }),
    },
  ),
);