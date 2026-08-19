import { useCallback, useEffect, useMemo, useState } from 'react'
import { CHECKIN_EXP, STORAGE_KEY, getLevel } from '../data/levels'

const today = () => new Date().toISOString().slice(0, 10)

const defaultData = () => ({
  totalExp: 0,
  records: [],
  streak: 0,
  weights: [],
  welcomed: false,
  lastShift: 0,
  mealDone: {},
})

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return { ...defaultData(), ...JSON.parse(raw) }
    const legacy = localStorage.getItem('yunyun_fatloss_v6') || localStorage.getItem('yunyun_fatloss_v5')
    if (legacy) {
      const parsed = JSON.parse(legacy)
      const migrated = { ...defaultData(), ...parsed, mealDone: parsed.mealDone || {} }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated))
      return migrated
    }
  } catch {
    /* ignore */
  }
  return defaultData()
}

export function useAppData() {
  const [data, setData] = useState(load)
  const [prevLv, setPrevLv] = useState(() => getLevel(load().totalExp).cur.lv)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  }, [data])

  const level = useMemo(() => getLevel(data.totalExp), [data.totalExp])
  const checkedInToday = data.records.includes(today())

  const patch = useCallback((fn) => {
    setData((d) => (typeof fn === 'function' ? fn(d) : { ...d, ...fn }))
  }, [])

  const setShift = useCallback((i) => {
    patch({ lastShift: i })
  }, [patch])

  const toggleMeal = useCallback((key) => {
    patch((d) => {
      const mealDone = { ...(d.mealDone || {}) }
      if (mealDone[key]) delete mealDone[key]
      else mealDone[key] = true
      return { ...d, mealDone }
    })
  }, [patch])

  const confirmCheckin = useCallback(() => {
    const y = new Date(Date.now() - 86400000).toISOString().slice(0, 10)
    let leveledUp = null
    patch((d) => {
      if (d.records.includes(today())) return d
      const streak = d.records.includes(y) ? d.streak + 1 : 1
      const totalExp = d.totalExp + CHECKIN_EXP
      const next = {
        ...d,
        streak,
        totalExp,
        records: [...d.records, today()],
      }
      const nl = getLevel(totalExp).cur
      if (nl.lv > prevLv) leveledUp = nl
      return next
    })
    if (leveledUp) setPrevLv(leveledUp.lv)
    return leveledUp
  }, [patch, prevLv])

  const addWeight = useCallback((value) => {
    const v = parseFloat(value)
    if (!v || v <= 0) return false
    const d = today()
    patch((data) => {
      const weights = [...data.weights]
      const idx = weights.findIndex((w) => w.date === d)
      if (idx >= 0) weights[idx] = { date: d, value: v }
      else weights.push({ date: d, value: v })
      return { ...data, weights }
    })
    return true
  }, [patch])

  const dismissWelcome = useCallback(() => {
    patch({ welcomed: true })
  }, [patch])

  const mealKey = useCallback(
    (shiftId, nodeId) => `${today()}_${shiftId}_${nodeId}`,
    [],
  )

  return {
    data,
    level,
    checkedInToday,
    setShift,
    toggleMeal,
    confirmCheckin,
    addWeight,
    dismissWelcome,
    mealKey,
    today: today(),
  }
}
