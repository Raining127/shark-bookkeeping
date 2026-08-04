// 类型定义
export interface Transaction {
  id: number
  type: 'expense' | 'income'
  amount: number
  category_id: number
  date: string
  note: string
  created_at: string
  category_name: string
  category_icon: string
}

export interface Category {
  id: number
  name: string
  icon: string
  type: 'expense' | 'income'
  is_default: number
}

export interface MonthlyStats {
  expense: number
  income: number
  balance: number
}

export interface CategoryStats {
  id: number
  name: string
  icon: string
  total: number
}

export interface MonthlyTrendItem {
  month: string
  expense: number
  income: number
}
