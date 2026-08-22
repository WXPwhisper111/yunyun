import { useMemo } from 'react'
import { calcWeeklyExecution } from '../../lib/executionRate'
import { computeAchievements } from '../../lib/achievements'

export default function AchievementsPanel({ data }) {
  const weekly = useMemo(() => calcWeeklyExecution(data.dailyLog || {}), [data.dailyLog])
  const { defs, unlocked, total } = useMemo(
    () => computeAchievements(data, weekly),
    [data, weekly],
  )

  return (
    <section className="mb-5">
      <div className="mb-2 flex items-baseline justify-between">
        <h2 className="text-sm font-semibold text-ink">成就徽章</h2>
        <span className="text-xs text-muted">
          {unlocked}/{total}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {defs.map((a) => (
          <div
            key={a.id}
            className={`rounded-2xl px-3 py-3 ring-1 transition ${
              a.done
                ? 'bg-gradient-to-br from-brand-soft to-white ring-brand/20 animate-fade-in'
                : 'bg-gray-50 ring-line/50 opacity-60'
            }`}
          >
            <div className="text-xl">{a.done ? a.icon : '🔒'}</div>
            <p className="mt-1 text-sm font-semibold text-ink">{a.title}</p>
            <p className="mt-0.5 text-[10px] leading-snug text-muted">{a.desc}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
