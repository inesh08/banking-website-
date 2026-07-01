import { create } from 'zustand';
import type { User } from 'firebase/auth';

import type { UserProfile } from '../types';

interface AuthState {
  user: User | null;
  profile: UserProfile | null;
  // True until the initial Firebase auth check completes.
  initializing: boolean;
  setUser: (user: User | null) => void;
  setProfile: (profile: UserProfile | null) => void;
  setInitializing: (v: boolean) => void;
  reset: () => void;
}

/**
 * Holds the authenticated user + profile. Populated by the auth listener in the
 * root layout; screens read from here rather than calling Firebase directly.
 */
export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  profile: null,
  initializing: true,
  setUser: (user) => set({ user }),
  setProfile: (profile) => set({ profile }),
  setInitializing: (initializing) => set({ initializing }),
  reset: () => set({ user: null, profile: null }),
}));
