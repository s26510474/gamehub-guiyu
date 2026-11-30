import { useEffect, useState } from 'react'
import { SudokuEngine, SudokuGameState } from './SudokEngine'
import { Button } from '../../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card'
import { Progress } from '../../components/ui/progress'
import { Check, X, RefreshCw, Timer } from 'lucide-react'

interface SudokuGameProps {
  onGameComplete?: (result: { score: number; time: number }) => void
}

export function SudokuGame({ onGameComplete }: SudokuGameProps) {
  const [state, setState] = useState<SudokuGameState | null>(null)
  const [engine, setEngine] = useState<SudokuEngine | null>(null)
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>(null)
  const [inputValue, setInputValue] = useState<string>('')

  useEffect(() => {
    const sudokuEngine = new SudokuEngine({
      difficulty: 'medium',
      maxTime: 10, // 10 分鐘
      maxMistakes: 3,
    })

    sudokuEngine.subscribe(setState)
    setEngine(sudokuEngine)

    return () => {
      sudokuEngine.destroy()
    }
  }, [])

  const handleStart = () => {
    engine?.initialize({ difficulty: 'medium', maxMistakes: 3 })
  }

  const handleCellClick = (row: number, col: number) => {
    if (!state || !state.isRunning || state.originalBoard[row][col] !== 0) return
    setSelectedCell({ row, col })
    setInputValue('')
  }

  const handleInputSubmit = () => {
    if (!selectedCell || !engine) return

    const value = parseInt(inputValue, 10) || 0
    if (value >= 0 && value <= 9) {
      engine.makeMove(selectedCell.row, selectedCell.col, value)
    }
    setSelectedCell(null)
    setInputValue('')
  }

  const handleInputKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleInputSubmit()
    } else if (e.key === 'Escape') {
      setSelectedCell(null)
      setInputValue('')
    }
  }

  useEffect(() => {
    if (state?.isCompleted && onGameComplete) {
      onGameComplete({
        score: state.score,
        time: state.timeElapsed,
      })
    }
  }, [state?.isCompleted])

  if (!state) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardHeader>
          <CardTitle>數獨</CardTitle>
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
          <span className="text-sm">錯誤：{state.mistakes}/{state.maxMistakes}</span>
        </div>
      </div>

      <div className="relative">
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <span className="text-4xl font-bold text-muted-foreground/20 rotate-45">
            數獨
          </span>
        </div>

        <div className="grid grid-cols-9 gap-px bg-gray-400 dark:bg-gray-600 rounded">
          {state.board.map((row, rowIndex) =>
            row.map((cell, colIndex) => {
              const isSelected = selectedCell?.row === rowIndex && selectedCell?.col === colIndex
              const isHorizontalLine = rowIndex === 3 || rowIndex === 6
              const isVerticalLine = colIndex === 3 || colIndex === 6

              return (
                <div
                  key={`${rowIndex}-${colIndex}`}
                  onClick={() => handleCellClick(rowIndex, colIndex)}
                  className={`
                    w-8 h-8 md:w-10 md:h-10 flex items-center justify-center
                    font-bold text-lg cursor-pointer select-none
                    ${isSelected ? 'ring-2 ring-blue-500' : ''}
                    ${isHorizontalLine ? 'mt-[-1px] border-t-2 border-black' : ''}
                    ${isVerticalLine ? 'ml-[-1px] border-l-2 border-black' : ''}
                    ${cell.isGiven ? 'text-black dark:text-white' : ''}
                    ${cell.isCorrect === false ? 'bg-red-100 dark:bg-red-900' : ''}
                  `}
                >
                  {cell.value || ''}
                </div>
              )
            })
          )}
        </div>
      </div>

      {selectedCell && (
        <Card className="w-full max-w-sm">
          <CardContent className="pt-6">
            <CardTitle className="mb-4">填入數字</CardTitle>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
                <Button
                  key={num}
                  onClick={() => {
                    setInputValue(num.toString())
                    handleInputSubmit()
                  }}
                  className="w-10 h-10"
                  variant={parseInt(inputValue) === num ? 'default' : 'outline'}
                >
                  {num}
                </Button>
              ))}
              <Button
                onClick={() => {
                  setInputValue('0')
                  handleInputSubmit()
                }}
                className="w-10 h-10"
                variant="outline"
              >
                清除
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex gap-2">
        <Button onClick={handleStart} disabled={state.isRunning}>
          <RefreshCw className="h-4 w-4 mr-2" />
          重置
        </Button>
      </div>

      {(state.isCompleted || state.isErrored) && (
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>
              {state.isCompleted ? '完成！' : '時間到！'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center space-y-2">
              <p className="text-3xl font-bold">{state.score}</p>
              <p className="text-muted-foreground">
                耗時: {formatTime(state.timeElapsed)}
              </p>
              <p className="text-sm">
                難度: {state.difficulty}
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}