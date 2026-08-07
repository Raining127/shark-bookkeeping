import { Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import { Layout, theme } from 'antd'
import Sidebar from './components/Sidebar'
import Home from './pages/Home'
import AddRecord from './pages/AddRecord'
import Records from './pages/Records'
import Statistics from './pages/Statistics'
import Settings from './pages/Settings'
import Minesweeper from './pages/Minesweeper'
import { useAppStore } from './store'

const { Content } = Layout

export default function App() {
  const loadCategories = useAppStore(s => s.loadCategories)
  const loadTransactions = useAppStore(s => s.loadTransactions)
  const loadMonthlyStats = useAppStore(s => s.loadMonthlyStats)
  const currentMonth = useAppStore(s => s.currentMonth)
  const { token } = theme.useToken()

  useEffect(() => {
    loadCategories()
    loadTransactions()
    loadMonthlyStats()
  }, [currentMonth])

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sidebar />
      <Layout>
        <Content style={{ padding: 24, background: token.colorBgLayout, overflow: 'auto' }}>
          <Routes>
            <Route path="/" element={<Navigate to="/home" replace />} />
            <Route path="/home" element={<Home />} />
            <Route path="/add" element={<AddRecord />} />
            <Route path="/records" element={<Records />} />
            <Route path="/statistics" element={<Statistics />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/minesweeper" element={<Minesweeper />} />
          </Routes>
        </Content>
      </Layout>
    </Layout>
  )
}
