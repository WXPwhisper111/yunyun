import { useState } from 'react'
import AppShell from './components/layout/AppShell'
import TodayTab from './components/today/TodayTab'
import IntelTab from './components/intel/IntelTab'
import ProfileTab from './components/profile/ProfileTab'
import { useAppData } from './hooks/useAppData'

function WelcomeModal({ open, onClose }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-6">
      <div className="w-full max-w-sm rounded-3xl bg-white px-6 py-7 text-center">
        <div className="text-4xl">🌟</div>
        <h2 className="mt-3 text-lg font-bold text-brand">嗨，云云</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          按班次吃饭、抽屉续命、饿了有急救包。
          <br />
          先吃稳睡好，再谈变轻。
        </p>
        <button
          type="button"
          onClick={onClose}
          className="mt-5 flex min-h-12 w-full items-center justify-center rounded-2xl bg-brand text-sm font-semibold text-white active:scale-[0.98]"
        >
          开始今天
        </button>
      </div>
    </div>
  )
}

function LevelUpModal({ level, onClose }) {
  if (!level) return null
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-6">
      <div className="w-full max-w-sm rounded-3xl bg-white px-6 py-7 text-center">
        <div className="text-4xl">🎉</div>
        <h2 className="mt-3 text-lg font-bold text-brand">
          升级到 Lv.{level.lv}
        </h2>
        <p className="mt-2 text-sm text-muted">
          晋升为「{level.title}」{level.icon}
        </p>
        <button
          type="button"
          onClick={onClose}
          className="mt-5 flex min-h-12 w-full items-center justify-center rounded-2xl bg-brand text-sm font-semibold text-white"
        >
          太棒了
        </button>
      </div>
    </div>
  )
}

export default function App() {
  const [tab, setTab] = useState('today')
  const [levelUp, setLevelUp] = useState(null)
  const {
    data,
    level,
    checkedInToday,
    syncState,
    setShift,
    toggleMeal,
    confirmCheckin,
    addWeight,
    addWaist,
    updateProfile,
    dismissWelcome,
    addCustomFood,
    removeCustomFood,
    mealKey,
  } = useAppData()

  return (
    <>
      <AppShell tab={tab} onTabChange={setTab}>
        {tab === 'today' && (
          <TodayTab
            data={data}
            level={level}
            checkedInToday={checkedInToday}
            mealKey={mealKey}
            onShift={setShift}
            onToggleMeal={toggleMeal}
            showFab
            onCheckinConfirm={(entry) => {
              const up = confirmCheckin(entry)
              if (up) setLevelUp(up)
            }}
          />
        )}
        {tab === 'intel' && (
          <IntelTab
            shiftIdx={data.lastShift || 0}
            customFoods={data.customFoods || []}
            onAddFood={addCustomFood}
            onRemoveFood={removeCustomFood}
          />
        )}
        {tab === 'profile' && (
          <ProfileTab
            data={data}
            level={level}
            syncState={syncState}
            onAddWeight={addWeight}
            onAddWaist={addWaist}
            onUpdateProfile={updateProfile}
          />
        )}
      </AppShell>

      <WelcomeModal open={!data.welcomed} onClose={dismissWelcome} />
      <LevelUpModal level={levelUp} onClose={() => setLevelUp(null)} />
    </>
  )
}
