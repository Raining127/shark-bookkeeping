/// <reference types="vite/client" />

interface ElectronAPI {
  getTransactions: (month: string) => Promise<any[]>
  addTransaction: (data: {
    type: string
    amount: number
    category_id: number
    date: string
    note: string
  }) => Promise<number>
  deleteTransaction: (id: number) => Promise<any>
  updateTransaction: (id: number, data: {
    type?: string
    amount?: number
    category_id?: number
    date?: string
    note?: string
  }) => Promise<any>
  getCategories: (type?: string) => Promise<any[]>
  addCategory: (data: { name: string; icon: string; type: string }) => Promise<number>
  deleteCategory: (id: number) => Promise<any>
  updateCategory: (id: number, data: { name?: string; icon?: string }) => Promise<any>
  getMonthlyStats: (month: string) => Promise<any>
  getCategoryStats: (month: string, type: string) => Promise<any[]>
  getMonthlyTrend: (months: number) => Promise<any[]>
}

declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}
