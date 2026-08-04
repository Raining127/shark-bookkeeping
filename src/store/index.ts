import { create } from 'zustand'
import { db } from '../db'
import type { Category, MonthlyStats, Transaction } from '../types'
import dayjs from 'dayjs'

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
  }
}))
