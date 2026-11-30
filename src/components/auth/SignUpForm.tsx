import { useState } from 'react'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Label } from '../ui/label'
import { useGameStore } from '../../stores/gameStore'
import { supabase } from '../../lib/supabase/client'
import { getSessionId } from '../../lib/supabase/client'
import { signUpSchema, type SignUpFormData } from '../auth/lib/signupSchema'

export function SignUpForm() {
  const [formData, setFormData] = useState<SignUpFormData>({
    username: '',
    email: '',
    password: '',
  })
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const setProfile = useGameStore((s) => s.setProfile)
  const setUser = useGameStore((s) => s.setUser)
  const setAuthenticated = useGameStore((s) => s.setAuthenticated)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    try {
      const validated = signUpSchema.parse(formData)
      setIsLoading(true)

      // 1. 建立 Auth 使用者
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: validated.email,
        password: validated.password,
        options: {
          emailRedirectTo: window.location.origin + '/auth/callback',
        },
      })

      if (authError) throw authError

      // 2. 建立 profile
      if (authData.user) {
        const { error: profileError } = await supabase
          .from('profiles')
          .insert({
            id: authData.user.id,
            username: validated.username,
            email: validated.email,
          })

        if (profileError) throw profileError

        // 3. 更新本地狀態
        setProfile({
          id: authData.user.id,
          username: validated.username,
          display_name: null,
          avatar_url: null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })

        setAuthenticated(true)
      }
    } catch (err: any) {
      setError(err.message || '註冊失敗')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="username">使用者名稱</Label>
        <Input
          id="username"
          type="text"
          placeholder="輸入使用者名稱 (3-20 個字元)"
          value={formData.username}
          onChange={(e) => setFormData({ ...formData, username: e.target.value })}
          required
        />
      </div>

      <div>
        <Label htmlFor="email">電子郵件</Label>
        <Input
          id="email"
          type="email"
          placeholder="輸入電子郵件"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          required
        />
      </div>

      <div>
        <Label htmlFor="password">密碼</Label>
        <Input
          id="password"
          type="password"
          placeholder="輸入密碼 (最少 8 個字元)"
          value={formData.password}
          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
          required
        />
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <Button type="submit" disabled={isLoading} className="w-full">
        {isLoading ? '註冊中...' : '註冊帳號'}
      </Button>
    </form>
  )
}