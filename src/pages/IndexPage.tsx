import { Link } from 'react-router-dom'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { LeaderboardList } from '../features/leaderboard/components/LeaderboardList'
import { GamepadIcon, Zap, Brain, Memory, Mouse, AlertTriangle } from 'lucide-react'

const GAMES = [
  {
    id: 'snake' as const,
    name: '貪食蛇',
    description: '導向控制的經典街機遊戲',
    icon: GamepadIcon,
    color: 'text-green-500',
    bgColor: 'bg-green-500/10',
  },
  {
    id: 'sudoku' as const,
    name: '數獨',
    description: '邏輯推理的數字謎題',
    icon: Brain,
    color: 'text-blue-500',
    bgColor: 'bg-blue-500/10',
  },
  {
    id: 'memory' as const,
    name: '記憶翻牌',
    description: '測試記憶力的配對遊戲',
    icon: Memory,
    color: 'text-yellow-500',
    bgColor: 'bg-yellow-500/10',
  },
  {
    id: 'whackamole' as const,
    name: '打地鼠',
    description: '反應速度考驗',
    icon: Mouse,
    color: 'text-red-500',
    bgColor: 'bg-red-500/10',
  },
  {
    id: 'mismatched' as const,
    name: '錯位訊號',
    description: '快速辨識並依指令操作',
    icon: AlertTriangle,
    color: 'text-purple-500',
    bgColor: 'bg-purple-500/10',
  },
]

export function IndexPage() {
  return (
    <div className="container mx-auto py-8 px-4">
      {/* Hero Section */}
      <section className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold mb-4">
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-green-500 to-blue-500">
            GameHub
          </span>
        </h1>
        <p className="text-lg text-muted-foreground mb-6 max-w-2xl mx-auto">
          5 款經典網頁遊戲，支援會員登入、成績排行榜與完整遊戲體驗
        </p>
        <Button asChild size="lg" className="text-lg">
          <Link to="/games">開始遊玩</Link>
        </Button>
      </section>

      {/* Game Cards */}
      <section className="mb-12">
        <h2 className="text-2xl font-bold text-center mb-6">推薦遊戲</h2>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {GAMES.map((game) => {
            const Icon = game.icon
            return (
              <Link key={game.id} to={`/games/${game.id}`}>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                  <CardHeader className="pb-2">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${game.bgColor}`}>
                        <Icon className={`h-6 w-6 ${game.color}`} />
                      </div>
                      <CardTitle className="text-base">{game.name}</CardTitle>
                    </div>
                    <CardDescription className="text-xs">
                      {game.description}
                    </CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            )
          })}
        </div>
      </section>

      {/* Top Games Leaderboards */}
      <section className="mb-12">
        <h2 className="text-2xl font-bold text-center mb-8">排行榜</h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {GAMES.slice(0, 3).map((game) => {
            const Icon = game.icon
            return (
              <div key={game.id} className="space-y-4">
                <div className="flex items-center gap-3">
                  <Icon className={`h-5 w-5 ${game.color}`} />
                  <h3 className="text-lg font-semibold">{game.name}</h3>
                </div>
                <LeaderboardList gameId={game.id} limit={5} />
              </div>
            )
          })}
        </div>
      </section>

      {/* Quick Stats */}
      <section className="border-t pt-8">
        <div className="grid grid-cols-1 md:grid-cols-3 text-center gap-6">
          <div>
            <h3 className="text-3xl font-bold text-primary">5</h3>
            <p className="text-muted-foreground">遊戲類型</p>
          </div>
          <div>
            <h3 className="text-3xl font-bold text-primary">即時</h3>
            <p className="text-muted-foreground">記分系統</p>
          </div>
          <div>
            <h3 className="text-3xl font-bold text-primary">100%</h3>
            <p className="text-muted-foreground">瀏覽器支援</p>
          </div>
        </div>
      </section>
    </div>
  )
}