import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CHECKIN_EXP, STORAGE_KEY, getLevel } from '../data/levels'
import { calculateStreak, localDate } from '../lib/date'
import { mergeAppData, mergeLegacyAppData, reconcileWriteResult, sameData } from '../lib/mergeAppData'
import { isCloudEnabled } from '../lib/supabase'
import { getSyncMeta, pullFromCloud, pushToCloud, setSyncMeta } from '../lib/sync'

/** @typedef {'staple'|'protein'|'veggie'|'extra'} FoodCategory */
/** @typedef {{ id: string, name: string, category: FoodCategory, gi?: number }} CustomFood */
/** @typedef {'ok'|'adjust'|'slip'} DietStatus */
/** @typedef {{ status: DietStatus, items?: Record<string, boolean> }} DailyEntry */
/** @typedef {{ height?: number, targetWeight?: number, startWeight?: number }} UserProfile */
/** @typedef {{ totalExp: number, records: string[], streak: number, weights: { date: string, value: number }[], waists: { date: string, value: number }[], profile: UserProfile, welcomed: boolean, lastShift: number, mealDone: Record<string, boolean>, customFoods: CustomFood[], deletedCustomFoodIds: string[], dailyLog: Record<string, DailyEntry> }} AppData */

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
  deletedCustomFoodIds: [],
  dailyLog: {},
})

function normalizeData(raw) {
  const data = { ...defaultData(), ...raw }
  const records = [...new Set(data.records || [])].sort()
  return {
    ...data,
    records,
    totalExp: Math.max(data.totalExp || 0, records.length * CHECKIN_EXP),
    streak: calculateStreak(records),
  }
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return normalizeData(JSON.parse(raw))
    const legacy = localStorage.getItem('yunyun_fatloss_v6') || localStorage.getItem('yunyun_fatloss_v5')
    if (legacy) {
      const migrated = normalizeData(JSON.parse(legacy))
      localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated))
      return migrated
    }
  } catch {
    // Cloud hydration can recover a damaged local copy.
  }
  return defaultData()
}

