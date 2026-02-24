'use client';
import { create } from 'zustand';
import type { AuthUser } from '@/types';
import { mockUsers } from '@/data/mock';

interface AuthStore {
  user: AuthUser | null;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, phone: string, password: string) => Promise<boolean>;
  logout: () => void;
  clearError: () => void;
  hydrated: boolean;
  setHydrated: () => void;
}

// SSR-safe storage
const safeStorage = {
  getItem: (name: string) => {
    if (typeof window === 'undefined') return null;
    try { return localStorage.getItem(name); } catch { return null; }
  },
  setItem: (name: string, value: string) => {
    if (typeof window === 'undefined') return;
    try { localStorage.setItem(name, value); } catch {}
  },
  removeItem: (name: string) => {
    if (typeof window === 'undefined') return;
    try { localStorage.removeItem(name); } catch {}
  },
};

export const useAuthStore = create<AuthStore>((set, get) => {
  // Restore from localStorage on client
  const restoreUser = (): AuthUser | null => {
    if (typeof window === 'undefined') return null;
    try {
      const stored = localStorage.getItem('lumibeauty-auth');
      if (stored) {
        const parsed = JSON.parse(stored);
        return parsed.user || null;
      }
    } catch {}
    return null;
  };

  const persistUser = (user: AuthUser | null) => {
    if (typeof window === 'undefined') return;
    try {
      if (user) {
        localStorage.setItem('lumibeauty-auth', JSON.stringify({ user }));
      } else {
        localStorage.removeItem('lumibeauty-auth');
      }
    } catch {}
  };

  return {
    user: null,
    isLoading: false,
    error: null,
    hydrated: false,

    setHydrated: () => {
      const user = restoreUser();
      set({ user, hydrated: true });
    },

    login: async (email, password) => {
      set({ isLoading: true, error: null });
      await new Promise(r => setTimeout(r, 600));
      const found = mockUsers.find(u => u.email === email && u.password === password);
      if (found) {
        const { password: _, ...user } = found;
        persistUser(user as AuthUser);
        set({ user: user as AuthUser, isLoading: false });
        return true;
      }
      set({ error: 'Невірний email або пароль', isLoading: false });
      return false;
    },

    register: async (name, email, phone, password) => {
      set({ isLoading: true, error: null });
      await new Promise(r => setTimeout(r, 600));
      const exists = mockUsers.find(u => u.email === email);
      if (exists) {
        set({ error: 'Користувач з таким email вже існує', isLoading: false });
        return false;
      }
      const newUser: AuthUser = { id: `client-${Date.now()}`, name, email, role: 'client' };
      persistUser(newUser);
      set({ user: newUser, isLoading: false });
      return true;
    },

    logout: () => {
      persistUser(null);
      set({ user: null });
    },

    clearError: () => set({ error: null }),
  };
});
