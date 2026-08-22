import { useState } from 'react'
import TodayHeader from './TodayHeader'
import ShiftPicker from './ShiftPicker'
import MealGuide from './MealGuide'
import { HungerFab, HungerSheet } from './HungerFab'
import CheckinSheet from './CheckinSheet'
import MicroExerciseCard from './MicroExerciseCard'
import { SHIFTS } from '../../data/shifts'

export default function TodayTab({
  data,
  level,
  checkedInToday,
  mealKey,
  onShift,
  onToggleMeal,
  onCheckinConfirm,
  showFab,
}) {
  const [hungerOpen, setHungerOpen] = useState(false)
  const [checkinOpen, setCheckinOpen] = useState(false)
  const shiftIdx = data.lastShift || 0
  const shift = SHIFTS[shiftIdx]

  return (
    <>
      <TodayHeader
        level={level}
        totalExp={data.totalExp}
        streak={data.streak}
        checkedIn={checkedInToday}
        dailyLog={data.dailyLog}
        onCheckin={() => {
          if (!checkedInToday) setCheckinOpen(true)
        }}
      />
      <ShiftPicker
        shifts={SHIFTS}
        current={shiftIdx}
        onChange={onShift}
      />
      <MealGuide
        shift={shift}
        mealDone={data.mealDone || {}}
        mealKey={mealKey}
        onToggleMeal={onToggleMeal}
      />
      <MicroExerciseCard shiftId={shift.id} />

      {showFab && <HungerFab onClick={() => setHungerOpen(true)} />}
      <HungerSheet open={hungerOpen} onClose={() => setHungerOpen(false)} />
      <CheckinSheet
        open={checkinOpen}
        onClose={() => setCheckinOpen(false)}
        dayLabel={`Day ${data.streak + (checkedInToday ? 0 : 1)}`}
        onConfirm={(entry) => {
          onCheckinConfirm(entry)
          setCheckinOpen(false)
        }}
      />
    </>
  )
}
