import { useNavigate, useLocation } from 'react-router-dom'
import { Layout, Menu } from 'antd'
import {
  HomeOutlined,
  PlusCircleOutlined,
  UnorderedListOutlined,
  PieChartOutlined,
  SettingOutlined
} from '@ant-design/icons'

const { Sider } = Layout

const menuItems = [
  { key: '/home', icon: <HomeOutlined />, label: '首页概览' },
  { key: '/add', icon: <PlusCircleOutlined />, label: '记一笔' },
  { key: '/records', icon: <UnorderedListOutlined />, label: '账单记录' },
  { key: '/statistics', icon: <PieChartOutlined />, label: '统计分析' },
  { key: '/settings', icon: <SettingOutlined />, label: '设置' }
]

export default function Sidebar() {
  const navigate = useNavigate()
  const location = useLocation()

  const selectedKey = '/' + location.pathname.split('/')[1] || '/home'

  return (
    <Sider
      width={200}
      style={{
        background: '#fff',
        borderRight: '1px solid #f0f0f0',
        height: '100vh',
        position: 'sticky',
        top: 0,
        left: 0
      }}
    >
      <div style={{
        height: 64,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderBottom: '1px solid #f0f0f0'
      }}>
        <span style={{ fontSize: 28, marginRight: 8 }}>🦈</span>
        <span style={{ fontSize: 18, fontWeight: 700, color: '#1677ff' }}>鲨鱼记账</span>
      </div>
      <Menu
        mode="inline"
        selectedKeys={[selectedKey]}
        items={menuItems}
        onClick={({ key }) => navigate(key)}
        style={{ border: 'none', marginTop: 8 }}
      />
    </Sider>
  )
}
