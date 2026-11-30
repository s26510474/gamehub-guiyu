import { BaseGameEngine, GameEngineConfig } from '../../lib/game-engine/BaseGameEngine'

export type MoleState = 'happy' | 'sad' | 'sleeping'

export interface MoleHole {
  id: string
  isActive: boolean
  isHeadUp: boolean
  isMole: boolean
  hasGoldenMole: boolean
}

export interface WhackAMoleGameState {
  score: number
  isRunning: boolean
  isGameOver: boolean
  holes: MoleHole[]
  gridSize: number
  timeElapsed: number
  molesHit: number
  bombsHit: number
  gameLevel: number
  spawnInterval: number
}

export interface WhackAMoleConfig extends GameEngineConfig {
  gridSize?: number
  maxTime?: number // 秒
  startTime?: number // 初始時間
}

export class WhackAMoleEngine extends BaseGameEngine<WhackAMoleGameState, WhackAMoleConfig> {
  private timerId: NodeJS.Timeout | null = null
  private spawnTimerId: NodeJS.Timeout | null = null
  private moleSpawnCount: number = 0

  constructor(config: WhackAMoleConfig = {}) {
    super(
      WhackAMoleEngine.createInitialState(config),
      config
    )
  }

  static createInitialState(config: WhackAMoleConfig): WhackAMoleGameState {
    const gridSize = config.gridSize || 3
    const totalHoles = gridSize * gridSize

    return {
      score: 0,
      isRunning: false,
      isGameOver: false,
      holes: WhackAMoleEngine.createInitialHoles(totalHoles),
      gridSize,
      timeElapsed: 0,
      molesHit: 0,
      bombsHit: 0,
      gameLevel: 1,
      spawnInterval: config.startTime || 1500, // 初始 1.5 秒
    }
  }

  private static createInitialHoles(count: number): MoleHole[] {
    return Array.from({ length: count }, (_, i) => ({
      id: `hole-${i}`,
      isActive: false,
      isHeadUp: false,
      isMole: false,
      hasGoldenMole: false,
    }))
  }

  initialize(config: WhackAMoleConfig = {}): WhackAMoleGameState {
    const gridSize = config.gridSize || 3
    const totalHoles = gridSize * gridSize

    this.state = {
      score: 0,
      isRunning: true,
      isGameOver: false,
      holes: WhackAMoleEngine.createInitialHoles(totalHoles),
      gridSize,
      timeElapsed: 0,
      molesHit: 0,
      bombsHit: 0,
      gameLevel: 1,
      spawnInterval: config.startTime || 1500,
    }

    this.moleSpawnCount = 0

    // 開始遊戲計時器
    this.timerId = setInterval(() => {
      this.update(1000, {})
    }, 1000)

    // 開始生成地鼠
    this.startSpawning()

    return this.state
  }

  startSpawning(): void {
    if (this.spawnTimerId) clearInterval(this.spawnTimerId)

    const spawnMole = () => {
      if (!this.state.isRunning || this.state.isGameOver) return

      // 隨機挑選一個洞口
      const emptyHoles = this.state.holes.filter(h => !h.isActive)
      if (emptyHoles.length === 0) return

      const randomHole = emptyHoles[Math.floor(Math.random() * emptyHoles.length)]

      // 判斷是否為金地鼠 (20% 機率) 或炸彈 (15% 機率)
      const rand = Math.random()
      let moleType: 'normal' | 'golden' | 'bomb' = 'normal'

      if (rand < 0.2) {
        moleType = 'golden'
      } else if (rand < 0.35) {
        moleType = 'bomb'
      }

      // 更新洞口狀態
      this.state.holes = this.state.holes.map(hole =>
        hole.id === randomHole.id ? {
          ...hole,
          isActive: true,
          isHeadUp: true,
          isMole: moleType !== 'bomb',
          hasGoldenMole: moleType === 'golden',
        } : hole
      )

      this.moleSpawnCount++
      this.emit()

      // 隨機時間後收回
      const hideDelay = Math.max(500, 2000 - (this.state.gameLevel - 1) * 100)
      setTimeout(() => {
        if (!this.state.isGameOver) {
          this.state.holes = this.state.holes.map(hole =>
            hole.isActive ? { ...hole, isHeadUp: false, isActive: false } : hole
          )
          this.emit()
        }
      }, hideDelay)
    }

    this.spawnTimerId = setInterval(spawnMole, this.state.spawnInterval)
  }

  update(deltaTime: number, input: unknown = {}): WhackAMoleGameState {
    if (!this.state.isRunning || this.state.isGameOver) return this.state

    // 更新時間
    this.state.timeElapsed = Date.now() - this.startTime

    // 逐漸縮短生成間隔 (提升難度)
    if (this.moleSpawnCount > 0 && this.moleSpawnCount % 5 === 0) {
      this.state.spawnInterval = Math.max(300, this.state.spawnInterval - 100)
    }

    // 檢查時間限制
    if (this.config.maxTime && this.state.timeElapsed >= this.config.maxTime * 1000) {
      this.state.isRunning = false
      this.state.isGameOver = true
    }

    this.emit()
    return this.state
  }

  /**
   * 點擊洞口
   */
  hitHole(holeId: string): void {
    if (!this.state.isRunning || this.state.isGameOver) return

    const hole = this.state.holes.find(h => h.id === holeId)
    if (!hole || !hole.isHeadUp) return

    if (hole.hasGoldenMole) {
      // 金地鼠 +50 分
      this.state.score += 50
      this.state.molesHit++
    } else if (hole.isMole) {
      // 正常地鼠 +10 分
      this.state.score += 10
      this.state.molesHit++
    } else {
      // 炸彈 -20 分
      this.state.score = Math.max(0, this.state.score - 20)
      this.state.bombsHit++
    }

    // 重置洞口
    this.state.holes = this.state.holes.map(h =>
      h.id === holeId
        ? { ...h, isActive: false, isHeadUp: false }
        : h
    )

    // 提升等級
    if (this.state.molesHit > 0 && this.state.molesHit % 3 === 0) {
      this.state.gameLevel++
    }

    this.emit()
  }

  getResult(): WhackAMoleGameState {
    return { ...this.state }
  }

  reset(): void {
    if (this.timerId) {
      clearInterval(this.timerId)
      this.timerId = null
    }
    if (this.spawnTimerId) {
      clearInterval(this.spawnTimerId)
      this.spawnTimerId = null
    }
    super.reset()
  }

  destroy(): void {
    if (this.timerId) {
      clearInterval(this.timerId)
    }
    if (this.spawnTimerId) {
      clearInterval(this.spawnTimerId)
    }
    super.destroy()
  }
}