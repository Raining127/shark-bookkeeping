import { Popconfirm, message } from 'antd'
import { DeleteOutlined } from '@ant-design/icons'
import { db } from '../db'
import { useAppStore } from '../store'
import type { Transaction } from '../types'

interface Props {
  record: Transaction
}

export default function TransactionItem({ record }: Props) {
  const refreshAll = useAppStore(s => s.refreshAll)

  const handleDelete = async () => {
    try {
      await db.deleteTransaction(record.id)
      message.success('已删除')
      await refreshAll()
    } catch {
      message.error('删除失败')
    }
  }

  const isExpense = record.type === 'expense'

  return (
    <div className="record-item">
      <div className="record-item-icon">{record.category_icon}</div>
      <div className="record-item-info">
        <div className="record-item-category">{record.category_name}</div>
        {record.note && <div className="record-item-note">{record.note}</div>}
      </div>
      <div className={`record-item-amount ${isExpense ? 'amount-expense' : 'amount-income'}`}>
        {isExpense ? '-' : '+'}¥{record.amount.toFixed(2)}
      </div>
      <Popconfirm
        title="确定删除这条记录？"
        onConfirm={handleDelete}
        okText="确定"
        cancelText="取消"
      >
        <DeleteOutlined style={{ color: '#999', marginLeft: 12, cursor: 'pointer' }} />
      </Popconfirm>
    </div>
  )
}
