/**
 * 遊戲引擎基類
 * 每款遊戲都應該擴展此類別
 */

export abstract class BaseGameEngine<TState, TConfig = unknown> {
  protected state: TState
  protected config: TConfig
  protected subscribers: Set<(state: TState) => void> = new Set()
  protected lastTime: number = 0
  protected animationFrameId: number | null = null

  constructor(initialState: TState, config: TConfig) {
    this.state = initialState
    this.config = config
  }

  /**
   * 初始化遊戲狀態
   */
  abstract initialize(config?: TConfig): TState

  /**
   * 更新遊戲狀態 (被呼叫於每個 frame)
   * @param deltaTime 自上一次更新以來的時間 (秒)
   * @param input 使用者輸入
   */
  abstract update(deltaTime: number, input: unknown): TState

  /**
   * 取得當前遊戲結果/分數
   */
  abstract getResult(): TState

  /**
   * 訂閱狀態變化
   */
  subscribe(fn: (state: TState) => void): () => void {
    this.subscribers.add(fn)
    return () => this.subscribers.delete(fn)
  }

  /**
   * 觸發狀態更新
   */
  protected emit(): void {
    this.subscribers.forEach(fn => fn(this.state))
  }

  /**
   * 取得當前狀態
   */
  getState(): TState {
    return this.state
  }

  /**
   * 開始遊戲循環
   */
  start(): void {
    if (this.animationFrameId) return

    const loop = (timestamp: number) => {
      const deltaTime = (timestamp - this.lastTime) / 1000
      this.lastTime = timestamp

      // 更新狀態
      this.state = this.update(deltaTime, {})
      this.emit()

      this.animationFrameId = requestAnimationFrame(loop)
    }

    this.animationFrameId = requestAnimationFrame(loop)
  }

  /**
   * 停止遊戲循環
   */
  stop(): void {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId)
      this.animationFrameId = null
    }
  }

  /**
   * 重置遊戲
   */
  reset(): void {
    this.stop()
    this.state = this.initialize(this.config)
    this.emit()
  }

  /**
   * 清理資源
   */
  destroy(): void {
    this.stop()
    this.subscribers.clear()
  }
}

/**
 * 常見的遊戲配置選項
 */
export interface GameEngineConfig {
  gridSize?: number
  cellSize?: number
  startTime?: number
  maxTime?: number
  difficulty?: 'easy' | 'medium' | 'hard'
}