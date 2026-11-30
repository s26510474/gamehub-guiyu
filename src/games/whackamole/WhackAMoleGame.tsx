import { useEffect, useState } from 'react'
import { WhackAMoleEngine, WhackAMoleGameState, MoleHole } from './WhackAMoleEngine'
import { Button } from '../../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card'
import { Progress } from '../../components/ui/progress'
import { RefreshCw, Timer } from 'lucide-react'

interface WhackAMoleGameProps {
  onGameComplete?: (result: { score: number; time: number }) => void
}

export function WhackAMoleGame({ onGameComplete }: WhackAMoleGameProps) {
  const [state, setState] = useState<WhackAMoleGameState | null>(null)
  const [engine, setEngine] = useState<WhackAMoleEngine | null>(null)

  useEffect(() => {
    const moleEngine = new WhackAMoleEngine()
    moleEngine.subscribe(setState)
    setEngine(moleEngine)

    return () => {
      moleEngine.destroy()
    }
  }, [])

  const handleStart = () => {
    engine?.initialize({
      gridSize: 3,
      maxTime: 60,
    })
  }

  const handleHit = async (hole: MoleHole) => {
    if (!state || !state.isRunning || state.isGameOver || !hole.isActive) return

    engine?.hitHole(hole.id)

    // 延遲生成新的
    setTimeout(() => {
      engine?.generateInstruction?.()
    }, 500)
  }

  useEffect(() => {
    if (state?.isGameOver && onGameComplete) {
      onGameComplete({
        score: state.score,
        time: state.timeElapsed,
      })
    }
  }, [state?.isGameOver])

  if (!state) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardHeader>
          <CardTitle>打地鼠</CardTitle>
          <CardDescription>點擊出现的地鼠，躲避炸彈</CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={handleStart} className="w-full">
            開始遊戲
          </Button>
        </CardContent>
      </Card>
    )
  }

  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000)
    const minutes = Math.floor(totalSeconds / 60)
    const seconds = totalSeconds % 60
    return `${minutes}:${seconds.toString().padStart(2, '0')}`
  }

  const progress = state.isRunning
    ? (state.timeElapsed / (state.config.maxTime || 60000)) * 100
    : 100

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-6">
        <div>
          <span className="text-2xl font-bold">{state.score}</span>
          <span className="text-sm text-muted-foreground ml-2">分數</span>
        </div>
        <div className="flex items-center gap-2">
          <Timer className="h-4 w-4" />
          <span>{formatTime(state.timeElapsed)}</span>
        </div>
        <div>
          <span className="text-sm">地鼠: {state.molesHit} | 炸彈: {state.bombsHit}</span>
        </div>
        <span className="text-sm">等級: {state.gameLevel}</span>
      </div>

      <Progress value={100 - progress} className="w-full max-w-md" />

      <div className="grid grid-cols-3 gap-px bg-gray-400 dark:bg-gray-600 rounded">
        {state.holes.map(hole => (
          <button
            key={hole.id}
            onClick={() => handleHit(hole)}
            disabled={!state.isRunning || state.isGameOver}
            className={`
              w-16 h-16 md:w-20 md:h-20 flex items-center justify-center
              transition-all duration-200
              ${hole.isActive ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'}
            `}
          >
            {hole.isActive && (
              <div
                className={`
                  rounded-full transition-all
                  ${hole.hasGoldenMole ? 'bg-gradient-to-r from-yellow-400 to-orange-500 animate-pulse' :
                    hole.isMole ? 'bg-orange-400' : 'bg-red-500'}
                `}
                style={{
                  width: hole.isMole || hole.hasGoldenMole ? 32 : 16,
                  height: hole.isMole || hole.hasGoldenMole ? 32 : 16,
                }}
              />
            )}
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        <Button onClick={handleStart} variant="outline" disabled={state.isRunning}>
          <RefreshCw className="h-4 w-4 mr-2" />
          重置
        </Button>
      </div>

      {state.isGameOver && (
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>遊戲結束</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center space-y-2">
              <p className="text-3xl font-bold">{state.score}</p>
              <p className="text-muted-foreground">
                地鼠: {state.molesHit} | 炸彈: {state.bombsHit}
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}