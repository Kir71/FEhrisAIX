import { create } from 'zustand';

interface menuStore {
  menuSidebarActive: boolean;
  toggleSidebar: () => void;
}

export const useMenuStore = create<menuStore>()((set, get) => ({
  menuSidebarActive: false,
  toggleSidebar: () => set({ menuSidebarActive: !get().menuSidebarActive }),
}));
