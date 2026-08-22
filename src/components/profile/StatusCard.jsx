import { calcWeeklyExecution } from '../../lib/executionRate'

const TAGS = [
  '临床护士 · 倒班模式',
  '能量稳态 · 循序减脂',
  '日间有劲 · 体态匀称',
]

const NOTE =
  '作息按白班 / 小夜 / 大夜切换。阶段重点：稳定供能与睡眠，体围与精力优先于单一体重读数。'

export default function StatusCard({ dailyLog }) {
  const weekly = calcWeeklyExecution(dailyLog || {})

  return (
    <section className="mb-5">
      <h2 className="mb-2 text-sm font-semibold text-ink">云云的状态卡</h2>
      <div className="rounded-2xl bg-white px-4 py-4 ring-1 ring-line/70">
        {weekly.rate !== null && (
          <div className="mb-3 rounded-xl bg-brand-soft px-3 py-2.5">
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-medium text-brand">本周执行率</span>
              <span className="text-lg font-bold text-brand">{weekly.rate}%</span>
            </div>
            <p className="mt-1 text-[11px] text-brand/80">
              {weekly.loggedDays} 天打卡 · 按建议 {weekly.okCount} · 调整 {weekly.adjustCount} · 失控 {weekly.slipCount}
            </p>
            <p className="mt-1.5 text-xs text-muted">{weekly.hint}</p>
          </div>
        )}
        {weekly.rate === null && (
          <p className="mb-3 text-xs text-muted">{weekly.hint}</p>
        )}
        <div className="flex flex-wrap gap-2">
          {TAGS.map((t) => (
            <span
              key={t}
              className="rounded-full bg-brand-soft px-3 py-1.5 text-xs font-medium text-brand"
            >
              {t}
            </span>
          ))}
        </div>
        <p className="mt-3 text-xs leading-relaxed text-muted">{NOTE}</p>
      </div>
    </section>
  )
}
