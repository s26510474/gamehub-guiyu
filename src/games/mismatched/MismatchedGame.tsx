import { useEffect, useState } from 'react'
import { MismatchedEngine, MismatchedGameState, GridCell, SymbolShape, SymbolColor } from './MismatchedEngine'
import { Button } from '../../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card'
import { Progress } from '../../components/ui/progress'
import { RefreshCw, Timer, Check } from 'lucide-react'

interface MismatchedGameProps {
  onGameComplete?: (result: { score: number; time: number }) => void
}

export function MismatchedGame({ onGameComplete }: MismatchedGameProps) {
  const [state, setState] = useState<MismatchedGameState | null>(null)
  const [engine, setEngine] = useState<MismatchedEngine | null>(null)
  const [gridSize, setGridSize] = useState<number>(4)

  useEffect(() => {
    const mismatchedEngine = new MismatchedEngine()
    mismatchedEngine.subscribe(setState)
    setEngine(mismatchedEngine)

    return () => {
      mismatchedEngine.destroy()
    }
  }, [])

  const handleStart = () => {
    engine?.initialize({
      gridSize,
      maxRounds: 10,
      maxTime: 120,
    })
  }

  const handleCellClick = async (cell: GridCell) => {
    if (!state || !state.isRunning || state.isGameOver) return
    engine?.clickCell(cell.id)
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
          <CardTitle>錯位訊號</CardTitle>
          <CardDescription>依指令點擊正確的格子</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Button onClick={handleStart} className="w-full">
              開始遊戲
            </Button>
          </div>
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

  const getShapeSymbol = (shape: SymbolShape) => {
    switch (shape) {
      case 'circle': return '●'
      case 'square': return '■'
      case 'triangle': return '▲'
      case 'star': return '★'
      case 'cross': return '✚'
      default: return ''
    }
  }

  const getColorStyle = (color: SymbolColor) => {
    const colors: Record<SymbolColor, string> = {
      red: 'text-red-500',
      blue: 'text-blue-500',
      green: 'text-green-500',
      yellow: 'text-yellow-500',
      purple: 'text-purple-500',
    }
    return colors[color]
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-6">
        <div>
          <span className="text-2xl font-bold">{state.score}</span>
          <span className="text-sm text-muted-foreground ml-2">分數</span>
        </div>
        <div>
          <span className="text-sm">回合: {state.round} / 10</span>
        </div>
        <span className="text-sm">正確: {state.correctClicks} | 錯誤: {state.wrongClicks}</span>
      </div>

      {state.instruction && (
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-lg">
              <span className="text-3xl mr-2">🎯</span>
              {state.instruction.action === 'click' ? '點擊' : '避開'}
            </CardTitle>
            <CardDescription>
              {state.instruction.shape && <span>形狀: {state.instruction.shape}</span>}
              {state.instruction.color && <span>顏色: {state.instruction.color}</span>}
            </CardDescription>
          </CardHeader>
        </Card>
      )}

      <div className="grid grid-cols-4 gap-px bg-gray-400 dark:bg-gray-600 rounded">
        {state.grid.map(cell => (
          <button
            key={cell.id}
            onClick={() => handleCellClick(cell)}
            disabled={!state.isRunning || state.isGameOver}
            className={`
              w-10 h-10 md:w-12 md:h-12 flex items-center center justify-center
              text-xl font-bold cursor-pointer select-none
              transition-all
              ${cell.isTarget ? 'ring-2 ring-blue-500' : ''}
                :'bg-transparent'}
            `}
          >
            {cell.shape !== 'blank' && (
              <span className={`${getColorStyle(cell.color)}`}>
                {getShapeSymbol(cell.shape)}
              </span>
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
                完成時間: {formatTime(state.timeElapsed)}
              </p>
              <p className="text-sm">
                正確點擊: {state.correctClicks} | 錯誤: {state.wrongClicks}
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}