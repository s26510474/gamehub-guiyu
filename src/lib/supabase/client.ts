import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-key'
)

// 匿名 session ID (用於訪客模式)
export const getSessionId = (): string => {
  const existingSession = localStorage.getItem('gamehub_session_id')
  if (existingSession) return existingSession

  const newSession = crypto.randomUUID()
  localStorage.setItem('gamehub_session_id', newSession)
  return newSession
}

// 清除 session ID
export const clearSessionId = (): void => {
  localStorage.removeItem('gamehub_session_id')
}