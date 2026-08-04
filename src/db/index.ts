import { createContext } from 'react'
import type { Transaction, Category, MonthlyStats, CategoryStats, MonthlyTrendItem } from '../types'

// 模拟 API（当 Electron 不可用时使用，方便在浏览器中开发调试）

const mockCategories: Category[] = [
  { id: 1, name: '餐饮', icon: '🍔', type: 'expense', is_default: 1 },
  { id: 2, name: '交通', icon: '🚌', type: 'expense', is_default: 1 },
  { id: 3, name: '购物', icon: '🛒', type: 'expense', is_default: 1 },
  { id: 4, name: '娱乐', icon: '🎮', type: 'expense', is_default: 1 },
  { id: 5, name: '居住', icon: '🏠', type: 'expense', is_default: 1 },
  { id: 6, name: '通讯', icon: '📱', type: 'expense', is_default: 1 },
  { id: 7, name: '医疗', icon: '💊', type: 'expense', is_default: 1 },
  { id: 8, name: '教育', icon: '📚', type: 'expense', is_default: 1 },
  { id: 9, name: '人情', icon: '🎁', type: 'expense', is_default: 1 },
  { id: 10, name: '其他', icon: '📦', type: 'expense', is_default: 1 },
  { id: 11, name: '工资', icon: '💰', type: 'income', is_default: 1 },
  { id: 12, name: '奖金', icon: '🎯', type: 'income', is_default: 1 },
  { id: 13, name: '兼职', icon: '💻', type: 'income', is_default: 1 },
  { id: 14, name: '理财', icon: '📈', type: 'income', is_default: 1 },
  { id: 15, name: '退款', icon: '↩️', type: 'income', is_default: 1 },
  { id: 16, name: '其他', icon: '📦', type: 'income', is_default: 1 }
]

// 检查是否在 Electron 环境中
const isElectron = () => typeof window !== 'undefined' && window.electronAPI !== undefined

export const db = {
  async getTransactions(month: string): Promise<Transaction[]> {
    if (isElectron()) return window.electronAPI.getTransactions(month)
    // 浏览器 fallback：从 localStorage 读取
    const data = localStorage.getItem(`transactions_${month}`)
    return data ? JSON.parse(data) : []
  },

  async addTransaction(data: {
    type: string
    amount: number
    category_id: number
    date: string
    note: string
  }): Promise<number> {
    if (isElectron()) return window.electronAPI.addTransaction(data)
    // 浏览器 fallback
    const month = data.date.substring(0, 7)
    const records = await this.getTransactions(month)
    const cat = mockCategories.find(c => c.id === data.category_id)
    const newRecord: Transaction = {
      id: Date.now(),
      type: data.type as 'expense' | 'income',
      amount: data.amount,
      category_id: data.category_id,
      date: data.date,
      note: data.note,
      created_at: new Date().toISOString(),
      category_name: cat?.name || '',
      category_icon: cat?.icon || ''
    }
    records.unshift(newRecord)
    localStorage.setItem(`transactions_${month}`, JSON.stringify(records))
    return newRecord.id
  },

  async deleteTransaction(id: number): Promise<void> {
    if (isElectron()) return window.electronAPI.deleteTransaction(id)
    // 浏览器 fallback：遍历所有月份
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key?.startsWith('transactions_')) {
        const records: Transaction[] = JSON.parse(localStorage.getItem(key) || '[]')
        const filtered = records.filter(r => r.id !== id)
        if (filtered.length !== records.length) {
          localStorage.setItem(key, JSON.stringify(filtered))
          return
        }
      }
    }
  },

  async updateTransaction(id: number, data: Partial<Transaction>): Promise<void> {
    if (isElectron()) return window.electronAPI.updateTransaction(id, data)
    // 浏览器 fallback
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key?.startsWith('transactions_')) {
        const records: Transaction[] = JSON.parse(localStorage.getItem(key) || '[]')
        const idx = records.findIndex(r => r.id === id)
        if (idx !== -1) {
          records[idx] = { ...records[idx], ...data }
          localStorage.setItem(key, JSON.stringify(records))
          return
        }
      }
    }
  },

  async getCategories(type?: string): Promise<Category[]> {
    if (isElectron()) return window.electronAPI.getCategories(type)
    const saved = localStorage.getItem('categories')
    let cats: Category[] = saved ? JSON.parse(saved) : mockCategories
    return type ? cats.filter(c => c.type === type) : cats
  },

  async addCategory(data: { name: string; icon: string; type: string }): Promise<number> {
    if (isElectron()) return window.electronAPI.addCategory(data)
    const cats = await this.getCategories()
    const newId = Math.max(0, ...cats.map(c => c.id)) + 1
    cats.push({ id: newId, ...data, is_default: 0 })
    localStorage.setItem('categories', JSON.stringify(cats))
    return newId
  },

  async deleteCategory(id: number): Promise<void> {
    if (isElectron()) return window.electronAPI.deleteCategory(id)
    const cats = await this.getCategories()
    const filtered = cats.filter(c => c.id !== id)
    localStorage.setItem('categories', JSON.stringify(filtered))
  },

  async updateCategory(id: number, data: { name?: string; icon?: string }): Promise<void> {
    if (isElectron()) return window.electronAPI.updateCategory(id, data)
    const cats = await this.getCategories()
    const idx = cats.findIndex(c => c.id === id)
    if (idx !== -1) {
      cats[idx] = { ...cats[idx], ...data }
      localStorage.setItem('categories', JSON.stringify(cats))
    }
  },

  async getMonthlyStats(month: string): Promise<MonthlyStats> {
    if (isElectron()) return window.electronAPI.getMonthlyStats(month)
    const records = await this.getTransactions(month)
    let expense = 0, income = 0
    for (const r of records) {
      if (r.type === 'expense') expense += r.amount
      else income += r.amount
    }
    return { expense, income, balance: income - expense }
  },

  async getCategoryStats(month: string, type: string): Promise<CategoryStats[]> {
    if (isElectron()) return window.electronAPI.getCategoryStats(month, type)
    const records = await this.getTransactions(month)
    const cats = await this.getCategories(type)
    return cats.map(c => ({
      id: c.id,
      name: c.name,
      icon: c.icon,
      total: records
        .filter(r => r.category_id === c.id && r.type === type)
        .reduce((sum, r) => sum + r.amount, 0)
    })).filter(c => c.total > 0)
      .sort((a, b) => b.total - a.total)
  },

  async getMonthlyTrend(months: number): Promise<MonthlyTrendItem[]> {
    if (isElectron()) return window.electronAPI.getMonthlyTrend(months)
    const result: MonthlyTrendItem[] = []
    const now = new Date()
    for (let i = months - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const month = d.toISOString().substring(0, 7)
      const stats = await this.getMonthlyStats(month)
      result.push({ month, expense: stats.expense, income: stats.income })
    }
    return result
  }
}
