import { app, BrowserWindow, ipcMain } from 'electron'
import path from 'path'
import { initDatabase, getTransactions, addTransaction, deleteTransaction, updateTransaction, getCategories, addCategory, deleteCategory, updateCategory, getMonthlyStats, getCategoryStats, getMonthlyTrend } from './database'

let mainWindow: BrowserWindow | null = null

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    title: '鲨鱼记账',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL)
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }
}

// ========== 数据库相关 IPC ==========

function setupIPC() {
  // 获取交易记录
  ipcMain.handle('db:getTransactions', (_event, month: string) => {
    return getTransactions(month)
  })

  // 添加交易记录
  ipcMain.handle('db:addTransaction', (_event, data: {
    type: string
    amount: number
    category_id: number
    date: string
    note: string
  }) => {
    return addTransaction(data)
  })

  // 删除交易记录
  ipcMain.handle('db:deleteTransaction', (_event, id: number) => {
    return deleteTransaction(id)
  })

  // 更新交易记录
  ipcMain.handle('db:updateTransaction', (_event, id: number, data: {
    type?: string
    amount?: number
    category_id?: number
    date?: string
    note?: string
  }) => {
    return updateTransaction(id, data)
  })

  // 获取分类列表
  ipcMain.handle('db:getCategories', (_event, type?: string) => {
    return getCategories(type)
  })

  // 添加分类
  ipcMain.handle('db:addCategory', (_event, data: {
    name: string
    icon: string
    type: string
  }) => {
    return addCategory(data)
  })

  // 删除分类
  ipcMain.handle('db:deleteCategory', (_event, id: number) => {
    return deleteCategory(id)
  })

  // 更新分类
  ipcMain.handle('db:updateCategory', (_event, id: number, data: {
    name?: string
    icon?: string
  }) => {
    return updateCategory(id, data)
  })

  // 月度统计
  ipcMain.handle('db:getMonthlyStats', (_event, month: string) => {
    return getMonthlyStats(month)
  })

  // 分类统计
  ipcMain.handle('db:getCategoryStats', (_event, month: string, type: string) => {
    return getCategoryStats(month, type)
  })

  // 月度趋势
  ipcMain.handle('db:getMonthlyTrend', (_event, months: number) => {
    return getMonthlyTrend(months)
  })
}

app.whenReady().then(() => {
  initDatabase()
  setupIPC()
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
