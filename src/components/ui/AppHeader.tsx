import { Link } from 'react-router-dom'
import { Button } from './button'
import { Avatar, AvatarFallback, AvatarImage } from './avatar'
import {
  Menu,
  GamepadIcon,
  Trophy,
  Users,
  LogIn,
  LogOut,
} from 'lucide-react'
import { useGameStore } from '../../stores/gameStore'
import { supabase } from '../../lib/supabase/client'

export function AppHeader() {
  const { user, isAuthenticated, logout, profile } = useGameStore()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    logout()
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur">
      <div className="container mx-auto flex h-16 items-center justify-between">
        {/* Logo & Nav */}
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center space-x-2">
            <GamepadIcon className="h-8 w-8 text-primary" />
            <span className="font-bold text-xl">GameHub</span>
          </Link>
          <nav className="hidden md:flex items-center space-x-6 text-sm">
            <Link to="/" className="transition-colors hover:text-foreground/70">
              首頁
            </Link>
            <Link to="/games" className="transition-colors hover:text-foreground/70">
              遊戲
            </Link>
            <Link to="/leaderboard" className="transition-colors hover:text-foreground/70">
              排行榜
            </Link>
            <Link to="/profile" className="transition-colors hover:text-foreground/70">
              個人中心
            </Link>
          </nav>
        </div>

        {/* User Section */}
        <div className="flex items-center gap-4">
          {isAuthenticated && profile ? (
            <div className="hidden md:flex items-center gap-2">
              <Avatar className="h-8 w-8">
                <AvatarImage src={profile.avatar_url || undefined} />
                <AvatarFallback>{profile.username?.[0]?.toUpperCase()}</AvatarFallback>
              </Avatar>
              <span className="text-sm font-medium">{profile.username}</span>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="h-4 w-4 mr-2" />
                登出
              </Button>
            </div>
          ) : (
            <Button asChild variant="ghost" size="sm" className="hidden md:flex">
              <Link to="/auth">
                <LogIn className="h-4 w-4 mr-2" />
                登入/註冊
              </Link>
            </Button>
          )}

          <Button variant="ghost" size="sm" className="md:hidden">
            <Menu className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </header>
  )
}