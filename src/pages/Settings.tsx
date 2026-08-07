import { useState, useEffect } from 'react'
import { Card, Button, Modal, Input, Select, message, Tag, Tabs, Empty, Popconfirm, Switch, theme } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, BulbOutlined } from '@ant-design/icons'
import { db } from '../db'
import { useAppStore } from '../store'
import type { Category } from '../types'

const EMOJI_OPTIONS = [
  { value: '🍔', label: '🍔 餐饮' },
  { value: '🚌', label: '🚌 交通' },
  { value: '🛒', label: '🛒 购物' },
  { value: '🎮', label: '🎮 娱乐' },
  { value: '🏠', label: '🏠 居住' },
  { value: '📱', label: '📱 通讯' },
  { value: '💊', label: '💊 医疗' },
  { value: '📚', label: '📚 教育' },
  { value: '🎁', label: '🎁 人情' },
  { value: '💰', label: '💰 薪资' },
  { value: '📈', label: '📈 理财' },
  { value: '💻', label: '💻 兼职' },
  { value: '↩️', label: '↩️ 退款' },
  { value: '🧧', label: '🧧 红包' },
  { value: '🏥', label: '🏥 健康' },
  { value: '✈️', label: '✈️ 旅行' },
  { value: '🐱', label: '🐱 宠物' },
  { value: '🌿', label: '🌿 日用' },
  { value: '🎂', label: '🎂 聚会' },
  { value: '📦', label: '📦 其他' }
]

