import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, Button, DatePicker, Input, Segmented, message } from 'antd'
import { CheckOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import AmountInput from '../components/AmountInput'
import CategoryPicker from '../components/CategoryPicker'
import { db } from '../db'
import { useAppStore } from '../store'

export default function AddRecord() {
  const navigate = useNavigate()
  const refreshAll = useAppStore(s => s.refreshAll)

  const [type, setType] = useState<'expense' | 'income'>('expense')
  const [amount, setAmount] = useState<number | null>(null)
  const [categoryId, setCategoryId] = useState<number | null>(null)
  const [date, setDate] = useState(dayjs())
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async () => {
    if (!amount || amount <= 0) {
      message.warning('请输入金额')
      return
    }
    if (!categoryId) {
      message.warning('请选择分类')
      return
    }

    setLoading(true)
    try {
      await db.addTransaction({
        type,
        amount,
        category_id: categoryId,
        date: date.format('YYYY-MM-DD'),
        note: note.trim()
      })
      message.success('记账成功！')
      await refreshAll()
      // 重置表单
      setAmount(null)
      setCategoryId(null)
      setNote('')
      setDate(dayjs())
    } catch {
      message.error('记账失败，请重试')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: 500, margin: '0 auto' }}>
      <h2 style={{ marginBottom: 24, fontSize: 22 }}>✏️ 记一笔</h2>

      {/* 类型切换 */}
      <Segmented
        block
        size="large"
        value={type}
        onChange={v => { setType(v as 'expense' | 'income'); setCategoryId(null) }}
        options={[
          { label: '💰 支出', value: 'expense' },
          { label: '💵 收入', value: 'income' }
        ]}
        style={{ marginBottom: 24 }}
      />

      {/* 金额输入 */}
      <Card bordered={false} style={{ marginBottom: 16 }}>
        <AmountInput value={amount} onChange={setAmount} />
      </Card>

      {/* 分类选择 */}
      <Card title="选择分类" bordered={false} style={{ marginBottom: 16 }}>
        <CategoryPicker
          type={type}
          value={categoryId}
          onChange={setCategoryId}
        />
      </Card>

      {/* 日期和备注 */}
      <Card bordered={false} style={{ marginBottom: 24 }}>
        <div style={{ marginBottom: 16 }}>
          <div style={{ marginBottom: 8, color: '#666', fontSize: 14 }}>日期</div>
          <DatePicker
            value={date}
            onChange={v => v && setDate(v)}
            style={{ width: '100%' }}
            disabledDate={d => d.isAfter(dayjs(), 'day')}
          />
        </div>
        <div>
          <div style={{ marginBottom: 8, color: '#666', fontSize: 14 }}>备注（选填）</div>
          <Input.TextArea
            placeholder="写点什么..."
            value={note}
            onChange={e => setNote(e.target.value)}
            maxLength={100}
            rows={2}
            showCount
          />
        </div>
      </Card>

      {/* 提交按钮 */}
      <Button
        type="primary"
        size="large"
        icon={<CheckOutlined />}
        onClick={handleSubmit}
        loading={loading}
        block
        style={{ height: 52, fontSize: 18, borderRadius: 12 }}
      >
        确认记账
      </Button>
    </div>
  )
}
