import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, Button, Empty } from 'antd'
import { PlusOutlined, ArrowUpOutlined, ArrowDownOutlined } from '@ant-design/icons'
import { useAppStore } from '../store'
import { db } from '../db'
import type { Transaction } from '../types'

export default function Home() {
  const navigate = useNavigate()
  const monthlyStats = useAppStore(s => s.monthlyStats)
  const currentMonth = useAppStore(s => s.currentMonth)
  const [recentRecords, setRecentRecords] = useState<Transaction[]>([])

  useEffect(() => {
    db.getTransactions(currentMonth).then(records => {
      setRecentRecords(records.slice(0, 5))
    })
  }, [currentMonth, monthlyStats])

  const formatMonth = (m: string) => {
    const [year, month] = m.split('-')
    return `${year}年${parseInt(month)}月`
  }

  return (
    <div>
      <h2 style={{ marginBottom: 24, fontSize: 22 }}>📊 {formatMonth(currentMonth)} 概览</h2>

      {/* 统计卡片 */}
      <div className="stats-cards">
        <Card bordered={false} style={{ textAlign: 'center' }}>
          <div style={{ color: '#999', marginBottom: 8 }}>
            <ArrowDownOutlined /> 本月支出
          </div>
          <div className="amount-display amount-expense">
            ¥{monthlyStats.expense.toFixed(2)}
          </div>
        </Card>
        <Card bordered={false} style={{ textAlign: 'center' }}>
          <div style={{ color: '#999', marginBottom: 8 }}>
            <ArrowUpOutlined /> 本月收入
          </div>
          <div className="amount-display amount-income">
            ¥{monthlyStats.income.toFixed(2)}
          </div>
        </Card>
        <Card bordered={false} style={{ textAlign: 'center' }}>
          <div style={{ color: '#999', marginBottom: 8 }}>本月结余</div>
          <div className="amount-display" style={{
            color: monthlyStats.balance >= 0 ? '#52c41a' : '#ff4d4f'
          }}>
            ¥{monthlyStats.balance.toFixed(2)}
          </div>
        </Card>
      </div>

      {/* 最近记录 */}
      <Card
        title="最近记录"
        bordered={false}
        extra={
          <Button type="link" onClick={() => navigate('/records')}>
            查看全部
          </Button>
        }
        style={{ marginBottom: 24 }}
      >
        {recentRecords.length === 0 ? (
          <Empty description="本月还没有记录，开始记一笔吧！" />
        ) : (
          recentRecords.map(r => (
            <div key={r.id} style={{
              display: 'flex',
              alignItems: 'center',
              padding: '8px 0',
              borderBottom: '1px solid #f5f5f5'
            }}>
              <span style={{ fontSize: 24, marginRight: 12 }}>{r.category_icon}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 500 }}>{r.category_name}</div>
                {r.note && <div style={{ fontSize: 12, color: '#999' }}>{r.note}</div>}
              </div>
              <span className={r.type === 'expense' ? 'amount-expense' : 'amount-income'}
                style={{ fontSize: 16, fontWeight: 600 }}>
                {r.type === 'expense' ? '-' : '+'}¥{r.amount.toFixed(2)}
              </span>
            </div>
          ))
        )}
      </Card>

      {/* 快捷入口 */}
      <Button
        type="primary"
        size="large"
        icon={<PlusOutlined />}
        onClick={() => navigate('/add')}
        style={{ width: '100%', height: 56, fontSize: 18, borderRadius: 12 }}
      >
        记一笔
      </Button>
    </div>
  )
}
