import { useParams, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useGameStore } from '../stores/gameStore'
import { supabase } from '../lib/supabase/client'
import { GameId } from '../types'
import { SnakeGame } from '../games/snake/SnakeGame'
import { SudokuGame } from '../games/sudoku/SudokuGame'
import { MemoryGame } from '../games/memory/MemoryGame'
import { WhackAMoleGame } from '../games/whackamole/WhackAMoleGame'
import { MismatchedGame } from '../games/mismatched/MismatchedGame'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { ArrowLeft, Save } from 'lucide-react'

const GAME_COMPONENTS: Record<GameId, React.FC<{ onGameComplete: (result: { score: number; time: number }) => void }>> = {
  snake: SnakeGame,
  sudoku: SudokuGame as any,
  memory: MemoryGame as any,
  whackamole: WhackAMoleGame as any,
  mismatched: MismatchedGame as any,
}

const GAME_NAMES: Record<GameId, string> = {
  snake: '貪食蛇',
  sudoku: '數獨',
  memory: '記憶翻牌',
  whackamole: '打地鼠',
  mismatched: '錯位訊號',
}

export function GamePage() {
  const { gameId } = useParams<{ gameId: string }>()
  const navigate = useNavigate()
  const { isAuthenticated, user } = useGameStore()
  const [saved, setSaved] = useState(false)

  const handleComplete = async (result: { score: number; time: number }) => {
    // 儲存分數
    const { error } = await supabase.from('game_scores').insert({
      user_id: isAuthenticated ? user.id : null,
      session_id: isAuthenticated ? null : localStorage.getItem('gamehub_session_id'),
      game_id: gameId,
      score: result.score,
      metadata: { time: result.time, completed: true },
    })

    if (!error) {
      setSaved(true)
      // 更新排行榜
      await supabase.rpc('update_leaderboard', {
        p_game_id: gameId,
        p_user_id: isAuthenticated ? user.id : null,
        p_score: result.score,
      })
    }
  }

  if (!gameId || !['snake', 'sudoku', 'memory', 'whackamole', 'mismatched'].includes(gameId)) {
    navigate('/games')
    return null
  }

  const GameComponent = GAME_COMPONENTS[gameId as GameId]

  return (
    <div className="container mx-auto py-6 px-4">
      <div className="flex items-center justify-between mb-4">
        <Button variant="ghost" onClick={() => navigate('/games')}>
          ← 返回遊戲大廳
        </Button>
        <h1 className="text-2xl font-bold">{GAME_NAMES[gameId as GameId]}</h1>
        <div></div>
      </div>

      <Card className="w-full max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>{GAME_NAMES[gameId as GameId]}</CardTitle>
        </CardHeader>
        <CardContent>
          <GameComponent onGameComplete={handleComplete} />

          {saved && (
            <div className="mt-4 p-3 bg-green-100 dark:bg-green-900 rounded-md text-sm text-green-800 dark:text-green-200">
              ✓ 成績已儲存！
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}