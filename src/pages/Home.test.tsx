import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import Home from './Home'
import { useAppStore } from '../store'

// Mock useNavigate
const mockNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return { ...actual, useNavigate: () => mockNavigate }
})

// Mock db
vi.mock('../db', () => ({ db: { getTransactions: vi.fn() } }))
import { db } from '../db'

describe('Home 页面', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useAppStore.setState({
      currentMonth: '2026-08',
      monthlyStats: { expense: 0, income: 0, balance: 0 }
    })
    vi.mocked(db.getTransactions).mockResolvedValue([])
  })

  // ==================== 页面渲染 ====================

  describe('页面渲染', () => {
    it('应该渲染月份标题（格式化为 YYYY年M月）', () => {
      render(<MemoryRouter><Home /></MemoryRouter>)
      expect(screen.getByText(/2026年8月/)).toBeInTheDocument()
    })

    it('应该渲染三张统计卡片', () => {
      render(<MemoryRouter><Home /></MemoryRouter>)
      expect(screen.getByText('本月支出')).toBeInTheDocument()
      expect(screen.getByText('本月收入')).toBeInTheDocument()
      expect(screen.getByText('本月结余')).toBeInTheDocument()
    })

    it('应该渲染"记一笔"快捷按钮', () => {
      render(<MemoryRouter><Home /></MemoryRouter>)
      expect(screen.getByRole('button', { name: /记一笔/ })).toBeInTheDocument()
    })

    it('1 月应该去掉前导零（显示 "1月" 而非 "01月"）', () => {
      useAppStore.setState({ currentMonth: '2026-01' })
      render(<MemoryRouter><Home /></MemoryRouter>)
      expect(screen.getByText(/2026年1月/)).toBeInTheDocument()
    })
  })

  // ==================== 空记录状态 ====================

  describe('空记录状态', () => {
    it('应该在无记录时显示空状态提示', async () => {
      vi.mocked(db.getTransactions).mockResolvedValue([])
      render(<MemoryRouter><Home /></MemoryRouter>)
      expect(await screen.findByText(/还没有记录/)).toBeInTheDocument()
    })
  })

  // ==================== 有交易记录 ====================

  describe('有交易记录时', () => {
    const mockRecords = [
      {
        id: 1, type: 'expense' as const, amount: 32.50, category_id: 1,
        date: '2026-08-06', note: '午餐', created_at: '2026-08-06T12:00:00',
        category_name: '餐饮', category_icon: '🍔'
      },
      {
        id: 2, type: 'income' as const, amount: 5000, category_id: 11,
        date: '2026-08-01', note: '', created_at: '2026-08-01T09:00:00',
        category_name: '工资', category_icon: '💰'
      }
    ]

    it('应该渲染最近的交易记录（分类名 + 金额）', async () => {
      vi.mocked(db.getTransactions).mockResolvedValue(mockRecords)
      render(<MemoryRouter><Home /></MemoryRouter>)

      expect(await screen.findByText('餐饮')).toBeInTheDocument()
      expect(screen.getByText('工资')).toBeInTheDocument()
      expect(screen.getByText('-¥32.50')).toBeInTheDocument()
      expect(screen.getByText('+¥5000.00')).toBeInTheDocument()
    })

    it('应该显示备注信息', async () => {
      vi.mocked(db.getTransactions).mockResolvedValue(mockRecords)
      render(<MemoryRouter><Home /></MemoryRouter>)
      expect(await screen.findByText('午餐')).toBeInTheDocument()
    })

    it('没有备注的记录不显示多余元素', async () => {
      vi.mocked(db.getTransactions).mockResolvedValue(mockRecords)
      render(<MemoryRouter><Home /></MemoryRouter>)
      await screen.findByText('餐饮')
      // 工资记录没有 note，不应出现空的备注行
      // （代码中 r.note && <div>... 确保空 note 不渲染）
      const noteElements = screen.getAllByText('午餐')
      expect(noteElements).toHaveLength(1)
    })

    it('应该只显示最近 5 条记录', async () => {
      const manyRecords = Array.from({ length: 10 }, (_, i) => ({
        id: 200 + i, type: 'expense' as const, amount: 10 + i,
        category_id: 1, date: '2026-08-07', note: '',
        created_at: `2026-08-07T${10 + i}:00:00`,
        category_name: '餐饮', category_icon: '🍔'
      }))
      vi.mocked(db.getTransactions).mockResolvedValue(manyRecords)
      render(<MemoryRouter><Home /></MemoryRouter>)
      await screen.findByText('查看全部')

      // 应该恰好 5 条金额显示（每条记录一个金额）
      const amounts = screen.getAllByText(/-¥\d+\.\d{2}/)
      expect(amounts).toHaveLength(5)
    })
  })

  // ==================== 统计卡片数据 ====================

  describe('统计卡片', () => {
    it('应该正确显示本月支出、收入和结余金额', () => {
      useAppStore.setState({
        monthlyStats: { expense: 1500.50, income: 8000, balance: 6499.50 }
      })
      render(<MemoryRouter><Home /></MemoryRouter>)

      expect(screen.getByText('¥1500.50')).toBeInTheDocument()
      expect(screen.getByText('¥8000.00')).toBeInTheDocument()
      expect(screen.getByText('¥6499.50')).toBeInTheDocument()
    })

    it('正数结余应该显示绿色', () => {
      useAppStore.setState({
        monthlyStats: { expense: 100, income: 500, balance: 400 }
      })
      render(<MemoryRouter><Home /></MemoryRouter>)

      const balanceText = screen.getByText('¥400.00')
      expect(balanceText.style.color).toBe('rgb(82, 196, 26)')
    })

    it('负数结余应该显示红色', () => {
      useAppStore.setState({
        monthlyStats: { expense: 500, income: 100, balance: -400 }
      })
      render(<MemoryRouter><Home /></MemoryRouter>)

      const balanceText = screen.getByText('¥-400.00')
      expect(balanceText.style.color).toBe('rgb(255, 77, 79)')
    })

    it('余额为零时应该显示绿色', () => {
      useAppStore.setState({
        monthlyStats: { expense: 500, income: 500, balance: 0 }
      })
      render(<MemoryRouter><Home /></MemoryRouter>)

      const balanceText = screen.getByText('¥0.00')
      expect(balanceText.style.color).toBe('rgb(82, 196, 26)')
    })
  })

  // ==================== 导航交互 ====================

  describe('导航交互', () => {
    it('点击"查看全部"应该跳转到 /records', async () => {
      vi.mocked(db.getTransactions).mockResolvedValue([
        { id: 1, type: 'expense' as const, amount: 50, category_id: 1,
          date: '2026-08-07', note: '', created_at: '2026-08-07T10:00:00',
          category_name: '餐饮', category_icon: '🍔' }
      ])
      render(<MemoryRouter><Home /></MemoryRouter>)

      const btn = await screen.findByText('查看全部')
      await userEvent.click(btn)
      expect(mockNavigate).toHaveBeenCalledWith('/records')
    })

    it('点击"记一笔"应该跳转到 /add', async () => {
      render(<MemoryRouter><Home /></MemoryRouter>)

      const btn = screen.getByRole('button', { name: /记一笔/ })
      await userEvent.click(btn)
      expect(mockNavigate).toHaveBeenCalledWith('/add')
    })
  })
})
