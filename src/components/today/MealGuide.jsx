import { useState } from 'react'
import { Check } from 'lucide-react'

function MealCard({ node, done, onToggle }) {
  const [planIdx, setPlanIdx] = useState(0)
  const plan = node.plans[planIdx] || node.plans[0]

  return (
    <article className="rounded-2xl bg-white px-4 py-3.5 ring-1 ring-line/70 transition hover:ring-brand/20">
      <div className="mb-2.5 flex items-baseline justify-between gap-2">
        <div>
          <p className="text-[11px] font-medium text-brand">
            {node.time} · {node.title}
          </p>
          {node.tag && (
            <p className="mt-0.5 text-xs text-muted">{node.tag}</p>
          )}
        </div>
        <button
          type="button"
          onClick={onToggle}
          className={`flex h-11 min-w-11 items-center justify-center rounded-xl px-3 text-xs font-semibold transition active:scale-95 ${
            done
              ? 'bg-ok/15 text-ok'
              : 'bg-brand-soft text-brand'
          }`}
          aria-pressed={done}
        >
          {done ? (
            <>
              <Check size={16} className="mr-1" />
              已吃
            </>
          ) : (
            '打卡'
          )}
        </button>
      </div>

      {node.plans.length > 1 && (
        <div className="mb-2.5 flex flex-wrap gap-1.5">
          {node.plans.map((p, i) => (
            <button
              key={p.tab}
              type="button"
              onClick={() => setPlanIdx(i)}
              className={`min-h-9 rounded-full px-3 text-xs font-medium transition ${
                i === planIdx
                  ? 'bg-brand text-white'
                  : 'bg-[#f3f4f6] text-muted'
              }`}
            >
              {p.tab}
            </button>
          ))}
        </div>
      )}

      <ul className="space-y-1.5">
        {plan.foods.map((f) => (
          <li key={f.l + f.v} className="flex gap-2 text-sm leading-snug">
            <span className="w-10 shrink-0 text-xs text-muted">{f.l}</span>
            <span className="text-ink">{f.v}</span>
          </li>
        ))}
      </ul>

      {node.avoid && (
        <p className="mt-2 text-xs text-red-500">少碰：{node.avoid}</p>
      )}
    </article>
  )
}

export default function MealGuide({ shift, mealDone, mealKey, onToggleMeal }) {
  return (
    <section>
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-ink">今日怎么吃</h2>
        <span className="text-[11px] text-muted">{shift.time}</span>
      </div>
      <div className="space-y-2.5">
        {shift.nodes.map((node) => {
          const key = mealKey(shift.id, node.id)
          return (
            <MealCard
              key={node.id}
              node={node}
              done={!!mealDone[key]}
              onToggle={() => onToggleMeal(key)}
            />
          )
        })}
      </div>
    </section>
  )
}
