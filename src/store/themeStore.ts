'use client';
import { create } from 'zustand';

interface ThemeStore {
  isDark: boolean;
  toggleTheme: () => void;
  setTheme: (dark: boolean) => void;
}

export const useThemeStore = create<ThemeStore>((set, get) => ({
  isDark: false,

  toggleTheme: () => {
    const newDark = !get().isDark;
    set({ isDark: newDark });
    if (typeof window !== 'undefined') {
      if (newDark) {
        document.documentElement.classList.add('dark');
        localStorage.setItem('lumibeauty-theme', 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('lumibeauty-theme', 'light');
      }
    }
  },

  setTheme: (dark: boolean) => {
    set({ isDark: dark });
    if (typeof window !== 'undefined') {
      if (dark) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }
  },
}));
