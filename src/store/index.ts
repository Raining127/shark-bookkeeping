import { create } from 'zustand'
import { db } from '../db'
import type { Category, MonthlyStats, Transaction } from '../types'
import dayjs from 'dayjs'

// 安全读取 localStorage（隐私模式等场景可能抛异常）
const safeGetStorage = (key: string): string | null => {
  try { return localStorage.getItem(key) } catch { return null }
}
const safeSetStorage = (key: string, value: string): void => {
  try { localStorage.setItem(key, value) } catch { /* 忽略存储失败 */ }
}

// 初始化主题：优先读 localStorage，其次跟随系统，默认浅色
const getInitialTheme = (): 'light' | 'dark' => {
  const saved = safeGetStorage('themeMode')
  if (saved === 'dark' || saved === 'light') return saved
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) return 'dark'
  return 'light'
}

// 应用主题到 DOM，供 CSS 选择器使用
const applyTheme = (mode: 'light' | 'dark') => {
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', mode)
  }
  safeSetStorage('themeMode', mode)
}

// 首次加载时立即应用（在 store 创建之前）；只读一次避免重复
const initialTheme = getInitialTheme()
applyTheme(initialTheme)

interface AppStore {
  // 当前月份
  currentMonth: string
  setCurrentMonth: (month: string) => void

  // 分类
  categories: Category[]
  loadCategories: () => Promise<void>

  // 交易记录
  transactions: Transaction[]
  loadTransactions: () => Promise<void>

  // 月度统计
  monthlyStats: MonthlyStats
  loadMonthlyStats: () => Promise<void>

  // 刷新所有数据
  refreshAll: () => Promise<void>

  // 主题
  themeMode: 'light' | 'dark'
  toggleTheme: () => void
}

export const useAppStore = create<AppStore>((set, get) => ({
  currentMonth: dayjs().format('YYYY-MM'),

  setCurrentMonth: (month: string) => {
    set({ currentMonth: month })
    // 自动刷新数据
    get().loadTransactions()
    get().loadMonthlyStats()
  },

  categories: [],
  loadCategories: async () => {
    const categories = await db.getCategories()
    set({ categories })
  },

  transactions: [],
  loadTransactions: async () => {
    const month = get().currentMonth
    const transactions = await db.getTransactions(month)
    set({ transactions })
  },

  monthlyStats: { expense: 0, income: 0, balance: 0 },
  loadMonthlyStats: async () => {
    const month = get().currentMonth
    const monthlyStats = await db.getMonthlyStats(month)
    set({ monthlyStats })
  },

  refreshAll: async () => {
    const month = get().currentMonth
    const [categories, transactions, monthlyStats] = await Promise.all([
      db.getCategories(),
      db.getTransactions(month),
      db.getMonthlyStats(month)
    ])
    set({ categories, transactions, monthlyStats })
  },

  // 深色模式
  themeMode: initialTheme,
  toggleTheme: () => {
    const next = get().themeMode === 'light' ? 'dark' : 'light'
    applyTheme(next)
    set({ themeMode: next })
  }
}))