export default function Settings() {
  const categories = useAppStore(s => s.categories)
  const refreshAll = useAppStore(s => s.refreshAll)
  const themeMode = useAppStore(s => s.themeMode)
  const toggleTheme = useAppStore(s => s.toggleTheme)

  const [modalOpen, setModalOpen] = useState(false)
  const [editingCat, setEditingCat] = useState<Category | null>(null)
  const [catName, setCatName] = useState('')
  const [catIcon, setCatIcon] = useState('📦')
  const [catType, setCatType] = useState<'expense' | 'income'>('expense')
  const [activeTab, setActiveTab] = useState<'expense' | 'income'>('expense')
  const [saving, setSaving] = useState(false)
  const { token } = theme.useToken()

  const expenseCategories = categories.filter(c => c.type === 'expense')
  const incomeCategories = categories.filter(c => c.type === 'income')

  const openAdd = (type: 'expense' | 'income') => {
    setEditingCat(null)
    setCatName('')
    setCatIcon('📦')
    setCatType(type)
    setModalOpen(true)
  }

  const openEdit = (cat: Category) => {
    setEditingCat(cat)
    setCatName(cat.name)
    setCatIcon(cat.icon)
    setCatType(cat.type as 'expense' | 'income')
    setModalOpen(true)
  }

  const handleSave = async () => {
    if (!catName.trim()) {
      message.warning('请输入分类名称')
      return
    }
    setSaving(true)
    try {
      if (editingCat) {
        await db.updateCategory(editingCat.id, { name: catName.trim(), icon: catIcon })
        message.success('分类已更新')
      } else {
        await db.addCategory({ name: catName.trim(), icon: catIcon, type: catType })
        message.success('分类已添加')
      }
      setModalOpen(false)
      await refreshAll()
    } catch {
      message.error('操作失败')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (cat: Category) => {
    try {
      await db.deleteCategory(cat.id)
      message.success('已删除')
      await refreshAll()
    } catch (e: any) {
      message.error(e.message || '删除失败')
    }
  }

  const tabItems = [
    {
      key: 'expense',
      label: '💰 支出分类',
      children: (
        <div>
          <div style={{ marginBottom: 16 }}>
            <Button type="dashed" icon={<PlusOutlined />} onClick={() => openAdd('expense')}>
              新增支出分类
            </Button>
          </div>
          {expenseCategories.map(cat => (
            <div key={cat.id} style={{
              display: 'flex',
              alignItems: 'center',
              padding: '10px 0',
              borderBottom: `1px solid ${token.colorBorderSecondary}`
            }}>
              <span style={{ fontSize: 24, marginRight: 12 }}>{cat.icon}</span>
              <span style={{ flex: 1, fontSize: 15 }}>{cat.name}</span>
              {cat.is_default ? (
                <Tag color="blue">预设</Tag>
              ) : (
                <>
                  <Button type="text" icon={<EditOutlined />} onClick={() => openEdit(cat)} />
                  <Popconfirm
                    title="确定删除此分类？"
                    description="该分类下的记录将移至「其他」分类"
                    onConfirm={() => handleDelete(cat)}
                    okText="确定"
                    cancelText="取消"
                  >
                    <Button type="text" danger icon={<DeleteOutlined />} />
                  </Popconfirm>
                </>
              )}
            </div>
          ))}
          {expenseCategories.length === 0 && <Empty description="暂无分类" />}
        </div>
      )
    },
    {
      key: 'income',
      label: '💵 收入分类',
      children: (
        <div>
          <div style={{ marginBottom: 16 }}>
            <Button type="dashed" icon={<PlusOutlined />} onClick={() => openAdd('income')}>
              新增收入分类
            </Button>
          </div>
          {incomeCategories.map(cat => (
            <div key={cat.id} style={{
              display: 'flex',
              alignItems: 'center',
              padding: '10px 0',
              borderBottom: `1px solid ${token.colorBorderSecondary}`
            }}>
              <span style={{ fontSize: 24, marginRight: 12 }}>{cat.icon}</span>
              <span style={{ flex: 1, fontSize: 15 }}>{cat.name}</span>
              {cat.is_default ? (
                <Tag color="blue">预设</Tag>
              ) : (
                <>
                  <Button type="text" icon={<EditOutlined />} onClick={() => openEdit(cat)} />
                  <Popconfirm
                    title="确定删除此分类？"
                    description="该分类下的记录将移至「其他」分类"
                    onConfirm={() => handleDelete(cat)}
                    okText="确定"
                    cancelText="取消"
                  >
                    <Button type="text" danger icon={<DeleteOutlined />} />
                  </Popconfirm>
                </>
              )}
            </div>
          ))}
          {incomeCategories.length === 0 && <Empty description="暂无分类" />}
        </div>
      )
    }
  ]

  return (
    <div style={{ maxWidth: 600 }}>
      <h2 style={{ marginBottom: 24, fontSize: 22 }}>⚙️ 设置</h2>

      <Card title="分类管理" bordered={false} style={{ marginBottom: 24 }}>
        <Tabs activeKey={activeTab} onChange={k => setActiveTab(k as 'expense' | 'income')} items={tabItems} />
      </Card>

      <Card title="外观" bordered={false} style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <BulbOutlined style={{ fontSize: 18 }} />
            <span>深色模式</span>
          </div>
          <Switch
            checked={themeMode === 'dark'}
            onChange={toggleTheme}
            checkedChildren="🌙"
            unCheckedChildren="☀️"
          />
        </div>
      </Card>

      <Card title="关于" bordered={false}>
        <div style={{ lineHeight: 2 }}>
          <div><strong>鲨鱼记账</strong> v1.0.0</div>
          <div style={{ color: '#999' }}>一款简洁的本地桌面记账应用</div>
          <div style={{ color: '#999' }}>数据仅存储于本地，保障隐私安全</div>
        </div>
      </Card>

      {/* 新增/编辑分类弹窗 */}
      <Modal
        title={editingCat ? '编辑分类' : '新增分类'}
        open={modalOpen}
        onOk={handleSave}
        onCancel={() => setModalOpen(false)}
        confirmLoading={saving}
        okText="保存"
        cancelText="取消"
      >
        <div style={{ marginBottom: 16 }}>
          <div style={{ marginBottom: 8, color: '#666' }}>分类名称</div>
          <Input
            placeholder="如：旅行、宠物..."
            value={catName}
            onChange={e => setCatName(e.target.value)}
            maxLength={10}
          />
        </div>
        <div style={{ marginBottom: 16 }}>
          <div style={{ marginBottom: 8, color: '#666' }}>图标</div>
          <Select
            value={catIcon}
            onChange={setCatIcon}
            style={{ width: '100%' }}
            options={EMOJI_OPTIONS}
          />
        </div>
        {!editingCat && (
          <div>
            <div style={{ marginBottom: 8, color: '#666' }}>类型</div>
            <Select
              value={catType}
              onChange={setCatType}
              style={{ width: '100%' }}
              options={[
                { value: 'expense', label: '💰 支出' },
                { value: 'income', label: '💵 收入' }
              ]}
            />
          </div>
        )}
      </Modal>
    </div>
  )
}
