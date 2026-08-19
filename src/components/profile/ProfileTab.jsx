import StatusCard from './StatusCard'
import WeightPanel from './WeightPanel'
import RulesPanel from './RulesPanel'

export default function ProfileTab({ data, level, onAddWeight }) {
  return (
    <>
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-brand text-lg text-white">
          {level.cur.icon}
        </div>
        <div>
          <h1 className="text-lg font-bold text-ink">档案</h1>
          <p className="text-xs text-muted">
            Lv.{level.cur.lv} · {level.cur.title} · 🔥 {data.streak} 天
          </p>
        </div>
      </div>
      <StatusCard />
      <WeightPanel weights={data.weights} onAdd={onAddWeight} />
      <RulesPanel />
    </>
  )
}
