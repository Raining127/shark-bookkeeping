import { useState } from 'react'
import { Input } from 'antd'

interface Props {
  value: number | null
  onChange: (value: number | null) => void
}

// 金额输入：直接按元输入，最多两位小数
export default function AmountInput({ value, onChange }: Props) {
  const [display, setDisplay] = useState(() => {
    if (value === null || value === undefined) return ''
    return value.toFixed(2)
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let raw = e.target.value

    // 只允许数字和一个小数点
    raw = raw.replace(/[^\d.]/g, '')

    // 只保留第一个小数点
    const dotIndex = raw.indexOf('.')
    if (dotIndex !== -1) {
      raw = raw.substring(0, dotIndex + 1) + raw.substring(dotIndex + 1).replace(/\./g, '')
    }

    // 小数点后最多 2 位
    if (raw.includes('.')) {
      const parts = raw.split('.')
      raw = parts[0] + '.' + parts[1].substring(0, 2)
    }

    // 空输入
    if (raw === '' || raw === '.') {
      setDisplay(raw)
      onChange(null)
      return
    }

    // 以 . 开头 → 补 0
    if (raw.startsWith('.')) {
      raw = '0' + raw
    }

    setDisplay(raw)
    const num = parseFloat(raw)
    if (!isNaN(num)) onChange(num)
  }

  // 失焦时补全两位小数
  const handleBlur = () => {
    if (display !== '' && display !== '.') {
      const num = parseFloat(display)
      if (!isNaN(num)) {
        setDisplay(num.toFixed(2))
      }
    }
  }

  // 聚焦时去掉末尾多余的零，方便重新编辑
  const handleFocus = () => {
    if (display !== '' && display !== '.') {
      const num = parseFloat(display)
      if (!isNaN(num) && num > 0) {
        setDisplay(String(num))
      }
    }
  }

  return (
    <Input
      size="large"
      placeholder="0.00"
      value={display}
      onChange={handleChange}
      onBlur={handleBlur}
      onFocus={handleFocus}
      style={{
        fontSize: 36,
        fontWeight: 700,
        textAlign: 'center',
        height: 72,
        border: 'none',
        borderBottom: '3px solid #e8e8e8',
        borderRadius: 0
      }}
      prefix={<span style={{ fontSize: 24, color: '#999', marginRight: 4 }}>¥</span>}
    />
  )
}
