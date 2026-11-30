import { useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase/client'
import { useGameStore } from '../../../stores/gameStore'
import { Profile } from '../../../types'

export function useAuth() {
  const { setUser, setAuthenticated, setAuthenticating, setProfile } = useGameStore()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // 取得使用者 session
    const { data: { session } } = supabase.auth.getSession()

    if (session?.user) {
      fetchProfile(session.user.id)
    } else {
      setLoading(false)
      setAuthenticated(false)
    }

    // 監聽 auth 變化
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (session?.user) {
          await fetchProfile(session.user.id)
        } else {
          setAuthenticated(false)
          setUser({ id: null, username: null, email: null, avatar_url: null })
          setProfile(null)
        }
        setLoading(false)
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  const fetchProfile = async (userId: string) => {
    const { data: profile, error } = await supabase
      .from<Profile>('profiles')
      .select('*')
      .eq('id', userId)
      .single()

    if (error) {
      console.error('Error fetching profile:', error)
    } else {
      setProfile(profile)
      setUser({
        id: profile.id,
        username: profile.username,
        email: profile.email,
        avatar_url: profile.avatar_url,
      })
      setAuthenticated(true)
    }
  }

  return { loading, user: useGameStore.getState().user, isAuthenticated }
}

export const signIn = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) throw error
  return data
}

export const signUp = async (email: string, password: string, username: string) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { username },
    },
  })

  if (error) throw error

  // 建立 profile
  if (data.user) {
    const { error: profileError } = await supabase
      .from('profiles')
      .insert({
        id: data.user.id,
        username,
        email,
      })

    if (profileError) throw profileError
  }

  return data
}

export const signInWithOAuth = async (provider: 'google' | 'github') => {
  const { error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: `${window.location.origin}/auth/callback`,
    },
  })

  if (error) throw error
}