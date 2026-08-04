import { useEffect, useState } from 'react'
import { Card, Empty } from 'antd'
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import MonthSwitcher from '../components/MonthSwitcher'
import { useAppStore } from '../store'
import { db } from '../db'
import type { CategoryStats, MonthlyTrendItem } from '../types'

const COLORS = ['#1677ff', '#52c41a', '#faad14', '#ff4d4f', '#722ed1', '#13c2c2', '#eb2f96', '#fa8c16', '#2f54eb', '#a0d911']

export default function Statistics() {
  const currentMonth = useAppStore(s => s.currentMonth)
  const setCurrentMonth = useAppStore(s => s.setCurrentMonth)
  const monthlyStats = useAppStore(s => s.monthlyStats)

  const [categoryData, setCategoryData] = useState<CategoryStats[]>([])
  const [trendData, setTrendData] = useState<MonthlyTrendItem[]>([])

  useEffect(() => {
    db.getCategoryStats(currentMonth, 'expense').then(setCategoryData)
  }, [currentMonth])

  useEffect(() => {
    db.getMonthlyTrend(6).then(setTrendData)
  }, [])

  const totalExpense = monthlyStats.expense

  // 饼图数据
  const pieData = categoryData.map(c => ({
    name: `${c.icon} ${c.name}`,
    value: c.total
  }))

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 style={{ fontSize: 22 }}>📈 统计分析</h2>
        <MonthSwitcher month={currentMonth} onChange={setCurrentMonth} />
      </div>

      {/* 月度概览 */}
      <div className="stats-cards">
        <Card bordered={false} style={{ textAlign: 'center' }}>
          <div style={{ color: '#999', marginBottom: 8 }}>总支出</div>
          <div className="amount-display amount-expense">¥{monthlyStats.expense.toFixed(2)}</div>
        </Card>
        <Card bordered={false} style={{ textAlign: 'center' }}>
          <div style={{ color: '#999', marginBottom: 8 }}>总收入</div>
          <div className="amount-display amount-income">¥{monthlyStats.income.toFixed(2)}</div>
        </Card>
        <Card bordered={false} style={{ textAlign: 'center' }}>
          <div style={{ color: '#999', marginBottom: 8 }}>笔数</div>
          <div className="amount-display" style={{ color: '#333' }}>
            {categoryData.reduce((sum, c) => sum + (c.total > 0 ? 1 : 0), 0)}
          </div>
        </Card>
      </div>

      {/* 分类支出饼图 */}
      <Card title="支出分类占比" bordered={false} style={{ marginBottom: 24 }}>
        {pieData.length === 0 ? (
          <Empty description="本月暂无支出记录" />
        ) : (
          <ResponsiveContainer width="100%" height={350}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={130}
                paddingAngle={3}
                dataKey="value"
                label={({ name, percent }) =>
                  `${name} ${(percent * 100).toFixed(0)}%`
                }
              >
                {pieData.map((_, index) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number) => `¥${value.toFixed(2)}`} />
            </PieChart>
          </ResponsiveContainer>
        )}
      </Card>

      {/* 月度趋势柱状图 */}
      <Card title="近6个月收支趋势" bordered={false}>
        {trendData.length === 0 ? (
          <Empty description="暂无数据" />
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="month"
                tickFormatter={v => {
                  const [y, m] = v.split('-')
                  return `${parseInt(m)}月`
                }}
              />
              <YAxis tickFormatter={v => `¥${v}`} />
              <Tooltip
                formatter={(value: number) => `¥${value.toFixed(2)}`}
                labelFormatter={v => {
                  const [y, m] = v.split('-')
                  return `${y}年${parseInt(m)}月`
                }}
              />
              <Legend />
              <Bar name="支出" dataKey="expense" fill="#ff4d4f" radius={[4, 4, 0, 0]} />
              <Bar name="收入" dataKey="income" fill="#52c41a" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </Card>
    </div>
  )
}
