import { Button } from 'antd'
import { LeftOutlined, RightOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'

interface Props {
  month: string
  onChange: (month: string) => void
}

export default function MonthSwitcher({ month, onChange }: Props) {
  const dt = dayjs(month + '-01')
  const display = dt.format('YYYY年M月')

  const goPrev = () => onChange(dt.subtract(1, 'month').format('YYYY-MM'))
  const goNext = () => {
    const next = dt.add(1, 'month')
    // 不能超过当前月份
    if (next.isAfter(dayjs(), 'month')) return
    onChange(next.format('YYYY-MM'))
  }
  const isCurrentMonth = dt.isSame(dayjs(), 'month')

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <Button icon={<LeftOutlined />} onClick={goPrev} type="text" />
      <span style={{ fontSize: 18, fontWeight: 600, minWidth: 120, textAlign: 'center' }}>
        {display}
      </span>
      <Button
        icon={<RightOutlined />}
        onClick={goNext}
        type="text"
        disabled={isCurrentMonth}
      />
    </div>
  )
}
