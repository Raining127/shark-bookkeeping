import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import AmountInput from './AmountInput'

describe('AmountInput 金额输入组件', () => {
  // ==================== 基本渲染 ====================

  describe('基本渲染', () => {
    it('应该渲染一个输入框', () => {
      render(<AmountInput value={null} onChange={() => {}} />)
      expect(screen.getByPlaceholderText('0.00')).toBeInTheDocument()
    })

    it('应该显示 ¥ 前缀', () => {
      render(<AmountInput value={null} onChange={() => {}} />)
      expect(screen.getByText('¥')).toBeInTheDocument()
    })

    it('有值时应该显示两位小数的格式', () => {
      render(<AmountInput value={100} onChange={() => {}} />)
      const input = screen.getByPlaceholderText('0.00') as HTMLInputElement
      expect(input.value).toBe('100.00')
    })

    it('值为 0 时应该显示 0.00', () => {
      render(<AmountInput value={0} onChange={() => {}} />)
      const input = screen.getByPlaceholderText('0.00') as HTMLInputElement
      expect(input.value).toBe('0.00')
    })
  })

  // ==================== 输入处理 ====================

  describe('输入数字', () => {
    it('输入整数应该触发 onChange', () => {
      const handleChange = vi.fn()
      render(<AmountInput value={null} onChange={handleChange} />)
      const input = screen.getByPlaceholderText('0.00')

      fireEvent.change(input, { target: { value: '123' } })
      expect(handleChange).toHaveBeenCalledWith(123)
    })

    it('输入带小数的金额应该正确解析', () => {
      const handleChange = vi.fn()
      render(<AmountInput value={null} onChange={handleChange} />)
      const input = screen.getByPlaceholderText('0.00')

      fireEvent.change(input, { target: { value: '12.50' } })
      expect(handleChange).toHaveBeenCalledWith(12.5)
    })

    it('应该过滤掉非数字字符', () => {
      const handleChange = vi.fn()
      render(<AmountInput value={null} onChange={handleChange} />)
      const input = screen.getByPlaceholderText('0.00')

      fireEvent.change(input, { target: { value: 'abc12.50xyz' } })
      // display 被过滤为 "12.50"，但 Input 的 display state 内部处理
      expect(handleChange).toHaveBeenCalledWith(12.5)
    })

    it('小数点后超过 2 位应该截断', () => {
      const handleChange = vi.fn()
      render(<AmountInput value={null} onChange={handleChange} />)
      const input = screen.getByPlaceholderText('0.00')

      fireEvent.change(input, { target: { value: '123.456' } })
      expect(handleChange).toHaveBeenCalledWith(123.45)
    })
  })

  // ==================== 边界情况 ====================

  describe('边界情况', () => {
    it('空输入应该触发 onChange(null)', () => {
      const handleChange = vi.fn()
      render(<AmountInput value={100} onChange={handleChange} />)
      const input = screen.getByPlaceholderText('0.00')

      fireEvent.change(input, { target: { value: '' } })
      expect(handleChange).toHaveBeenCalledWith(null)
    })

    it('只输入 . 应该触发 onChange(null)', () => {
      const handleChange = vi.fn()
      render(<AmountInput value={null} onChange={handleChange} />)
      const input = screen.getByPlaceholderText('0.00')

      fireEvent.change(input, { target: { value: '.' } })
      expect(handleChange).toHaveBeenCalledWith(null)
    })

    it('以 . 开头应该自动补 0', () => {
      const handleChange = vi.fn()
      render(<AmountInput value={null} onChange={handleChange} />)
      const input = screen.getByPlaceholderText('0.00')

      fireEvent.change(input, { target: { value: '.5' } })
      expect(handleChange).toHaveBeenCalledWith(0.5)
    })

    it('多个小数点只保留第一个', () => {
      const handleChange = vi.fn()
      render(<AmountInput value={null} onChange={handleChange} />)
      const input = screen.getByPlaceholderText('0.00')

      fireEvent.change(input, { target: { value: '1.2.3' } })
      expect(handleChange).toHaveBeenCalledWith(1.23)
    })
  })

  // ==================== 失焦/聚焦行为 ====================

  describe('失焦格式化', () => {
    it('失焦时应该补全两位小数', () => {
      const handleChange = vi.fn()
      render(<AmountInput value={100} onChange={handleChange} />)
      const input = screen.getByPlaceholderText('0.00')

      // 模拟输入 "100" 然后失焦
      fireEvent.change(input, { target: { value: '100' } })
      fireEvent.blur(input)

      // 失焦后 input value 应该是 100.00
      expect((input as HTMLInputElement).value).toBe('100.00')
    })

    it('失焦时输入 . 不变为 "0.00"（保持空状态）', () => {
      const handleChange = vi.fn()
      render(<AmountInput value={null} onChange={handleChange} />)
      const input = screen.getByPlaceholderText('0.00')

      fireEvent.change(input, { target: { value: '.' } })
      fireEvent.blur(input)
      // 应该保持 '.' 不变
      expect((input as HTMLInputElement).value).toBe('.')
    })
  })
})
