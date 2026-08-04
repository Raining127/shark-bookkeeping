import { useMemo } from 'react'
import { Card, Empty } from 'antd'
import dayjs from 'dayjs'
import MonthSwitcher from '../components/MonthSwitcher'
import TransactionItem from '../components/TransactionItem'
import { useAppStore } from '../store'
import type { Transaction } from '../types'

export default function Records() {
  const currentMonth = useAppStore(s => s.currentMonth)
  const setCurrentMonth = useAppStore(s => s.setCurrentMonth)
  const transactions = useAppStore(s => s.transactions)
  const categories = useAppStore(s => s.categories)

  // 按日期分组
  const groupedRecords = useMemo(() => {
    const groups = new Map<string, Transaction[]>()
    for (const record of transactions) {
      const key = record.date
      if (!groups.has(key)) groups.set(key, [])
      groups.get(key)!.push(record)
    }
    // 按日期倒序
    return Array.from(groups.entries()).sort((a, b) => b[0].localeCompare(a[0]))
  }, [transactions])

  // 计算当日汇总
  const daySummary = (records: Transaction[]) => {
    let expense = 0, income = 0
    for (const r of records) {
      if (r.type === 'expense') expense += r.amount
      else income += r.amount
    }
    return { expense, income }
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 style={{ fontSize: 22 }}>📋 账单记录</h2>
        <MonthSwitcher month={currentMonth} onChange={setCurrentMonth} />
      </div>

      {groupedRecords.length === 0 ? (
        <Card bordered={false}>
          <Empty description="本月还没有记录" />
        </Card>
      ) : (
        groupedRecords.map(([date, records]) => {
          const { expense, income } = daySummary(records)
          const displayDate = dayjs(date).format('M月D日 dddd')

          return (
            <div key={date} className="record-day-group">
              <div className="record-day-header">
                <span style={{ fontWeight: 600 }}>{displayDate}</span>
                <span style={{ fontSize: 13 }}>
                  {expense > 0 && <span className="amount-expense">支出 ¥{expense.toFixed(2)}</span>}
                  {expense > 0 && income > 0 && ' | '}
                  {income > 0 && <span className="amount-income">收入 ¥{income.toFixed(2)}</span>}
                </span>
              </div>
              {records.map(r => (
                <TransactionItem key={r.id} record={r} />
              ))}
            </div>
          )
        })
      )}
    </div>
  )
}
