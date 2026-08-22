import { isCloudEnabled, supabase, USER_ID } from './supabase'

/** @typedef {import('../hooks/useAppData').AppData} AppData */

const SYNC_META_KEY = 'yunyun_sync_meta'

/**
 * 合并本地与云端：记录/体重按日期去重，标量取较新一方
 * @param {AppData} local
 * @param {AppData} remote
 * @param {string} remoteUpdatedAt ISO
 */
export function mergeAppData(local, remote, remoteUpdatedAt) {
  const localMeta = getSyncMeta()
  const localTime = localMeta.updatedAt ? Date.parse(localMeta.updatedAt) : 0
  const remoteTime = Date.parse(remoteUpdatedAt) || 0

  const records = [...new Set([...(local.records || []), ...(remote.records || [])])].sort()
  const weightMap = new Map()
  ;[...(remote.weights || []), ...(local.weights || [])].forEach((w) => {
    const prev = weightMap.get(w.date)
    if (!prev || w.value !== undefined) weightMap.set(w.date, w)
  })
  const weights = [...weightMap.values()].sort((a, b) => a.date.localeCompare(b.date))

  const waistMap = new Map()
  ;[...(remote.waists || []), ...(local.waists || [])].forEach((w) => {
    const prev = waistMap.get(w.date)
    if (!prev || w.value !== undefined) waistMap.set(w.date, w)
  })
  const waists = [...waistMap.values()].sort((a, b) => a.date.localeCompare(b.date))

  const mealDone = { ...(remote.mealDone || {}), ...(local.mealDone || {}) }

  const scalarFromRemote = remoteTime >= localTime
  const base = scalarFromRemote ? remote : local
  const other = scalarFromRemote ? local : remote

  const dailyLog = scalarFromRemote
    ? { ...(local.dailyLog || {}), ...(remote.dailyLog || {}) }
    : { ...(remote.dailyLog || {}), ...(local.dailyLog || {}) }

  const foodMap = new Map()
  const foodOrder = scalarFromRemote
    ? [...(local.customFoods || []), ...(remote.customFoods || [])]
    : [...(remote.customFoods || []), ...(local.customFoods || [])]
  foodOrder.forEach((f) => {
    if (f?.id) foodMap.set(f.id, f)
  })
  const customFoods = [...foodMap.values()]

  const profile = {
    ...(other.profile || {}),
    ...(base.profile || {}),
  }

  return {
    totalExp: Math.max(local.totalExp || 0, remote.totalExp || 0),
    streak: Math.max(local.streak || 0, remote.streak || 0),
    welcomed: base.welcomed || other.welcomed,
    lastShift: base.lastShift ?? other.lastShift ?? 0,
    records,
    weights,
    waists,
    profile,
    mealDone,
    dailyLog,
    customFoods,
  }
}

function getSyncMeta() {
  try {
    return JSON.parse(localStorage.getItem(SYNC_META_KEY) || '{}')
  } catch {
    return {}
  }
}

function setSyncMeta(updatedAt) {
  localStorage.setItem(SYNC_META_KEY, JSON.stringify({ updatedAt }))
}

/** @returns {Promise<AppData | null>} */
export async function pullFromCloud() {
  if (!isCloudEnabled || !supabase) return null

  const { data, error } = await supabase
    .from('app_state')
    .select('payload, updated_at')
    .eq('id', USER_ID)
    .maybeSingle()

  if (error || !data?.payload) return null
  return { payload: data.payload, updatedAt: data.updated_at }
}

/** @param {AppData} payload */
export async function pushToCloud(payload) {
  if (!isCloudEnabled || !supabase) return false

  const now = new Date().toISOString()
  const { error } = await supabase.from('app_state').upsert({
    id: USER_ID,
    payload,
    updated_at: now,
  })

  if (!error) setSyncMeta(now)
  return !error
}
