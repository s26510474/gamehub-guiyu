import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../../../components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card'
import { Input } from '../../../components/ui/input'
import { Label } from '../../../components/ui/label'
import { useSignIn, useSignUp } from '@clerk/clerk-react'
import { useAuth } from '../hooks/useAuth'
import { signUpSchema, signInSchema } from '../lib/signupSchema'

export function AuthPage() {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const navigate = useNavigate()
  const { signIn, signUp: signUpApi } = useAuth()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const email = formData.get('email') as string
    const password = formData.get('password') as string
    const username = formData.get('username') as string

    try {
      if (mode === 'signup') {
        const validated = signUpSchema.parse({ username, email, password })
        await signUpApi(validated.email, validated.password, validated.username)
        navigate('/')
      } else {
        const validated = signInSchema.parse({ email, password })
        await signIn(validated.email, validated.password)
        navigate('/')
      }
    } catch (error) {
      console.error('Auth error:', error)
    }
  }

  return (
    <div className="container mx-auto flex h-screen w-full items-center justify-center">
      <Card className="mx-auto max-w-sm">
        <CardHeader>
          <CardTitle className="text-2xl">
            {mode === 'signin' ? '登入' : '註冊'}
          </CardTitle>
          <CardDescription>
            {mode === 'signin'
              ? '沒有帳號嗎？點擊下方註冊'
              : '已經有帳號了嗎？點擊下方登入'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div className="space-y-2">
                <Label htmlFor="username">使用者名稱</Label>
                <Input
                  id="username"
                  name="username"
                  type="text"
                  placeholder="輸入使用者名稱"
                  required
                />
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">電子郵件</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="輸入電子郵件"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">密碼</Label>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="輸入密碼"
                required
              />
            </div>
            <Button type="submit" className="w-full">
              {mode === 'signin' ? '登入' : '註冊'}
            </Button>
          </form>
          <div className="mt-4 text-center text-sm">
            <button
              onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}
              className="underline-offset-4 hover:underline
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}