import { create } from 'zustand'
import type { User } from '@/shared/types/domain'

type AuthStatus = 'loading' | 'authenticated' | 'guest'

interface AuthState {
  user: User | null
  status: AuthStatus
  setUser: (user: User | null) => void
  setStatus: (status: AuthStatus) => void
  reset: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  status: 'loading',
  setUser: ( user ) => set({ user }),
  setStatus: (status) => set({ status }),
  reset: () => set({ user: null, status: 'guest' }),
}))