import { useState } from 'react'

const CATEGORIES = [
  { id: 'staple', label: '主食' },
  { id: 'protein', label: '蛋白质' },
  { id: 'veggie', label: '蔬菜' },
  { id: 'extra', label: '加选' },
]

export default function CustomFoodsPanel({ foods, onAdd, onRemove }) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [category, setCategory] = useState('staple')
  const [gi, setGi] = useState('')

  const handleAdd = () => {
    const trimmed = name.trim()
    if (!trimmed) return
    const giNum = gi ? parseInt(gi, 10) : undefined
    onAdd({ name: trimmed, category, gi: giNum > 0 ? giNum : undefined })
    setName('')
    setGi('')
    setOpen(false)
  }

  return (
    <section className="mb-5">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-ink">我的食物</h2>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="min-h-9 rounded-full bg-brand-soft px-3 text-xs font-semibold text-brand"
        >
          {open ? '收起' : '+ 添加'}
        </button>
      </div>

      {open && (
        <div className="mb-3 rounded-2xl bg-white px-4 py-3 ring-1 ring-line/70">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="食物名称，如：食堂紫薯"
            className="mb-2 w-full rounded-xl bg-gray-50 px-3 py-2.5 text-sm outline-none ring-1 ring-line/50 focus:ring-brand"
          />
          <div className="mb-2 flex flex-wrap gap-1.5">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategory(c.id)}
                className={`min-h-9 rounded-full px-3 text-xs font-medium ${
                  category === c.id ? 'bg-brand text-white' : 'bg-gray-100 text-ink'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
          {category === 'staple' && (
            <input
              type="number"
              inputMode="numeric"
              value={gi}
              onChange={(e) => setGi(e.target.value)}
              placeholder="GI 值（可选，如 55）"
              className="mb-2 w-full rounded-xl bg-gray-50 px-3 py-2.5 text-sm outline-none ring-1 ring-line/50"
            />
          )}
          <button
            type="button"
            onClick={handleAdd}
            className="flex min-h-10 w-full items-center justify-center rounded-xl bg-brand text-sm font-semibold text-white"
          >
            保存
          </button>
        </div>
      )}

      {foods.length === 0 ? (
        <p className="rounded-2xl bg-gray-50 px-4 py-3 text-xs text-muted">
          食堂常出现的菜可以记在这里，搭配器里会一起出现。
        </p>
      ) : (
        <div className="space-y-2">
          {foods.map((f) => (
            <div
              key={f.id}
              className="flex items-center gap-2 rounded-2xl bg-white px-3 py-2.5 ring-1 ring-line/70"
            >
              <div className="flex-1 min-w-0">
                <p className="truncate text-sm font-medium text-ink">{f.name}</p>
                <p className="text-[11px] text-muted">
                  {CATEGORIES.find((c) => c.id === f.category)?.label || f.category}
                  {f.gi ? ` · GI ${f.gi}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onRemove(f.id)}
                className="min-h-9 shrink-0 rounded-full px-3 text-xs text-muted ring-1 ring-line/70"
              >
                删除
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
