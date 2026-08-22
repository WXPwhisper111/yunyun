import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
} from 'chart.js'
import { Line } from 'react-chartjs-2'
import { useMemo, useState } from 'react'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip)

export default function WeightPanel({ weights, profile, onAdd }) {
  const [value, setValue] = useState('')

  const sorted = useMemo(
    () => [...weights].sort((a, b) => a.date.localeCompare(b.date)),
    [weights],
  )

  const target = profile?.targetWeight
  const start = profile?.startWeight

  const insight = useMemo(() => {
    if (sorted.length < 2) {
      if (target) return `目标 ${target} kg。建议周日早称一次，看趋势不看单日。`
      return '建议周日早称一次。看趋势，不看单日水肿。'
    }
    const first = start || sorted[0].value
    const last = sorted[sorted.length - 1].value
    const diff = last - first
    const abs = Math.abs(diff).toFixed(1)
    let base
    if (Math.abs(diff) < 0.3) base = `${first} → ${last} kg，几乎持平。稳住就好。`
    else if (diff < 0) base = `${first} → ${last} kg，约轻 ${abs} kg。继续按班次吃。`
    else base = `相对起点约 +${abs} kg。先排除大夜/生理期水肿。`
    if (target) {
      const toGo = (last - target).toFixed(1)
      if (last > target) return `${base} 距目标还差约 ${toGo} kg。`
      if (last <= target) return `${base} 已到/低于目标 ${target} kg，维持节奏。`
    }
    return base
  }, [sorted, target, start])

  const datasets = [
    {
      label: '体重',
      data: sorted.map((w) => w.value),
      borderColor: '#6d28d9',
      backgroundColor: 'rgba(109,40,217,0.08)',
      fill: true,
      tension: 0.35,
      pointRadius: 3,
      borderWidth: 2,
    },
  ]

  if (target && sorted.length) {
    datasets.push({
      label: '目标',
      data: sorted.map(() => target),
      borderColor: '#f59e0b',
      borderDash: [4, 4],
      pointRadius: 0,
      borderWidth: 1.5,
      fill: false,
      tension: 0,
    })
  }

  const chartData = {
    labels: sorted.map((w) => w.date.slice(5)),
    datasets,
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { display: false }, ticks: { font: { size: 10 } } },
      y: {
        beginAtZero: false,
        grid: { color: '#f3f4f6' },
        ticks: { font: { size: 10 } },
      },
    },
  }

  return (
    <section className="mb-5">
      <h2 className="mb-2 text-sm font-semibold text-ink">体重趋势</h2>
      <div className="rounded-2xl bg-white p-3 ring-1 ring-line/70">
        <div className="h-40">
          {sorted.length ? (
            <Line data={chartData} options={options} />
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-muted">
              还没有记录
            </div>
          )}
        </div>
        <div className="mt-3 flex gap-2">
          <input
            type="number"
            step="0.1"
            inputMode="decimal"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="今日体重 kg"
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
