import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'
import type { User } from '../types/auth'

interface AuthState {
  user: User | null
  accessToken: string | null
}

interface AuthActions {
  setSession: (user: User, token: string) => void
  setAccessToken: (token: string | null) => void
  setUser: (user: User) => void
  logout: () => void
  reset: () => void
}

interface AuthStore extends AuthState {
  actions: AuthActions
}

export const initialState: AuthState = {
  user: null,
  accessToken: null,
}

export const useAuthStore = create<AuthStore>()(
  devtools(
    persist(
      (set) => ({
        ...initialState,
        actions: {
          setSession: (user, token) => set({ user, accessToken: token }, false, 'auth/setSession'),
          setAccessToken: (token) => set({ accessToken: token }, false, 'auth/setAccessToken'),
          setUser: (user) => set({ user }, false, 'auth/setUser'),
          logout: () => set({ ...initialState }, false, 'auth/logout'),
          reset: () => set({ ...initialState }, false, 'auth/reset'),
        },
      }),
      {
        name: 'app-auth',
        version: 1,
        partialize: (state) => ({ user: state.user }),
        migrate: (persistedState) => persistedState as AuthState,
      },
    ),
    { name: 'auth-store', enabled: import.meta.env.DEV },
  ),
)

export const useUser = () => useAuthStore((state) => state.user)
export const useIsAuthenticated = () => useAuthStore((state) => state.user !== null)
export const useAuthActions = () => useAuthStore((state) => state.actions)
