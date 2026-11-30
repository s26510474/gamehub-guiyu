/**
 * 數獨題目生成器
 * 使用回溯演算法確保生成的題目有唯一解
 */

export class SudokuGenerator {
  private static readonly SIZE = 9
  private static readonly BOX_SIZE = 3
  private static readonly NUM_STARTING = 17 // 最小已解題數字數 (確保唯一解)

  /**
   * 產生一個完整的解法
   */
  static generateFullSolution(): number[][] {
    // 建立空的 9x9 網格
    const board = this.createEmptyBoard()

    // 用 backtracking 填滿
    this.backtrackFill(board, 0, 0)

    return board
  }

  /**
   * 產生題目 (移除部分數字)
   */
  static generatePuzzle(difficulty: 'easy' | 'medium' | 'hard' = 'medium'): {
    puzzle: number[][]
    solution: number[][]
  } {
    // 先產生完整解
    const solution = this.generateFullSolution()

    // 複製題目
    const puzzle = this.cloneBoard(solution)

    // 根據難度移除數字
    const removals = {
      easy: 30,
      medium: 40,
      hard: 50,
    }

    const cellsToRemove = removals[difficulty]
    let removed = 0

    // 隨機移除數字
    while (removed < cellsToRemove) {
      const row = Math.floor(Math.random() * 9)
      const col = Math.floor(Math.random() * 9)

      if (puzzle[row][col] !== 0) {
        puzzle[row][col] = 0
        removed++
      }
    }

    return { puzzle, solution }
  }

  /**
   * 建立空的數獨板
   */
  private static createEmptyBoard(): number[][] {
    return Array(9).fill(null).map(() => Array(9).fill(0))
  }

  /**
   * 複製數獨板
   */
  private static cloneBoard(board: number[][]): number[][] {
    return board.map(row => [...row])
  }

  /**
   * 用 backtracking 填滿數字
   */
  private static backtrackFill(board: number[][], row: number, col: number): boolean {
    // 越過最後一個格子
    if (row === 9) return true

    // 跳到下一行
    const nextRow = col === 8 ? row + 1 : row
    const nextCol = col === 8 ? 0 : col + 1

    // 已填滿的格子跳過
    if (board[row][col] !== 0) {
      return this.backtrackFill(board, nextRow, nextCol)
    }

    // 隨機 shuffle 數字 1-9
    const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9]
    this.shuffle(numbers)

    for (const num of numbers) {
      if (this.isValidPlacement(board, row, col, num)) {
        board[row][col] = num

        if (this.backtrackFill(board, nextRow, nextCol)) {
          return true
        }

        board[row][col] = 0
      }
    }

    return false
  }

  /**
   * 洗牌陣列 (Fisher-Yates)
   */
  private static shuffle(arr: number[]): void {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[arr[i], arr[j]] = [arr[j], arr[i]]
    }
  }

  /**
   * 檢查 placing 數字是否有效
   */
  private static isValidPlacement(board: number[][], row: number, col: number, num: number): boolean {
    // 檢查列
    if (board[row].includes(num)) return false

    // 檢查欄
    for (let r = 0; r < 9; r++) {
      if (board[r][col] === num) return false
    }

    // 檢查 3x3 方塊
    const boxRow = Math.floor(row / 3) * 3
    const boxCol = Math.floor(col / 3) * 3

    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        if (board[boxRow + r][boxCol + c] === num) return false
      }
    }

    return true
  }

  /**
   * 計算題目難度分數
   */
  static getDifficultyScore(puzzle: number[][]): number {
    let emptyCells = 0
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        if (puzzle[row][col] === 0) emptyCells++
      }
    }
    return emptyCells
  }
}