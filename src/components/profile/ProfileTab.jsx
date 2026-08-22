import StatusCard from './StatusCard'
import BaselinePanel from './BaselinePanel'
import WeightPanel from './WeightPanel'
import MeasurementsPanel from './MeasurementsPanel'
import AchievementsPanel from './AchievementsPanel'
import ExportPanel from './ExportPanel'
import RulesPanel from './RulesPanel'

const SYNC_LABEL = {
  local: null,
  syncing: '同步中…',
  synced: '已同步',
  offline: '离线模式',
}

export default function ProfileTab({
  data,
  level,
  syncState,
  onAddWeight,
  onAddWaist,
  onUpdateProfile,
}) {
  const syncLabel = SYNC_LABEL[syncState]

  return (
    <>
      <div className="mb-4 flex items-center gap-3 animate-fade-in">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-brand to-violet-600 text-lg text-white shadow-sm shadow-brand/20">
          {level.cur.icon}
        </div>
        <div className="flex-1">
          <h1 className="text-lg font-bold text-ink">档案</h1>
          <p className="text-xs text-muted">
            Lv.{level.cur.lv} · {level.cur.title} · 🔥 {data.streak} 天
            {syncLabel && (
              <span className="ml-1.5 text-brand">· {syncLabel}</span>
            )}
          </p>
        </div>
      </div>
      <StatusCard dailyLog={data.dailyLog} />
      <BaselinePanel profile={data.profile} onSave={onUpdateProfile} />
      <WeightPanel
        weights={data.weights}
        profile={data.profile}
        onAdd={onAddWeight}
      />
      <MeasurementsPanel waists={data.waists} onAdd={onAddWaist} />
      <AchievementsPanel data={data} />
      <ExportPanel data={data} />
      <RulesPanel />
    </>
  )
}
