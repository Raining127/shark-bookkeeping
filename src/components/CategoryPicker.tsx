import { useEffect, useState } from 'react'
import { useAppStore } from '../store'
import type { Category } from '../types'

interface Props {
  type: 'expense' | 'income'
  value: number | null
  onChange: (categoryId: number) => void
}

export default function CategoryPicker({ type, value, onChange }: Props) {
  const categories = useAppStore(s => s.categories)
  const [filtered, setFiltered] = useState<Category[]>([])

  useEffect(() => {
    setFiltered(categories.filter(c => c.type === type))
  }, [categories, type])

  return (
    <div className="category-grid">
      {filtered.map(cat => (
        <div
          key={cat.id}
          className={`category-item ${value === cat.id ? 'active' : ''}`}
          onClick={() => onChange(cat.id)}
        >
          <span className="icon">{cat.icon}</span>
          <span className="name">{cat.name}</span>
        </div>
      ))}
    </div>
  )
}
