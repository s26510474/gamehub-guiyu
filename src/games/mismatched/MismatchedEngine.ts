import { BaseGameEngine, GameEngineConfig } from '../../lib/game-engine/BaseGameEngine'

export type SymbolShape = 'circle' | 'square' | 'triangle' | 'star' | 'cross'
export type SymbolColor = 'red' | 'blue' | 'green' | 'yellow' | 'purple'
export type CellContent = SymbolShape | 'blank' | SymbolColor

export interface GridCell {
  id: string
  shape: SymbolShape | 'blank'
  color: SymbolColor
  position: { row: number; col: number }
  isTarget: boolean // 是否為指令目標
}

export interface Instruction {
  shape?: SymbolShape
  color?: SymbolColor
  action: 'click' | 'avoid'
}

export interface MismatchedGameState {
  score: number
  isRunning: boolean
  isGameOver: boolean
  grid: GridCell[]
  instruction: Instruction | null
  timeElapsed: number
  correctClicks: number
  wrongClicks: number
  round: number
}

export interface MismatchedConfig extends GameEngineConfig {
  gridSize?: number
  maxRounds?: number
  maxTime?: number // 秒
}

export class MismatchedEngine extends BaseGameEngine<MismatchedGameState, MismatchedConfig> {
  private timerId: NodeJS.Timeout | null = null

  constructor(config: MismatchedConfig = {}) {
    super(
      MismatchedEngine.createInitialState(config),
      config
    )
  }

  static createInitialState(config: MismatchedConfig): MismatchedGameState {
    const gridSize = config.gridSize || 4
    const totalCells = gridSize * gridSize

    return {
      score: 0,
      isRunning: false,
      isGameOver: false,
      grid: MismatchedEngine.createInitialGrid(totalCells),
      instruction: null,
      timeElapsed: 0,
      correctClicks: 0,
      wrongClicks: 0,
      round: 1,
    }
  }

  /**
   * 建立初始網格並隨機安置圖形
   */
  private static createInitialGrid(count: number): GridCell[] {
    const shapes: SymbolShape[] = ['circle', 'square', 'triangle', 'star', 'cross']
    const colors: SymbolColor[] = ['red', 'blue', 'green', 'yellow', 'purple']

    const cells: GridCell[] = []
    const gridSize = Math.sqrt(count)

    for (let row = 0; row < gridSize; row++) {
      for (let col = 0; col < gridSize; col++) {
        const isBlank = Math.random() < 0.2 // 20% 空格機率

        cells.push({
          id: `cell-${row}-${col}`,
          shape: isBlank ? 'blank' : shapes[Math.floor(Math.random() * shapes.length)],
          color: isBlank ? 'red' : colors[Math.floor(Math.random() * colors.length)],
          position: { row, col },
          isTarget: false,
        })
      }
    }

    return cells
  }

  initialize(config: MismatchedConfig = {}): MismatchedGameState {
    const gridSize = config.gridSize || 4
    const totalCells = gridSize * gridSize

    this.state = {
      score: 0,
      isRunning: true,
      isGameOver: false,
      grid: MismatchedEngine.createInitialGrid(totalCells),
      instruction: null,
      timeElapsed: 0,
      correctClicks: 0,
      wrongClicks: 0,
      round: 1,
    }

    // 生成指令
    setTimeout(() => {
      this.generateInstruction()
    }, 100)

    // 開始計時器
    this.timerId = setInterval(() => {
      this.update(1000, {})
    }, 1000)

    return this.state
  }

  private generateInstruction(): void {
    if (!this.state.isRunning) return

    const shapes: SymbolShape[] = ['circle', 'square', 'triangle', 'star', 'cross']
    const colors: SymbolColor[] = ['red', 'blue', 'green', 'yellow', 'purple']

    // 隨機決定指令內容
    const shapePick = Math.random()
    const colorPick = Math.random()

    const instruction: Instruction = {
      action: Math.random() < 0.5 ? 'click' : 'avoid',
      shape: shapePick < 0.5 ? undefined : shapes[Math.floor(Math.random() * shapes.length)],
      color: colorPick < 0.5 ? undefined : colors[Math.floor(Math.random() * colors.length)],
    }

    // 找出目標格子
    const targetCells = this.state.grid.filter(cell => {
      const matchesShape = instruction.shape === undefined || cell.shape === instruction.shape
      const matchesColor = instruction.color === undefined || cell.color === instruction.color
      return matchesShape && matchesColor
    })

    // 隨機選一個目標
    if (targetCells.length > 0) {
      const target = targetCells[Math.floor(Math.random() * targetCells.length)]
      this.state.grid = this.state.grid.map(cell =>
        cell.id === target.id ? { ...cell, isTarget: true } : cell
      )
    }

    this.state.instruction = instruction
    this.emit()
  }

  update(deltaTime: number, input: unknown = {}): MismatchedGameState {
    if (!this.state.isRunning || this.state.isGameOver) return this.state

    this.state.timeElapsed = Date.now() - this.startTime

    // 檢查時間限制
    if (this.config.maxTime && this.state.timeElapsed >= this.config.maxTime * 1000) {
      this.state.isGameOver = true
      this.state.isRunning = false
    }

    this.emit()
    return this.state
  }

  /**
   * 點擊格子
   */
  clickCell(cellId: string): void {
    if (!this.state.isRunning || this.state.isGameOver) return
    if (!this.state.instruction) return

    const cell = this.state.grid.find(c => c.id === cellId)
    if (!cell) return

    const instruction = this.state.instruction
    const isCorrectTarget = cell.isTarget
    const shouldClick = instruction.action === 'click'

    // 判斷是否正確
    const isCorrect = shouldClick ? isCorrectTarget : !isCorrectTarget

    if (isCorrect) {
      this.state.score += 20
      this.state.correctClicks++
      this.state.round++

      // 生成新指令
      this.state.grid = this.state.grid.map(c => ({ ...c, isTarget: false }))
      setTimeout(() => {
        this.generateInstruction()
      }, 500)
    } else {
      this.state.wrongClicks++
      this.state.score = Math.max(0, this.state.score - 10)

      // 短暫提示錯誤
      setTimeout(() => {
        this.state.grid = this.state.grid.map(c => ({ ...c, isTarget: false }))
        this.generateInstruction()
      }, 1000)
    }

    this.emit()
  }

  formatInstruction(): string {
    if (!this.state.instruction) return '準備中...'

    const parts: string[] = []

    if (this.state.instruction.shape) {
      parts.push(`${this.state.instruction.shape}`)
    }
    if (this.state.instruction.color) {
      parts.push(`(${this.state.instruction.color})`)
    }

    const actionText = this.state.instruction.action === 'click' ? '點擊' : '避開'

    return `${actionText} ${parts.join(' ')}`
  }

  getResult(): MismatchedGameState {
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