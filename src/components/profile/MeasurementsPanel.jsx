import { useMemo, useState } from 'react'

export default function MeasurementsPanel({ waists, onAdd }) {
  const [value, setValue] = useState('')

  const sorted = useMemo(
    () => [...(waists || [])].sort((a, b) => a.date.localeCompare(b.date)),
    [waists],
  )

  const insight = useMemo(() => {
    if (sorted.length < 2) return '腰围比体重更能反映体态变化，建议两周量一次。'
    const first = sorted[0].value
    const last = sorted[sorted.length - 1].value
    const diff = last - first
    const abs = Math.abs(diff).toFixed(1)
    if (Math.abs(diff) < 0.5) return `${first} → ${last} cm，围度稳定。`
    if (diff < 0) return `${first} → ${last} cm，约减 ${abs} cm。`
    return `${first} → ${last} cm，约 +${abs} cm。先看睡眠和水肿。`
  }, [sorted])

  return (
    <section className="mb-5">
      <h2 className="mb-2 text-sm font-semibold text-ink">腰围记录</h2>
      <div className="rounded-2xl bg-white p-3 ring-1 ring-line/70">
        {sorted.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-2">
            {sorted.slice(-5).map((w) => (
              <span
                key={w.date}
                className="rounded-full bg-brand-soft px-2.5 py-1 text-[11px] text-brand"
              >
                {w.date.slice(5)} · {w.value} cm
              </span>
            ))}
          </div>
        )}
        <div className="flex gap-2">
          <input
            type="number"
            step="0.1"
            inputMode="decimal"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="腰围 cm"
            className="min-h-11 flex-1 rounded-xl bg-gray-50 px-3 text-sm outline-none ring-1 ring-line focus:ring-brand"
          />
          <button
            type="button"
            onClick={() => {
              if (onAdd(value)) setValue('')
            }}
            className="min-h-11 rounded-xl bg-brand px-4 text-sm font-semibold text-white active:scale-95"
          >
            记录
          </button>
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-muted">{insight}</p>
      </div>
    </section>
  )
}
