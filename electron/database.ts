import Database from 'better-sqlite3'
import path from 'path'
import { app } from 'electron'

let db: Database.Database

// 预设分类数据
const DEFAULT_EXPENSE_CATEGORIES = [
  { name: '餐饮', icon: '🍔', type: 'expense' },
  { name: '交通', icon: '🚌', type: 'expense' },
  { name: '购物', icon: '🛒', type: 'expense' },
  { name: '娱乐', icon: '🎮', type: 'expense' },
  { name: '居住', icon: '🏠', type: 'expense' },
  { name: '通讯', icon: '📱', type: 'expense' },
  { name: '医疗', icon: '💊', type: 'expense' },
  { name: '教育', icon: '📚', type: 'expense' },
  { name: '人情', icon: '🎁', type: 'expense' },
  { name: '其他', icon: '📦', type: 'expense' }
]

const DEFAULT_INCOME_CATEGORIES = [
  { name: '工资', icon: '💰', type: 'income' },
  { name: '奖金', icon: '🎯', type: 'income' },
  { name: '兼职', icon: '💻', type: 'income' },
  { name: '理财', icon: '📈', type: 'income' },
  { name: '退款', icon: '↩️', type: 'income' },
  { name: '其他', icon: '📦', type: 'income' }
]

export function initDatabase(): void {
  const dbPath = path.join(app.getPath('userData'), 'shark-bookkeeping.db')
  db = new Database(dbPath)

  // 启用 WAL 模式提升性能
  db.pragma('journal_mode = WAL')

  // 创建表
  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      icon TEXT NOT NULL,
      type TEXT NOT NULL,
      is_default INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL,
      amount REAL NOT NULL,
      category_id INTEGER NOT NULL,
      date TEXT NOT NULL,
      note TEXT DEFAULT '',
      created_at TEXT NOT NULL,
      FOREIGN KEY (category_id) REFERENCES categories(id)
    );
  `)

  // 插入预设分类（如果表为空）
  const count = db.prepare('SELECT COUNT(*) as count FROM categories').get() as { count: number }
  if (count.count === 0) {
    const insertCategory = db.prepare(
      'INSERT INTO categories (name, icon, type, is_default) VALUES (@name, @icon, @type, 1)'
    )

    const insertAll = db.transaction(() => {
      for (const cat of DEFAULT_EXPENSE_CATEGORIES) {
        insertCategory.run(cat)
      }
      for (const cat of DEFAULT_INCOME_CATEGORIES) {
        insertCategory.run(cat)
      }
    })

    insertAll()
  }
}

// ========== 交易记录操作 ==========

export function getTransactions(month: string) {
  const stmt = db.prepare(`
    SELECT t.*, c.name as category_name, c.icon as category_icon
    FROM transactions t
    LEFT JOIN categories c ON t.category_id = c.id
    WHERE t.date LIKE ?
    ORDER BY t.date DESC, t.created_at DESC
  `)
  return stmt.all(`${month}%`)
}

export function addTransaction(data: {
  type: string
  amount: number
  category_id: number
  date: string
  note: string
}) {
  const stmt = db.prepare(`
    INSERT INTO transactions (type, amount, category_id, date, note, created_at)
    VALUES (@type, @amount, @category_id, @date, @note, @created_at)
  `)
  const result = stmt.run({
    ...data,
    created_at: new Date().toISOString()
  })
  return result.lastInsertRowid
}

export function deleteTransaction(id: number) {
  const stmt = db.prepare('DELETE FROM transactions WHERE id = ?')
  return stmt.run(id)
}

export function updateTransaction(id: number, data: {
  type?: string
  amount?: number
  category_id?: number
  date?: string
  note?: string
}) {
  const fields: string[] = []
  const values: any[] = []

  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined) {
      fields.push(`${key} = ?`)
      values.push(value)
    }
  }

  if (fields.length === 0) return

  values.push(id)
  const stmt = db.prepare(`UPDATE transactions SET ${fields.join(', ')} WHERE id = ?`)
  return stmt.run(...values)
}

// ========== 分类操作 ==========

export function getCategories(type?: string) {
  if (type) {
    return db.prepare('SELECT * FROM categories WHERE type = ? ORDER BY id').all(type)
  }
  return db.prepare('SELECT * FROM categories ORDER BY type, id').all()
}

export function addCategory(data: { name: string; icon: string; type: string }) {
  const stmt = db.prepare('INSERT INTO categories (name, icon, type, is_default) VALUES (?, ?, ?, 0)')
  const result = stmt.run(data.name, data.icon, data.type)
  return result.lastInsertRowid
}

export function deleteCategory(id: number) {
  // 检查是否预设分类
  const cat = db.prepare('SELECT is_default FROM categories WHERE id = ?').get(id) as any
  if (cat?.is_default) {
    throw new Error('预设分类不可删除')
  }
  // 将该分类下的记录移到"其他"分类
  const otherCat = db.prepare("SELECT id FROM categories WHERE name = '其他' AND type = (SELECT type FROM categories WHERE id = ?)").get(id) as any
  if (otherCat) {
    db.prepare('UPDATE transactions SET category_id = ? WHERE category_id = ?').run(otherCat.id, id)
  }
  return db.prepare('DELETE FROM categories WHERE id = ?').run(id)
}

export function updateCategory(id: number, data: { name?: string; icon?: string }) {
  const fields: string[] = []
  const values: any[] = []

  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined) {
      fields.push(`${key} = ?`)
      values.push(value)
    }
  }

  if (fields.length === 0) return

  values.push(id)
  return db.prepare(`UPDATE categories SET ${fields.join(', ')} WHERE id = ?`).run(...values)
}

// ========== 统计操作 ==========

export function getMonthlyStats(month: string) {
  const stmt = db.prepare(`
    SELECT
      type,
      COALESCE(SUM(amount), 0) as total
    FROM transactions
    WHERE date LIKE ?
    GROUP BY type
  `)
  const rows = stmt.all(`${month}%`) as { type: string; total: number }[]

  let expense = 0, income = 0
  for (const row of rows) {
    if (row.type === 'expense') expense = row.total
    else if (row.type === 'income') income = row.total
  }
  return { expense, income, balance: income - expense }
}

export function getCategoryStats(month: string, type: string) {
  const stmt = db.prepare(`
    SELECT
      c.id,
      c.name,
      c.icon,
      COALESCE(SUM(t.amount), 0) as total
    FROM categories c
    LEFT JOIN transactions t ON c.id = t.category_id AND t.date LIKE ?
    WHERE c.type = ?
    GROUP BY c.id, c.name, c.icon
    ORDER BY total DESC
  `)
  return stmt.all(`${month}%`, type)
}

export function getMonthlyTrend(months: number) {
  const stmt = db.prepare(`
    SELECT
      substr(date, 1, 7) as month,
      type,
      COALESCE(SUM(amount), 0) as total
    FROM transactions
    WHERE date >= ?
    GROUP BY month, type
    ORDER BY month ASC
  `)

  // 计算起始月份
  const now = new Date()
  const startDate = new Date(now.getFullYear(), now.getMonth() - months + 1, 1)
  const startMonth = startDate.toISOString().substring(0, 7)

  const rows = stmt.all(startMonth) as { month: string; type: string; total: number }[]

  // 整理成 { month, expense, income } 格式
  const map = new Map<string, { expense: number; income: number }>()
  for (const row of rows) {
    if (!map.has(row.month)) {
      map.set(row.month, { expense: 0, income: 0 })
    }
    const entry = map.get(row.month)!
    if (row.type === 'expense') entry.expense = row.total
    else if (row.type === 'income') entry.income = row.total
  }

  return Array.from(map.entries()).map(([month, data]) => ({
    month,
    expense: data.expense,
    income: data.income
  }))
}
