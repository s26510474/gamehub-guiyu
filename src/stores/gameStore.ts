import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'
import { GameId } from '../types'

interface GameState {
  // 使用者資訊
  user: {
    id: string | null
    username: string | null
    email: string | null
    avatar_url: string | null
  }
  // 登入狀態
  isAuthenticated: boolean
  isAuthenticating: boolean
  // 當前遊戲
  currentGame: GameId | null
  // 會員資料
  profile: {
    id: string
    username: string
    display_name: string | null
    avatar_url: string | null
  } | null
  // 操作
  setUser: (user: GameState['user']) => void
  setAuthenticated: (authenticated: boolean) => void
  setAuthenticating: (authenticating: boolean) => void
  setCurrentGame: (gameId: GameId | null) => void
  setProfile: (profile: GameState['profile']) => void
  logout: () => void
}

export const useGameStore = create<GameState>()(
  devtools(
    persist(
      (set) => ({
        user: {
          id: null,
          username: null,
          email: null,
          avatar_url: null,
        },
        isAuthenticated: false,
        isAuthenticating: false,
        currentGame: null,
        profile: null,

        setUser: (user) => set({ user }),
        setAuthenticated: (authenticated) => set({ isAuthenticated: authenticated }),
        setAuthenticating: (authenticating) => set({ isAuthenticating: authenticating }),
        setCurrentGame: (gameId) => set({ currentGame: gameId }),
        setProfile: (profile) => set({ profile }),
        logout: () => set({
          user: { id: null, username: null, email: null, avatar_url: null },
          isAuthenticated: false,
          profile: null,
        }),
      }),
      {
        name: 'gamehub-store',
        partialize: (state) => ({
          user: state.user,
          isAuthenticated: state.isAuthenticated,
        }),
      }
    )
  )
)