import { describe, it, expect, vi, beforeEach } from 'vitest'

// Mock dayjs — 固定日期到 2026-08-10，确保测试可重现
vi.mock('dayjs', () => {
  const mockDayjs = () => ({ format: () => '2026-08' })
  mockDayjs['default'] = mockDayjs
  return mockDayjs
})

// Mock db
vi.mock('../db', () => ({
  db: {
    getCategories: vi.fn(),
    getTransactions: vi.fn(),
    getMonthlyStats: vi.fn()
  }
}))

import { useAppStore } from './index'
import { db } from '../db'

describe('useAppStore', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    // 重置到确定的初始状态，绕过模块加载时的 theme 副作用
    useAppStore.setState({
      currentMonth: '2026-08',
      themeMode: 'light',
      categories: [],
      transactions: [],
      monthlyStats: { expense: 0, income: 0, balance: 0 }
    })
    // 默认 Mock 返回空数据
    vi.mocked(db.getCategories).mockResolvedValue([])
    vi.mocked(db.getTransactions).mockResolvedValue([])
    vi.mocked(db.getMonthlyStats).mockResolvedValue({ expense: 0, income: 0, balance: 0 })
  })

  // ==================== 初始状态 ====================

  describe('初始状态', () => {
    it('currentMonth 默认为 2026-08', () => {
      expect(useAppStore.getState().currentMonth).toBe('2026-08')
    })

    it('categories 初始为空数组', () => {
      expect(useAppStore.getState().categories).toEqual([])
    })

    it('monthlyStats 初始为全零', () => {
      expect(useAppStore.getState().monthlyStats).toEqual({
        expense: 0, income: 0, balance: 0
      })
    })
  })

  // ==================== 主题切换 ====================

  describe('toggleTheme', () => {
    it('从 light 切换到 dark', () => {
      useAppStore.setState({ themeMode: 'light' })
      useAppStore.getState().toggleTheme()
      expect(useAppStore.getState().themeMode).toBe('dark')
    })

    it('从 dark 切换到 light', () => {
      useAppStore.setState({ themeMode: 'dark' })
      useAppStore.getState().toggleTheme()
      expect(useAppStore.getState().themeMode).toBe('light')
    })

    it('切换后 DOM 应设置 data-theme 属性', () => {
      useAppStore.setState({ themeMode: 'light' })
      useAppStore.getState().toggleTheme()
      expect(document.documentElement.getAttribute('data-theme')).toBe('dark')

      useAppStore.getState().toggleTheme()
      expect(document.documentElement.getAttribute('data-theme')).toBe('light')
    })
  })

  // ==================== 月份切换 ====================

  describe('setCurrentMonth', () => {
    it('应该更新 currentMonth', () => {
      useAppStore.getState().setCurrentMonth('2026-07')
      expect(useAppStore.getState().currentMonth).toBe('2026-07')
    })

    it('切换月份后应该自动加载交易和统计', () => {
      vi.mocked(db.getTransactions).mockResolvedValue([
        { id: 1, type: 'expense', amount: 100, category_id: 1,
          date: '2026-07-01', note: '', created_at: '',
          category_name: '餐饮', category_icon: '🍔' }
      ])
      vi.mocked(db.getMonthlyStats).mockResolvedValue({
        expense: 100, income: 0, balance: -100
      })

      useAppStore.getState().setCurrentMonth('2026-07')

      expect(db.getTransactions).toHaveBeenCalledWith('2026-07')
      expect(db.getMonthlyStats).toHaveBeenCalledWith('2026-07')
    })
  })

  // ==================== 数据加载 ====================

  describe('loadCategories', () => {
    it('应该从 db 加载分类并存入 store', async () => {
      const mockCategories = [
        { id: 1, name: '餐饮', icon: '🍔', type: 'expense' as const, is_default: 1 },
        { id: 11, name: '工资', icon: '💰', type: 'income' as const, is_default: 1 }
      ]
      vi.mocked(db.getCategories).mockResolvedValue(mockCategories)

      await useAppStore.getState().loadCategories()

      expect(useAppStore.getState().categories).toEqual(mockCategories)
    })
  })

  describe('loadTransactions', () => {
    it('应该按当前月份从 db 加载交易', async () => {
      useAppStore.setState({ currentMonth: '2026-08' })
      const mockTxs = [
        { id: 1, type: 'expense' as const, amount: 50, category_id: 1,
          date: '2026-08-05', note: '', created_at: '',
          category_name: '餐饮', category_icon: '🍔' }
      ]
      vi.mocked(db.getTransactions).mockResolvedValue(mockTxs)

      await useAppStore.getState().loadTransactions()

      expect(db.getTransactions).toHaveBeenCalledWith('2026-08')
      expect(useAppStore.getState().transactions).toEqual(mockTxs)
    })
  })

  describe('loadMonthlyStats', () => {
    it('应该按当前月份从 db 加载统计数据', async () => {
      useAppStore.setState({ currentMonth: '2026-08' })
      vi.mocked(db.getMonthlyStats).mockResolvedValue({
        expense: 500, income: 2000, balance: 1500
      })

      await useAppStore.getState().loadMonthlyStats()

      expect(db.getMonthlyStats).toHaveBeenCalledWith('2026-08')
      expect(useAppStore.getState().monthlyStats).toEqual({
        expense: 500, income: 2000, balance: 1500
      })
    })
  })

  // ==================== 刷新全部 ====================

  describe('refreshAll', () => {
    it('应该并行加载分类、交易和统计', async () => {
      useAppStore.setState({ currentMonth: '2026-08' })
      const cats = [{ id: 1, name: '餐饮', icon: '🍔', type: 'expense' as const, is_default: 1 }]
      const txs = [{ id: 10, type: 'income' as const, amount: 999, category_id: 11,
        date: '2026-08-10', note: '奖金', created_at: '',
        category_name: '奖金', category_icon: '🎯' }]
      const stats = { expense: 100, income: 1099, balance: 999 }

      vi.mocked(db.getCategories).mockResolvedValue(cats)
      vi.mocked(db.getTransactions).mockResolvedValue(txs)
      vi.mocked(db.getMonthlyStats).mockResolvedValue(stats)

      await useAppStore.getState().refreshAll()

      expect(db.getCategories).toHaveBeenCalled()
      expect(db.getTransactions).toHaveBeenCalledWith('2026-08')
      expect(db.getMonthlyStats).toHaveBeenCalledWith('2026-08')

      const state = useAppStore.getState()
      expect(state.categories).toEqual(cats)
      expect(state.transactions).toEqual(txs)
      expect(state.monthlyStats).toEqual(stats)
    })
  })
})
