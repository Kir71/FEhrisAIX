import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface LayoutStore {
  isFullWidth: boolean;
  toggleFullWidth: () => void;
}

export const useLayoutStore = create<LayoutStore>()(
  persist(
    (set) => ({
      isFullWidth: false,
      toggleFullWidth: () => set((state) => ({ isFullWidth: !state.isFullWidth })),
    }),
    {
      name: 'hris-layout-store',
    }
  )
);
