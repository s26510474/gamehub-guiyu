import { BaseGameEngine, GameEngineConfig } from '../../lib/game-engine/BaseGameEngine'
import { SudokuGenerator } from './SudokuGenerator'

export interface SudokuCellStatus {
  value: number
  isGiven: boolean
  isCorrect: boolean | 'empty'
}

export interface SudokuGameState {
  score: number
  isRunning: boolean
  isCompleted: boolean
  isErrored: boolean
  board: SudokuCellStatus[][]
  originalBoard: number[][]
  timeElapsed: number
  mistakes: number
  maxMistakes: number
  difficulty: 'easy' | 'medium' | 'hard'
}

export interface SudokuConfig extends GameEngineConfig {
  difficulty?: 'easy' | 'medium' | 'hard'
  maxTime?: number // 秒
  maxMistakes?: number
}

export class SudokuEngine extends BaseGameEngine<SudokuGameState, SudokuConfig> {
  private startTime: number = 0
  private timerId: NodeJS.Timeout | null = null

  constructor(config: SudokuConfig = {}) {
    super(
      SudokuEngine.createInitialState(config),
      config
    )
  }

  static createInitialState(config: SudokuConfig): SudokuGameState {
    const difficulty = config.difficulty || 'medium'

    return {
      score: 0,
      isRunning: false,
      isCompleted: false,
      isErrored: false,
      board: SudokuEngine.createEmptyBoard(),
      originalBoard: SudokuEngine.createEmptyBoard().map(() => Array(9).fill(0)),
      timeElapsed: 0,
      mistakes: 0,
      maxMistakes: config.maxMistakes || 3,
      difficulty,
    }
  }

  private static createEmptyBoard(): SudokuCellStatus[][] {
    return Array(9).fill(null).map(() =>
      Array(9).fill(null).map(() => ({
        value: 0,
        isGiven: false,
        isCorrect: 'empty',
      }))
    )
  }

  initialize(config: SudokuConfig = {}): SudokuGameState {
    const difficulty = config.difficulty || 'medium'
    const { puzzle } = SudokuGenerator.generatePuzzle(difficulty)

    // 建立初始狀態
    const board = SudokuEngine.createEmptyBoard()
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        const isGiven = puzzle[row][col] !== 0
        board[row][col] = {
          value: puzzle[row][col],
          isGiven,
          isCorrect: 'empty',
        }
      }
    }

    this.state = {
      score: 0,
      isRunning: true,
      isCompleted: false,
      isErrored: false,
      board,
      originalBoard: puzzle,
      timeElapsed: 0,
      mistakes: 0,
      maxMistakes: config.maxMistakes || 3,
      difficulty,
    }

    this.startTime = Date.now()

    // 開始計時器
    this.timerId = setInterval(() => {
      this.update(1000, {})
    }, 1000)

    return this.state
  }

  update(deltaTime: number, input: unknown = {}): SudokuGameState {
    if (!this.state.isRunning || this.state.isCompleted) {
      return this.state
    }

    // 更新時間
    this.state.timeElapsed = Date.now() - this.startTime

    // 檢查時間限制
    if (this.config.maxTime && this.state.timeElapsed >= this.config.maxTime * 1000) {
      this.state.isRunning = false
      this.state.isErrored = true
    }

    this.emit()
    return this.state
  }

  makeMove(row: number, col: number, value: number | 0): boolean {
    // 不能修改已給予的格子
    if (this.state.originalBoard[row][col] !== 0) {
      return false
    }

    // 檢查是否為正確填寫
    const isCorrect = this.checkMove(row, col, value)

    // 錯誤檢查
    if (value !== 0 && !isCorrect) {
      this.state.mistakes++

      if (this.state.mistakes >= this.state.maxMistakes) {
        this.state.isRunning = false
        this.state.isErrored = true
      }
    }

    // 更新格子狀態
    this.state.board[row][col] = {
      value,
      isGiven: false,
      isCorrect: isCorrect,
    }

    // 檢查是否完成
    this.checkCompletion()

    this.emit()
    return true
  }

  checkMove(row: number, col: number, value: number): boolean {
    if (value === 0) return true

    // 建立暫存 board
    const tempBoard: number[][] = this.state.board.map(r =>
      r.map(cell => cell.value)
    )
    tempBoard[row][col] = value

    // 檢查列
    const rowValues: number[] = []
    for (let c = 0; c < 9; c++) {
      if (tempBoard[row][c] !== 0) {
        rowValues.push(tempBoard[row][c])
      }
    }

    // 檢查欄
    const colValues: number[] = []
    for (let r = 0; r < 9; r++) {
      if (tempBoard[r][col] !== 0) {
        colValues.push(tempBoard[r][col])
      }
    }

    // 檢查 3x3 方塊
    const boxValues: number[] = []
    const boxRow = Math.floor(row / 3) * 3
    const boxCol = Math.floor(col / 3) * 3
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const val = tempBoard[boxRow + r][boxCol + c]
        if (val !== 0) boxValues.push(val)
      }
    }

    // 檢查是否有重複
    const hasDuplicates = (arr: number[]) => {
      const seen = new Set<number>()
      for (const n of arr) {
        if (seen.has(n)) return true
        seen.add(n)
      }
      return false
    }

    return !hasDuplicates(rowValues) &&
           !hasDuplicates(colValues) &&
           !hasDuplicates(boxValues)
  }

  private checkCompletion(): void {
    // 檢查是否所有格子都填滿
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        if (this.state.board[row][col].value === 0) {
          return // 沒填滿
        }
      }
    }

    // 所有格子都填滿了
    const finalScore = this.calculateScore()

    this.state.isCompleted = true
    this.state.isRunning = false
    this.state.score = finalScore
  }

  calculateScore(): number {
    const timeBonus = Math.max(0, 1000 - Math.floor(this.state.timeElapsed / 1000))
    const mistakePenalty = this.state.mistakes * 50
    const difficultyMultiplier = {
      'easy': 1,
      'medium': 1.5,
      'hard': 2,
    }[this.state.difficulty]

    return Math.max(0,
      (100 * difficultyMultiplier) +
      timeBonus +
      mistakePenalty
    )
  }

  getResult(): SudokuGameState {
    return { ...this.state }
  }

  reset(): void {
    if (this.timerId) {
      clearInterval(this.timerId)
      this.timerId = null
    }
    super.reset()
  }

  destroy(): void {
    if (this.timerId) {
      clearInterval(this.timerId)
    }
    super.destroy()
  }
}