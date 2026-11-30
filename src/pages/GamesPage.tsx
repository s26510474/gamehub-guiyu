import { Link } from 'react-router-dom'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { GamepadIcon, Zap, Brain, Memory, Mouse, AlertTriangle } from 'lucide-react'

const GAMES = [
  { id: 'snake', name: '貪食蛇', description: '導向控制的經典街機遊戲', icon: GamepadIcon, color: 'text-green-500' },
  { id: 'sudoku', name: '數獨', description: '邏輯推理的數字謎題', icon: Brain, color: 'text-blue-500' },
  { id: 'memory', name: '記憶翻牌', description: '測試記憶力的配對遊戲', icon: Memory, color: 'text-yellow-500' },
  { id: 'whackamole', name: '打地鼠', description: '反應速度考驗', icon: Mouse, color: 'text-red-500' },
  { id: 'mismatched', name: '錯位訊號', description: '快速辨識並依指令操作', icon: AlertTriangle, color: 'text-purple-500' },
]

export function GamesPage() {
  return (
    <div className="container mx-auto py-8 px-4">
      <h1 className="text-3xl font-bold text-center mb-8">遊戲大廳</h1>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        {GAMES.map((game) => {
          const Icon = game.icon
          return (
            <Link key={game.id} to={`/games/${game.id}`}>
              <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-3">
                    <Icon className={`h-8 w-8 ${game.color}`} />
                    <CardTitle className="text-lg">{game.name}</CardTitle>
                  </div>
                  <CardDescription>{game.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Link to={`/games/${game.id}`}>
                    <Button className="w-full">開始遊戲</Button>
                  </Link>
                </CardContent>
              </Card>
            </Link>
          )
        })}
      </div>
    </div>
  )
}