export function useAppData() {
  const [data, setData] = useState(load)
  const [syncState, setSyncState] = useState(isCloudEnabled ? 'syncing' : 'local')
  const [isReady, setIsReady] = useState(!isCloudEnabled)
  const [initialMeta] = useState(getSyncMeta)
  const dataRef = useRef(data)
  const baseRef = useRef(initialMeta.basePayload || null)
  const revisionRef = useRef(initialMeta.revision ?? null)
  const readyRef = useRef(!isCloudEnabled)
  const activeRef = useRef(false)
  const runningRef = useRef(false)
  const refreshRef = useRef(false)
  const timerRef = useRef(null)
  const runSyncRef = useRef(null)

  const commitLocal = useCallback((next) => {
    if (sameData(dataRef.current, next)) return
    dataRef.current = next
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    setData(next)
  }, [])

  const saveBase = useCallback((payload, revision) => {
    baseRef.current = payload
    revisionRef.current = revision
    setSyncMeta({ revision, basePayload: payload })
  }, [])

  const runSync = useCallback(async () => {
    if (!isCloudEnabled || !readyRef.current || runningRef.current || !activeRef.current) return
    runningRef.current = true
    setSyncState('syncing')
    let failed = false
    try {
      if (refreshRef.current) {
        const remote = await pullFromCloud()
        if (!activeRef.current) return
        const merged = baseRef.current
          ? mergeAppData(baseRef.current, dataRef.current, remote.payload)
          : mergeLegacyAppData(dataRef.current, remote.payload)
        saveBase(remote.payload, remote.revision)
        commitLocal(normalizeData(merged))
        refreshRef.current = false
      }

      for (let attempt = 0; attempt < 8; attempt += 1) {
        const current = dataRef.current
        if (sameData(current, baseRef.current)) {
          if (refreshRef.current) return
          setSyncState('synced')
          return
        }

        const base = baseRef.current || {}
        const result = await pushToCloud(current, revisionRef.current)
        if (!activeRef.current) return
        const next = reconcileWriteResult(base, current, dataRef.current, result)
        saveBase(next.base, next.revision)
        if (!result.ok) commitLocal(normalizeData(next.local))
      }
      setSyncState('offline')
    } catch {
      failed = true
      refreshRef.current = true
      if (activeRef.current) setSyncState('offline')
    } finally {
      runningRef.current = false
      if (!failed && activeRef.current && refreshRef.current) {
        timerRef.current = setTimeout(() => runSyncRef.current?.(), 0)
      }
    }
  }, [commitLocal, saveBase])

  useEffect(() => {
    runSyncRef.current = runSync
  }, [runSync])

  const queueSync = useCallback((delay = 800) => {
    if (!isCloudEnabled || !readyRef.current || !activeRef.current) return
    if (timerRef.current) clearTimeout(timerRef.current)
    if (!sameData(dataRef.current, baseRef.current) || refreshRef.current) {
      setSyncState('syncing')
      timerRef.current = setTimeout(runSync, delay)
    }
  }, [runSync])

  useEffect(() => {
    activeRef.current = true
    if (!isCloudEnabled) {
      readyRef.current = true
      return () => { activeRef.current = false }
    }

    let cancelled = false
    ;(async () => {
      try {
        const remote = await pullFromCloud()
        if (cancelled) return
        const merged = baseRef.current
          ? mergeAppData(baseRef.current, dataRef.current, remote.payload)
          : mergeLegacyAppData(dataRef.current, remote.payload)
        saveBase(remote.payload, remote.revision)
        commitLocal(normalizeData(merged))
        setSyncState(sameData(dataRef.current, baseRef.current) ? 'synced' : 'syncing')
      } catch {
        if (cancelled) return
        refreshRef.current = true
        setSyncState('offline')
      } finally {
        if (!cancelled) {
          readyRef.current = true
          setIsReady(true)
          if (!refreshRef.current) queueSync()
        }
      }
    })()

    const onResume = () => {
      refreshRef.current = true
      queueSync(0)
    }
    const onVisible = () => {
      if (document.visibilityState === 'visible') onResume()
    }
    window.addEventListener('online', onResume)
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      cancelled = true
      activeRef.current = false
      readyRef.current = false
      if (timerRef.current) clearTimeout(timerRef.current)
      window.removeEventListener('online', onResume)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [commitLocal, queueSync, saveBase])

  useEffect(() => {
    if (isReady && isCloudEnabled) queueSync()
  }, [data, isReady, queueSync])

  const patch = useCallback((change) => {
    const next = typeof change === 'function' ? change(dataRef.current) : { ...dataRef.current, ...change }
    commitLocal(next)
    queueSync()
  }, [commitLocal, queueSync])

  const setShift = useCallback((index) => patch({ lastShift: index }), [patch])
  const toggleMeal = useCallback((key) => {
    patch((current) => ({
      ...current,
      mealDone: { ...(current.mealDone || {}), [key]: !current.mealDone?.[key] },
    }))
  }, [patch])

  const confirmCheckin = useCallback((entry) => {
    const date = localDate()
    const current = dataRef.current
    if (current.records.includes(date)) return null
    const previousLevel = getLevel(current.totalExp).cur
    const records = [...current.records, date].sort()
    const totalExp = current.totalExp + CHECKIN_EXP
    patch({
      records,
      totalExp,
      streak: calculateStreak(records, date),
      dailyLog: {
        ...(current.dailyLog || {}),
        [date]: { status: entry.status, items: entry.items || {} },
      },
    })
    const nextLevel = getLevel(totalExp).cur
    return nextLevel.lv > previousLevel.lv ? nextLevel : null
  }, [patch])

  const addCustomFood = useCallback((food) => {
    const name = food.name?.trim()
    if (!name) return false
    patch((current) => ({
      ...current,
      customFoods: [...(current.customFoods || []), {
        id: crypto.randomUUID(), name, category: food.category || 'staple', gi: food.gi,
      }],
    }))
    return true
  }, [patch])

  const removeCustomFood = useCallback((id) => {
    patch((current) => ({
      ...current,
      customFoods: (current.customFoods || []).filter((food) => food.id !== id),
      deletedCustomFoodIds: [...new Set([...(current.deletedCustomFoodIds || []), id])],
    }))
  }, [patch])

  const addMeasurement = useCallback((field, value) => {
    const number = Number(value)
    if (!Number.isFinite(number) || number <= 0) return false
    const date = localDate()
    patch((current) => ({
      ...current,
      [field]: [...(current[field] || []).filter((item) => item.date !== date), { date, value: number }]
        .sort((left, right) => left.date.localeCompare(right.date)),
    }))
    return true
  }, [patch])
  const addWeight = useCallback((value) => addMeasurement('weights', value), [addMeasurement])
  const addWaist = useCallback((value) => addMeasurement('waists', value), [addMeasurement])
  const updateProfile = useCallback((profile) => {
    patch((current) => ({ ...current, profile: { ...(current.profile || {}), ...profile } }))
  }, [patch])

  const level = useMemo(() => getLevel(data.totalExp), [data.totalExp])
  const checkedInToday = data.records.includes(localDate())
  const mealKey = useCallback((shiftId, nodeId) => `${localDate()}_${shiftId}_${nodeId}`, [])

  return {
    data, level, checkedInToday, syncState, isReady,
    setShift, toggleMeal, confirmCheckin, addWeight, addWaist,
    updateProfile, addCustomFood, removeCustomFood, mealKey,
    today: localDate(),
  }
}
