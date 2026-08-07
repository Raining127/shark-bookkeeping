import { useState, useCallback, useEffect } from 'react'
import { Card, Button, Select, theme } from 'antd'
import { ReloadOutlined } from '@ant-design/icons'

// 难度配置
const DIFFICULTIES = {
  beginner: { rows: 9, cols: 9, mines: 10, label: '初级 9×9' },
  intermediate: { rows: 16, cols: 16, mines: 40, label: '中级 16×16' },
  expert: { rows: 16, cols: 30, mines: 99, label: '高级 16×30' }
} as const

type Difficulty = keyof typeof DIFFICULTIES

// 难度选项（避免每次 render 重建数组）
const DIFFICULTY_OPTIONS = Object.entries(DIFFICULTIES).map(([k, v]) => ({
  value: k, label: v.label
}))

interface Cell {
  isMine: boolean
  isRevealed: boolean
  isFlagged: boolean
  adjacentMines: number
}

// 相邻 8 个方向
const DIRECTIONS = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1],           [0, 1],
  [1, -1],  [1, 0],  [1, 1]
]

// 深拷贝棋盘
const cloneBoard = (board: Cell[][]): Cell[][] =>
  board.map(r => r.map(c => ({ ...c })))

export default function Minesweeper() {
  const [difficulty, setDifficulty] = useState<Difficulty>('beginner')
  const config = DIFFICULTIES[difficulty]
  const [board, setBoard] = useState<Cell[][]>([])
  const [gameOver, setGameOver] = useState(false)
  const [gameWon, setGameWon] = useState(false)
  const [mineCount, setMineCount] = useState(DIFFICULTIES.beginner.mines)
  const [started, setStarted] = useState(false)
  const [timer, setTimer] = useState(0)
  const { token } = theme.useToken()

  // 初始化空棋盘
  const initBoard = useCallback(() => {
    const newBoard: Cell[][] = Array.from({ length: config.rows }, () =>
      Array.from({ length: config.cols }, () => ({
        isMine: false,
        isRevealed: false,
        isFlagged: false,
        adjacentMines: 0
      }))
    )
    setBoard(newBoard)
    setGameOver(false)
    setGameWon(false)
    setMineCount(config.mines)
    setStarted(false)
    setTimer(0)
  }, [config.rows, config.cols, config.mines])

  // 难度切换时重置棋盘
  useEffect(() => {
    initBoard()
  }, [difficulty, initBoard])

  // 定时器
  useEffect(() => {
    if (!started || gameOver || gameWon) return
    const id = setInterval(() => setTimer(t => t + 1), 1000)
    return () => clearInterval(id)
  }, [started, gameOver, gameWon])

  // 布雷（首次点击后，保证点击位置及其周围不是雷）
  const placeMines = (srcBoard: Cell[][], safeRow: number, safeCol: number): Cell[][] => {
    const { rows, cols, mines } = config
    const newBoard = cloneBoard(srcBoard)

    // 安全区域（点击位置 + 周围 8 格）
    const safeZone = new Set<string>()
    safeZone.add(`${safeRow},${safeCol}`)
    for (const [dr, dc] of DIRECTIONS) {
      const r = safeRow + dr, c = safeCol + dc
      if (r >= 0 && r < rows && c >= 0 && c < cols) {
        safeZone.add(`${r},${c}`)
      }
    }

    // 随机布雷
    let placed = 0
    while (placed < mines) {
      const r = Math.floor(Math.random() * rows)
      const c = Math.floor(Math.random() * cols)
      if (!newBoard[r][c].isMine && !safeZone.has(`${r},${c}`)) {
        newBoard[r][c].isMine = true
        placed++
      }
    }

    // 计算每格相邻雷数
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (newBoard[r][c].isMine) continue
        let count = 0
        for (const [dr, dc] of DIRECTIONS) {
          const nr = r + dr, nc = c + dc
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && newBoard[nr][nc].isMine) {
            count++
          }
        }
        newBoard[r][c].adjacentMines = count
      }
    }

    return newBoard
  }

  // 翻开格子
  const revealCell = (srcBoard: Cell[][], row: number, col: number): Cell[][] => {
    const rows = srcBoard.length
    const cols = rows > 0 ? srcBoard[0].length : 0
    const newBoard = cloneBoard(srcBoard)
    const stack: [number, number][] = [[row, col]]
    const visited = new Set<string>()

    while (stack.length > 0) {
      const [r, c] = stack.pop()!
      const key = `${r},${c}`
      if (visited.has(key)) continue
      visited.add(key)

      const cell = newBoard[r][c]
      if (!cell || cell.isFlagged || cell.isRevealed) continue

      cell.isRevealed = true

      // 空白格自动展开
      if (cell.adjacentMines === 0 && !cell.isMine) {
        for (const [dr, dc] of DIRECTIONS) {
          const nr = r + dr, nc = c + dc
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
            stack.push([nr, nc])
          }
        }
      }
    }

    return newBoard
  }

  // 检查胜利 — 使用 board 实际尺寸，避免 config/board 不同步
  const checkWin = (srcBoard: Cell[][]): boolean => {
    for (let r = 0; r < srcBoard.length; r++) {
      for (let c = 0; c < srcBoard[r].length; c++) {
        const cell = srcBoard[r][c]
        if (!cell.isMine && !cell.isRevealed) return false
      }
    }
    return true
  }

  // 点击格子
  const handleClick = (row: number, col: number) => {
    if (gameOver || gameWon) return
    // 防止 config 与 board 尺寸不同步时越界访问
    const cell = board[row]?.[col]
    if (!cell || cell.isFlagged || cell.isRevealed) return

    let newBoard = board

    // 首次点击：布雷
    if (!started) {
      setStarted(true)
      newBoard = placeMines(board, row, col)
    }

    // 踩雷
    if (newBoard[row][col].isMine) {
      // 翻开所有雷（placeMines 已返回克隆版，直接修改即可）
      for (let r = 0; r < newBoard.length; r++) {
        for (let c = 0; c < newBoard[r].length; c++) {
          if (newBoard[r][c].isMine) {
            newBoard[r][c].isRevealed = true
          }
        }
      }
      setBoard(newBoard)
      setGameOver(true)
      return
    }

    newBoard = revealCell(newBoard, row, col)
    setBoard(newBoard)

    if (checkWin(newBoard)) {
      setGameWon(true)
    }
  }

  // 右键标旗
  const handleRightClick = (e: React.MouseEvent, row: number, col: number) => {
    e.preventDefault()
    if (gameOver || gameWon) return
    const cell = board[row]?.[col]
    if (!cell || cell.isRevealed) return

    const newBoard = cloneBoard(board)
    const target = newBoard[row][col]
    target.isFlagged = !target.isFlagged
    setBoard(newBoard)
    setMineCount(prev => target.isFlagged ? prev - 1 : prev + 1)
  }

  // 渲染单个格子 — 用 CSS 变量适配深色模式
  const renderCell = (cell: Cell) => {
    if (cell.isRevealed) {
      if (cell.isMine) return '💣'
      if (cell.adjacentMines === 0) return ''
      return (
        <span style={{
          color: `var(--mine-${cell.adjacentMines})`,
          fontWeight: 700
        }}>
          {cell.adjacentMines}
        </span>
      )
    }
    if (cell.isFlagged) return '🚩'
    return ''
  }

  const cellSize = difficulty === 'expert' ? 32 : 36

  return (
    <div style={{ maxWidth: difficulty === 'expert' ? 1100 : 700 }}>
      <h2 style={{ marginBottom: 16, fontSize: 22 }}>💣 扫雷</h2>

      <Card bordered={false} style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <Select
            value={difficulty}
            onChange={v => setDifficulty(v)}
            style={{ width: 150 }}
            options={DIFFICULTY_OPTIONS}
          />
          <Button icon={<ReloadOutlined />} onClick={initBoard}>新游戏</Button>
          <span style={{ fontSize: 18, fontWeight: 600, minWidth: 60 }}>
            🚩 {mineCount}
          </span>
          <span style={{ fontSize: 18, fontWeight: 600, minWidth: 70 }}>
            ⏱ {timer}s
          </span>
        </div>
      </Card>

      <Card bordered={false}>
        <div className="minesweeper-board" style={{
          display: 'inline-block',
          border: `3px solid ${token.colorBorderSecondary}`,
          borderRadius: 4,
          background: token.colorBgContainer,
          lineHeight: 0
        }}>
          {board.map((row, ri) => (
            <div key={ri} style={{ display: 'flex' }}>
              {row.map((cell, ci) => (
                <div
                  key={ci}
                  onClick={() => handleClick(ri, ci)}
                  onContextMenu={e => handleRightClick(e, ri, ci)}
                  className={`minesweeper-cell ${cell.isRevealed ? 'revealed' : ''}`}
                  style={{
                    width: cellSize,
                    height: cellSize,
                    lineHeight: `${cellSize}px`
                  }}
                >
                  {renderCell(cell)}
                </div>
              ))}
            </div>
          ))}
        </div>
      </Card>

      {/* 游戏结束弹窗 — 使用 CSS 类名适配深色模式 */}
      {gameOver && (
        <div style={{ marginTop: 16, textAlign: 'center' }}>
          <span className="amount-expense" style={{ fontSize: 20 }}>
            💥 踩雷了！点击「新游戏」再来一局
          </span>
        </div>
      )}
      {gameWon && (
        <div style={{ marginTop: 16, textAlign: 'center' }}>
          <span className="amount-income" style={{ fontSize: 20 }}>
            🎉 恭喜通关！用时 {timer} 秒
          </span>
        </div>
      )}
    </div>
  )
}
