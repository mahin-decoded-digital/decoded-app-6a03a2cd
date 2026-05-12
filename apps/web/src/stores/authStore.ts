import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, UserRole } from '@/types';

interface AuthState {
  users: User[];
  currentUser: User | null;
  register: (email: string, password: string, name: string, role: UserRole, location: string) => { ok: boolean; error?: string };
  login: (email: string, password: string) => { ok: boolean; error?: string };
  logout: () => void;
  updateUser: (updates: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      users: [],
      currentUser: null,

      register: (email, password, name, role, location) => {
        const existing = get().users.find(u => u.email.toLowerCase() === email.toLowerCase());
        if (existing) return { ok: false, error: 'Email already registered' };
        const newUser: User = {
          id: crypto.randomUUID(),
          email,
          password,
          name,
          role,
          avatar: '',
          location,
          createdAt: new Date(),
        };
        set(s => ({ users: [...s.users, newUser], currentUser: newUser }));
        return { ok: true };
      },

      login: (email, password) => {
        const user = get().users.find(
          u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
        );
        if (!user) return { ok: false, error: 'Invalid credentials' };
        set({ currentUser: user });
        return { ok: true };
      },

      logout: () => set({ currentUser: null }),

      updateUser: (updates) => {
        set(s => {
          if (!s.currentUser) return s;
          const updated = { ...s.currentUser, ...updates };
          return {
            currentUser: updated,
            users: s.users.map(u => (u.id === updated.id ? updated : u)),
          };
        });
      },
    }),
    { name: 'pawsible-auth' }
  )
);
