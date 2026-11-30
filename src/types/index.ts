import { Database } from './supabase'

// 使用者 Profile
export interface Profile {
  id: string
  username: string
  display_name?: string | null
  avatar_url?: string | null
  created_at: string
  updated_at: string
}

// 遊戲得分
export interface GameScore {
  id: number
  user_id?: string | null
  session_id?: string | null
  game_id: GameId
  score: number
  metadata?: Record<string, unknown> | null
  created_at: string
}

// 排行榜項目
export interface LeaderboardEntry {
  id: number
  game_id: GameId
  user_id: string
  username: string
  best_score: number
  total_games: number
  average_score: number | null
  best_metadata?: Record<string, unknown> | null
  updated_at: string
}

// 遊戲歷史
export interface GameHistory {
  id: number
  user_id: string
  game_id: GameId
  score: number
  duration_ms?: number | null
  metadata?: Record<string, unknown> | null
  played_at: string
}

// 支援的遊戲 ID
export type GameId = 'snake' | 'sudoku' | 'memory' | 'whackamole' | 'mismatched'

// 遊戲資訊
export interface GameInfo {
  id: GameId
  name: string
  description: string
  icon: string
  color: string
  difficulty: 'easy' | 'medium' | 'hard'
}

// 遊戲配置
export interface GameConfig {
  gridSize?: number
  startTime?: number
  maxTime?: number
  difficulty?: 'easy' | 'medium' | 'hard'
}

// 用於 Supabase 的資料庫類型
export type Json = string | number | boolean | null | Json[] | Record<string, Json>

export interface Database {
  public: {
    tables: {
      profiles: {
        Row: Profile
        Insert: Omit<Profile, 'id'> & { id?: string }
        Update: Partial<Omit<Profile, 'id'>> & { id: string }
      }
      game_scores: {
        Row: GameScore
        Insert: Omit<GameScore, 'id'> & { id?: number }
        Update: Partial<Omit<GameScore, 'id'>> & { id: number }
      }
      leaderboards: {
        Row: LeaderboardEntry
        Insert: Omit<LeaderboardEntry, 'id'> & { id?: number }
        Update: Partial<Omit<LeaderboardEntry, 'id'>> & { id: number }
      }
      game_history: {
        Row: GameHistory
        Insert: Omit<GameHistory, 'id'> & { id?: number }
        Update: Partial<Omit<GameHistory, 'id'>> & { id: number }
      }
    }
  }
}

// 遊戲狀態基類
export interface BaseGameState {
  score: number
  level: number
  isRunning: boolean
  isGameOver: boolean
}