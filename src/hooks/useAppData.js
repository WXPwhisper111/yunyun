import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CHECKIN_EXP, STORAGE_KEY, getLevel } from '../data/levels'
import { mergeAppData, pullFromCloud, pushToCloud } from '../lib/sync'
import { isCloudEnabled } from '../lib/supabase'

const today = () => new Date().toISOString().slice(0, 10)

/** @typedef {'staple'|'protein'|'veggie'|'extra'} FoodCategory */
/** @typedef {{ id: string, name: string, category: FoodCategory, gi?: number }} CustomFood */
/** @typedef {'ok'|'adjust'|'slip'} DietStatus */
/** @typedef {{ status: DietStatus, items?: Record<string, boolean> }} DailyEntry */

/** @typedef {{ height?: number, targetWeight?: number, startWeight?: number }} UserProfile */

/** @typedef {{
 *   totalExp: number,
 *   records: string[],
 *   streak: number,
 *   weights: { date: string, value: number }[],
 *   waists: { date: string, value: number }[],
 *   profile: UserProfile,
 *   welcomed: boolean,
 *   lastShift: number,
 *   mealDone: Record<string, boolean>,
 *   customFoods: CustomFood[],
 *   dailyLog: Record<string, DailyEntry>,
 * }} AppData */

const defaultData = () => ({
  totalExp: 0,
  records: [],
  streak: 0,
  weights: [],
  waists: [],
  profile: {},
  welcomed: false,
  lastShift: 0,
  mealDone: {},
  customFoods: [],
  dailyLog: {},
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
  const [syncState, setSyncState] = useState(
    isCloudEnabled ? 'syncing' : 'local',
  )
  const pushTimer = useRef(null)
  const hydrated = useRef(false)

  // 启动时从云端拉取并合并
  useEffect(() => {
    if (!isCloudEnabled) {
      setSyncState('local')
      hydrated.current = true
      return
    }

    let cancelled = false
    ;(async () => {
      setSyncState('syncing')
      const remote = await pullFromCloud()
      if (cancelled) return

      if (remote?.payload && Object.keys(remote.payload).length > 0) {
        const local = load()
        const merged = mergeAppData(local, remote.payload, remote.updatedAt)
        setData(merged)
        localStorage.setItem(STORAGE_KEY, JSON.stringify(merged))
        setSyncState('synced')
      } else {
        // 云端空：把本地推上去
        const local = load()
        await pushToCloud(local)
        setSyncState('synced')
      }
      hydrated.current = true
    })().catch(() => {
      if (!cancelled) setSyncState('offline')
      hydrated.current = true
    })

    return () => {
      cancelled = true
    }
  }, [])

  // 本地持久化 + 防抖上传
  useEffect(() => {
    if (!hydrated.current) return
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))

    if (!isCloudEnabled) return

    if (pushTimer.current) clearTimeout(pushTimer.current)
    pushTimer.current = setTimeout(async () => {
      setSyncState('syncing')
      const ok = await pushToCloud(data)
      setSyncState(ok ? 'synced' : 'offline')
    }, 800)

    return () => {
      if (pushTimer.current) clearTimeout(pushTimer.current)
    }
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

  const confirmCheckin = useCallback((entry) => {
    const y = new Date(Date.now() - 86400000).toISOString().slice(0, 10)
    const d0 = today()
    let leveledUp = null
    patch((d) => {
      if (d.records.includes(d0)) return d
      const streak = d.records.includes(y) ? d.streak + 1 : 1
      const totalExp = d.totalExp + CHECKIN_EXP
      const dailyLog = { ...(d.dailyLog || {}) }
      if (entry?.status) {
        dailyLog[d0] = { status: entry.status, items: entry.items || {} }
      }
      const next = {
        ...d,
        streak,
        totalExp,
        records: [...d.records, d0],
        dailyLog,
      }
      const nl = getLevel(totalExp).cur
      if (nl.lv > prevLv) leveledUp = nl
      return next
    })
    if (leveledUp) setPrevLv(leveledUp.lv)
    return leveledUp
  }, [patch, prevLv])

  const addCustomFood = useCallback((food) => {
    const trimmed = food.name?.trim()
    if (!trimmed) return false
    patch((d) => ({
      ...d,
      customFoods: [
        ...(d.customFoods || []),
        {
          id: crypto.randomUUID(),
          name: trimmed,
          category: food.category || 'staple',
          gi: food.gi,
        },
      ],
    }))
    return true
  }, [patch])

  const removeCustomFood = useCallback((id) => {
    patch((d) => ({
      ...d,
      customFoods: (d.customFoods || []).filter((f) => f.id !== id),
    }))
  }, [patch])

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

  const addWaist = useCallback((value) => {
    const v = parseFloat(value)
    if (!v || v <= 0) return false
    const d = today()
    patch((data) => {
      const waists = [...(data.waists || [])]
      const idx = waists.findIndex((w) => w.date === d)
      if (idx >= 0) waists[idx] = { date: d, value: v }
      else waists.push({ date: d, value: v })
      return { ...data, waists }
    })
    return true
  }, [patch])

  const updateProfile = useCallback((profile) => {
    patch((d) => ({
      ...d,
      profile: { ...(d.profile || {}), ...profile },
    }))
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
    today: today(),
  }
}
