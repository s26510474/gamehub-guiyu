import { BaseGameEngine, GameEngineConfig } from '../../lib/game-engine/BaseGameEngine'

export type SnakeDirection = 'up' | 'down' | 'left' | 'right'

export interface SnakeCell {
  x: number
  y: number
}

export interface SnakeGameState {
  score: number
  level: number
  isRunning: boolean
  isGameOver: boolean
  speed: number
  snake: SnakeCell[]
  direction: SnakeDirection
  food: SnakeCell | null
  gridSize: number
}

export interface SnakeConfig extends GameEngineConfig {
  gridSize?: number
  startingSpeed?: number
}

export class SnakeEngine extends BaseGameEngine<SnakeGameState, SnakeConfig> {
  private pendingDirection: SnakeDirection | null = null

  constructor(config: SnakeConfig = {}) {
    super(
      SnakeEngine.createInitialState(config),
      config
    )
  }

  static createInitialState(config: SnakeConfig): SnakeGameState {
    const gridSize = config.gridSize || 20
    const centerX = Math.floor(gridSize / 2)
    const centerY = Math.floor(gridSize / 2)

    return {
      score: 0,
      level: 1,
      isRunning: false,
      isGameOver: false,
      speed: config.startingSpeed || 100, // ms per move
      snake: [
        { x: centerX, y: centerY },
        { x: centerX - 1, y: centerY },
      ],
      direction: 'right',
      food: null,
      gridSize,
    }
  }

  initialize(config: SnakeConfig = {}): SnakeGameState {
    const gridSize = config.gridSize || this.state.gridSize
    const centerX = Math.floor(gridSize / 2)
    const centerY = Math.floor(gridSize / 2)

    this.state = {
      score: 0,
      level: 1,
      isRunning: true,
      isGameOver: false,
      speed: config.startingSpeed || 100,
      snake: [
        { x: centerX, y: centerY },
        { x: centerX - 1, y: centerY },
      ],
      direction: 'right',
      food: null,
      gridSize,
    }

    this.placeFood()
    return this.state
  }

  update(deltaTime: number, input: unknown = {}): SnakeGameState {
    if (!this.state.isRunning || this.state.isGameOver) {
      return this.state
    }

    // 更新 pending direction
    const inputDirection = input as { direction?: SnakeDirection }
    if (inputDirection?.direction) {
      this.pendingDirection = inputDirection.direction
    }

    // 使用 pending direction (但不能180度轉向)
    if (this.pendingDirection && this.canChangeDirection(this.pendingDirection)) {
      this.state.direction = this.pendingDirection
      this.pendingDirection = null
    }

    // 移動蛇
    this.moveSnake()

    // 檢查碰撞
    if (this.checkCollision()) {
      this.state.isGameOver = true
      this.state.isRunning = false
      return this.state
    }

    // 檢查吃到食物
    if (this.checkFoodCollision()) {
      this.eatFood()
    }

    this.emit()
    return this.state
  }

  private canChangeDirection(newDirection: SnakeDirection): boolean {
    const opposite: Record<SnakeDirection, SnakeDirection> = {
      up: 'down',
      down: 'up',
      left: 'right',
      right: 'left',
    }

    return newDirection !== opposite[this.state.direction]
  }

  private moveSnake(): void {
    const head = this.state.snake[0]
    let newHead: SnakeCell = { x: head.x, y: head.y }

    switch (this.state.direction) {
      case 'up': newHead.y--; break
      case 'down': newHead.y++; break
      case 'left': newHead.x--; break
      case 'right': newHead.x++; break
    }

    // 環繞邊界 (可選，用於較易模式)
    newHead.x = ((newHead.x % this.state.gridSize) + this.state.gridSize) % this.state.gridSize
    newHead.y = ((newHead.y % this.state.gridSize) + this.state.gridSize) % this.state.gridSize

    this.state.snake.unshift(newHead)
  }

  private checkCollision(): boolean {
    const head = this.state.snake[0]

    // 檢查是否撞到自身 (除了尾巴)
    for (let i = 1; i < this.state.snake.length; i++) {
      if (head.x === this.state.snake[i].x && head.y === this.state.snake[i].y) {
        return true
      }
    }

    // 檢查牆壁撞擊 (如果不使用環繞邊界)
    // const wallHit = head.x < 0 || head.x >= this.state.gridSize ||
    //                 head.y < 0 || head.y >= this.state.gridSize
    // if (wallHit) return true

    return false
  }

  private placeFood(): void {
    const availableCells: SnakeCell[] = []

    for (let x = 0; x < this.state.gridSize; x++) {
      for (let y = 0; y < this.state.gridSize; y++) {
        const isOccupied = this.state.snake.some(
          segment => segment.x === x && segment.y === y
        )
        if (!isOccupied) {
          availableCells.push({ x, y })
        }
      }
    }

    if (availableCells.length > 0) {
      const randomIndex = Math.floor(Math.random() * availableCells.length)
      this.state.food = availableCells[randomIndex]
    }
  }

  private checkFoodCollision(): boolean {
    const head = this.state.snake[0]
    if (this.state.food && head.x === this.state.food.x && head.y === this.state.food.y) {
      return true
    }
    return false
  }

  private eatFood(): void {
    this.state.score += 10
    this.state.level = Math.floor(this.state.score / 100) + 1

    // 速度隨等級提升
    this.state.speed = Math.max(50, 100 - (this.state.level - 1) * 5)

    // 生成新食物
    this.placeFood()
  }

  getResult(): SnakeGameState {
    return {
      ...this.state,
      score: Math.max(0, this.state.score),
    }
  }

  setDirection(direction: SnakeDirection): void {
    this.pendingDirection = direction
  }

  start(): void {
    this.state.isRunning = true
    this.state.isGameOver = false
    super.start()
  }

  stop(): void {
    this.state.isRunning = false
    super.stop()
  }
}