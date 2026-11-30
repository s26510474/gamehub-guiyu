import { useEffect, useState } from 'react'
import { MemoryEngine, MemoryGameState, MemoryCard } from './MemoryEngine'
import { Button } from '../../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card'
import { Progress } from '../../components/ui/progress'
import { Check, RefreshCw, Shuffle } from 'lucide-react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select'

interface MemoryGameProps {
  onGameComplete?: (result: { score: number; time: number; moves: number }) => void
}

export function MemoryGame({ onGameComplete }: MemoryGameProps) {
  const [state, setState] = useState<MemoryGameState | null>(null)
  const [engine, setEngine] = useState<MemoryEngine | null>(null)
  const [selectedGrid, setSelectedGrid] = useState<number>(4)

  useEffect(() => {
    const memoryEngine = new MemoryEngine()
    memoryEngine.subscribe(setState)
    setEngine(memoryEngine)

    return () => {
      memoryEngine.destroy()
    }
  }, [])

  const handleStart = () => {
    engine?.initialize({
      gridSize: selectedGrid,
      maxTime: 120, // 120 秒
    })
  }

  const handleCardClick = (card: MemoryCard) => {
    if (!state || !state.isRunning || state.isGameOver || card.isMatched) return
    engine?.flipCard(card.id)
  }

  const handleGridChange = (size: number) => {
    setSelectedGrid(size)
  }

  useEffect(() => {
    if (state?.isGameOver && onGameComplete) {
      onGameComplete({
        score: state.score,
        time: state.timeElapsed,
        moves: state.moves,
      })
    }
  }, [state?.isGameOver])

  if (!state) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardHeader>
          <CardTitle>記憶翻牌</CardTitle>
          <CardDescription>翻開卡片，尋找相同的配對</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Select onValueChange={(v) => setSelectedGrid(Number(v))} value={String(selectedGrid)}>
              <SelectTrigger>
                <SelectValue placeholder="選擇格子數" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="2">簡易 (2×2, 4 張卡)</SelectItem>
                <SelectItem value="4">中等 (4×4, 16 張卡)</SelectItem>
                <SelectItem value="6">挑戰 (6×6, 36 張卡)</SelectItem>
              </SelectContent>
            </Select>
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

  const progress = state.totalPairs > 0
    ? (state.matchedPairs / state.totalPairs) * 100
    : 0

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-6">
        <div>
          <span className="text-2xl font-bold">{state.score}</span>
          <span className="text-sm text-muted-foreground ml-2">分數</span>
        </div>
        <div>
          <span className="text-sm">配對成功: {state.matchedPairs} / {state.totalPairs}</span>
        </div>
        <div>
          <span className="text-sm">步數: {state.moves}</span>
        </div>
        <div>
          <span className="text-sm">時間: {formatTime(state.timeElapsed)}</span>
        </div>
      </div>

      <Progress value={progress} className="w-full max-w-md" />

      <div className="grid grid-cols-4 gap-px bg-gray-400 dark:bg-gray-600 rounded">
        {state.cards.map(card => (
          <div
            key={card.id}
            onClick={() => handleCardClick(card)}
            className={`
              w-10 h-10 md:w-12 md:h-12 flex items-center justify-center
              cursor-pointer select-none transition-transform
              ${card.isMatched ? 'opacity-50' : ''}
              ${card.isFacedUp ? 'rotate-y-0' : 'rotate-y-180'}
            `}
            style={{
              perspective: 1000,
              transformStyle: 'preserve-3d',
            }}
          >
            <div
              className="absolute inset-0 bg-white dark:bg-slate-900 rounded
                          flex items-center justify-center text-2xl font-bold
                          backface-visibility-hidden"
              style={{
                transform: card.isFacedUp ? 'rotateY(0°)' : 'rotateY(180°)',
              }}
            >
              {card.isFacedUp || card.isMatched ? (
                <span>{card.suit}{card.value}</span>
              ) : (
                <span className="bg-blue-500 dark:bg-blue-700rounded-full"></span>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        <Button onClick={handleStart} variant="outline" disabled={state.isRunning}>
          <RefreshCw className="h-4 w-4 mr-2" />
          重置
        </Button>

        {state.matchedPairs !== state.totalPairs && (
          <Select onValueChange={(v) => handleGridChange(Number(v))} value={String(selectedGrid)}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="更換格子數" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="2">2×2 簡易</SelectItem>
              <SelectItem value="4">4×4 中等</SelectItem>
              <SelectItem value="6">6×6 挑戰</SelectItem>
            </SelectContent>
          </Select>
        )}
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
                完成時間: {formatTime(state.timeElapsed)} | 步數: {state.moves}
              </p>
              <p className="text-sm">
                配對率: 100% (全部 {state.totalPairs} 對卡)
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}