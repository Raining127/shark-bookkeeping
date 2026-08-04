import { contextBridge, ipcRenderer } from 'electron'

// 通过 contextBridge 暴露安全的 API 给渲染进程
contextBridge.exposeInMainWorld('electronAPI', {
  // ===== 交易记录 =====
  getTransactions: (month: string) => ipcRenderer.invoke('db:getTransactions', month),
  addTransaction: (data: {
    type: string
    amount: number
    category_id: number
    date: string
    note: string
  }) => ipcRenderer.invoke('db:addTransaction', data),
  deleteTransaction: (id: number) => ipcRenderer.invoke('db:deleteTransaction', id),
  updateTransaction: (id: number, data: {
    type?: string
    amount?: number
    category_id?: number
    date?: string
    note?: string
  }) => ipcRenderer.invoke('db:updateTransaction', id, data),

  // ===== 分类 =====
  getCategories: (type?: string) => ipcRenderer.invoke('db:getCategories', type),
  addCategory: (data: { name: string; icon: string; type: string }) =>
    ipcRenderer.invoke('db:addCategory', data),
  deleteCategory: (id: number) => ipcRenderer.invoke('db:deleteCategory', id),
  updateCategory: (id: number, data: { name?: string; icon?: string }) =>
    ipcRenderer.invoke('db:updateCategory', id, data),

  // ===== 统计 =====
  getMonthlyStats: (month: string) => ipcRenderer.invoke('db:getMonthlyStats', month),
  getCategoryStats: (month: string, type: string) =>
    ipcRenderer.invoke('db:getCategoryStats', month, type),
  getMonthlyTrend: (months: number) => ipcRenderer.invoke('db:getMonthlyTrend', months)
})
