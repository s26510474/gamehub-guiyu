import { BaseGameEngine, GameEngineConfig } from '../../lib/game-engine/BaseGameEngine'

export type CardSuit = '♦' | '♠' | '♥' | '♣'
export type CardValue = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K'

export interface MemoryCard {
  id: string
  suit: CardSuit
  value: CardValue
  isFacedUp: boolean
  isMatched: boolean
}

export interface MemoryGameState {
  score: number
  isRunning: boolean
  isGameOver: boolean
  cards: MemoryCard[]
  gridSize: number // 2x2, 4x4, 6x6
  matchedPairs: number
  totalPairs: number
  timeElapsed: number
  moves: number
  startTime: number
}

export interface MemoryConfig extends GameEngineConfig {
  gridSize?: number // 2=4 cards, 4=16 cards, 6=36 cards
  maxTime?: number // 秒
}

export class MemoryEngine extends BaseGameEngine<MemoryGameState, MemoryConfig> {
  private timerId: NodeJS.Timeout | null = null

  constructor(config: MemoryConfig = {}) {
    super(
      MemoryEngine.createInitialState(config),
      config
    )
  }

  static createInitialState(config: MemoryConfig): MemoryGameState {
    const gridSize = config.gridSize || 4
    const totalPairs = (gridSize * gridSize) / 2

    return {
      score: 0,
      isRunning: false,
      isGameOver: false,
      cards: [],
      gridSize,
      matchedPairs: 0,
      totalPairs,
      timeElapsed: 0,
      moves: 0,
      startTime: 0,
    }
  }

  initialize(config: MemoryConfig = {}): MemoryGameState {
    const gridSize = config.gridSize || 4
    const totalPairs = (gridSize * gridSize) / 2

    // 建立並洗牌卡片
    const cards = MemoryEngine.createShuffledCards(gridSize, totalPairs)

    this.state = {
      score: 0,
      isRunning: true,
      isGameOver: false,
      cards,
      gridSize,
      matchedPairs: 0,
      totalPairs,
      timeElapsed: 0,
      moves: 0,
      startTime: Date.now(),
    }

    // 開始計時器
    this.timerId = setInterval(() => {
      this.update(1000, {})
    }, 1000)

    return this.state
  }

  private static createShuffledCards(gridSize: number, totalPairs: number): MemoryCard[] {
    const suits: CardSuit[] = ['♠', '♥', '♦', '♣']
    const values: CardValue[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']

    const cards: MemoryCard[] = []
    const pairCards: MemoryCard[] = []

    // 建立配對卡片
    for (let i = 0; i < totalPairs; i++) {
      const suit = suits[i % suits.length]
      const value = values[i % values.length]

      // 兩張相同的卡
      const card1: MemoryCard = {
        id: `card-${i}-0`,
        suit,
        value,
        isFacedUp: false,
        isMatched: false,
      }
      const card2: MemoryCard = {
        id: `card-${i}-1`,
        suit,
        value,
        isFacedUp: false,
        isMatched: false,
      }

      pairCards.push(card1, card2)
    }

    // 洗牌 (Fisher-Yates)
    for (let i = pairCards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[pairCards[i], pairCards[j]] = [pairCards[j], pairCards[i]]
    }

    return pairCards
  }

  update(deltaTime: number, input: unknown = {}): MemoryGameState {
    if (!this.state.isRunning || this.state.isGameOver) {
      return this.state
    }

    // 更新時間
    this.state.timeElapsed = Date.now() - this.state.startTime

    // 檢查時間限制
    if (this.config.maxTime && this.state.timeElapsed >= this.config.maxTime * 1000) {
      this.state.isRunning = false
      this.state.isGameOver = true
    }

    this.emit()
    return this.state
  }

  /**
   * 翻開卡片
   */
  flipCard(cardId: string): void {
    if (!this.state.isRunning || this.state.isGameOver) return

    const cardIndex = this.state.cards.findIndex(c => c.id === cardId)
    if (cardIndex === -1) return

    const card = this.state.cards[cardIndex]
    if (card.isFacedUp || card.isMatched) return

    // 翻開卡片
    this.state.cards[cardIndex].isFacedUp = true
    this.emit()

    // 檢查是否已有兩張卡片翻開
    const facedUpCards = this.state.cards.filter(c => c.isFacedUp && !c.isMatched)

    if (facedUpCards.length === 2) {
      this.state.moves++

      // 檢查是否匹配
      const isMatch = facedUpCards[0].suit === facedUpCards[1].suit &&
                      facedUpCards[0].value === facedUpCards[1].value

      if (isMatch) {
        // 匹配成功
        facedUpCards.forEach(c => {
          this.state.cards[
            this.state.cards.findIndex(card => card.id === c.id)
          ].isMatched = true
        })

        this.state.matchedPairs++
        this.state.score += 100

        // 檢查是否完成
        if (this.state.matchedPairs >= this.state.totalPairs) {
          this.state.isGameOver = true
          this.state.isRunning = false
          this.state.score += this.state.totalPairs * 50 - this.state.moves * 10 // 時間 & 步數獎勵
        }
      } else {
        // 失敗 - 閃爍後關閉
        setTimeout(() => {
          facedUpCards.forEach(c => {
            this.state.cards[
              this.state.cards.findIndex(card => card.id === c.id)
            ].isFacedUp = false
          })
          this.emit()
        }, 1000)
      }
    }

    this.emit()
  }

  getResult(): MemoryGameState {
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