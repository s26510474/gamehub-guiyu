import { useEffect, useRef, useState } from 'react'
import { SnakeEngine, SnakeGameState, SnakeDirection } from './SnakeEngine'
import { Button } from '../../components/ui/button'
import { Play, Pause, RotateCcw, Keyboard } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card'

interface SnakeGameProps {
  onGameComplete?: (result: { score: number; time: number }) => void
}

export function SnakeGame({ onGameComplete }: SnakeGameProps) {
  const [state, setState] = useState<SnakeGameState | null>(null)
  const engineRef = useRef<SnakeEngine | null>(null)
  const [gameStartTime, setGameStartTime] = useState<number>(0)

  useEffect(() => {
    // 建立引擎
    engineRef.current = new SnakeEngine({ gridSize: 20 })
    engineRef.current.subscribe(setState)

    return () => {
      engineRef.current?.destroy()
    }
  }, [])

  const handleStart = () => {
    if (!engineRef.current) return

    engineRef.current.initialize({ gridSize: 20 })
    setGameStartTime(Date.now())

    engineRef.current.start()
  }

  const handlePause = () => {
    if (!engineRef.current) return

    if (state?.isRunning) {
      engineRef.current.stop()
    } else if (!state?.isGameOver) {
      engineRef.current.start()
    }
  }

  const handleRestart = () => {
    handleStart()
  }

  const handleGameOver = () => {
    if (!engineRef.current || !onGameComplete || !state) return

    const elapsed = Date.now() - gameStartTime
    onGameComplete({ score: state.score, time: elapsed })
  }

  // 鍵盤事件
  useEffect(() => {
    if (!engineRef.current || !state) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!e.repeat) {
        switch (e.key) {
          case 'ArrowUp':
            engineRef.current?.setDirection('up')
            break
          case 'ArrowDown':
            engineRef.current?.setDirection('down')
            break
          case 'ArrowLeft':
            engineRef.current?.setDirection('left')
            break
          case 'ArrowRight':
            engineRef.current?.setDirection('right')
            break
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [state])

  // 監聽遊戲結束
  useEffect(() => {
    if (state?.isGameOver) {
      handleGameOver()
    }
  }, [state?.isGameOver])

  if (!state) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardHeader>
          <CardTitle>貪食蛇</CardTitle>
        </CardHeader>
        <CardContent>
          <Button onClick={handleStart} className="w-full">
            開始遊戲
          </Button>
        </CardContent>
      </Card>
    )
  }

  const cellSize = 24
  const gridSize = state.gridSize

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-4">
        <span className="text-2xl font-bold">得分: {state.score}</span>
        <span className="text-sm text-muted-foreground">等級: {state.level}</span>
      </div>

      <div
        className="border-2 border-primary rounded-lg bg-slate-100 dark:bg-slate-900"
        style={{
          width: gridSize * cellSize + 2,
          height: gridSize * cellSize + 2,
        }}
      >
        {/* 食物 */}
        {state.food && (
          <div
            className="absolute rounded-full bg-red-500"
            style={{
              left: state.food.x * cellSize + 1,
              top: state.food.y * cellSize + 1,
              width: cellSize - 2,
              height: cellSize - 2,
            }}
          />
        )}

        {/* 蛇身 */}
        {state.snake.map((segment, index) => (
          <div
            key={`${segment.x}-${segment.y}-${index}`}
            className="absolute rounded bg-green-500"
            style={{
              left: segment.x * cellSize + 1,
              top: segment.y * cellSize + 1,
              width: cellSize - 2,
              height: cellSize - 2,
              backgroundColor: index === 0 ? '#22c55e' : '#16a34a',
            }}
          />
        ))}
      </div>

      <div className="flex gap-2">
        <Button
          onClick={handleStart}
          disabled={state.isRunning || state.isGameOver}
          variant={state.isRunning ? 'secondary' : 'default'}
        >
          <Play className="h-4 w-4 mr-2" />
          {state.isRunning ? '已開始' : '開始'}
        </Button>

        {!state.isGameOver && (
          <Button
            onClick={handlePause}
            variant="outline"
          >
            {state.isRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </Button>
        )}

        {state.isGameOver && (
          <Button onClick={handleRestart} variant="outline">
            <RotateCcw className="h-4 w-4 mr-2" />
            重置
          </Button>
        )}

        <div className="text-sm text-muted-foreground">
          <Keyboard className="h-4 w-4 inline mr-1" />
          使用方向鍵控制
        </div>
      </div>

      {state.isGameOver && (
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>遊戲結束</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-center">
              你的最佳得分是 <span className="font-bold text-2xl">{state.score}</span>
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}