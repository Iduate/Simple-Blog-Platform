import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type { AuthResponse, UserProfile } from '../types';

interface AuthState {
  token: string | null;
  profile: UserProfile | null;
  login: (payload: AuthResponse) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      profile: null,
      login: (payload) => set({ token: payload.token, profile: payload.profile }),
      logout: () => set({ token: null, profile: null })
    }),
    {
      name: 'simple-blog-auth'
    }
  )
);
