import { CHECKIN_EXP } from '../data/levels.js'
import { calculateStreak } from './date.js'

export function sameData(left, right) {
  if (left === right) return true
  if (left == null || right == null || typeof left !== 'object' || typeof right !== 'object') return false
  if (Array.isArray(left) !== Array.isArray(right)) return false
  if (Array.isArray(left)) {
    return left.length === right.length && left.every((value, index) => sameData(value, right[index]))
  }
  const leftKeys = Object.keys(left).sort()
  const rightKeys = Object.keys(right).sort()
  return leftKeys.length === rightKeys.length && leftKeys.every((key, index) => (
    key === rightKeys[index] && sameData(left[key], right[key])
  ))
}

// A pending local edit wins when both devices changed the same value since base.
const pick = (base, local, remote) => sameData(base, local) ? remote : local

function mergeObject(base = {}, local = {}, remote = {}) {
  const result = {}
  for (const key of new Set([...Object.keys(base), ...Object.keys(local), ...Object.keys(remote)])) {
    const chosen = pick(base[key], local[key], remote[key])
    if (chosen !== undefined) result[key] = chosen
  }
  return result
}

function byDate(items = []) {
  return Object.fromEntries(items.map((item) => [item.date, item]))
}

function mergeDated(base, local, remote) {
  return Object.values(mergeObject(byDate(base), byDate(local), byDate(remote)))
    .sort((left, right) => left.date.localeCompare(right.date))
}

function byId(items = []) {
  return Object.fromEntries(items.filter((item) => item?.id).map((item) => [item.id, item]))
}

/** Three-way merge of the last synced copy, current device, and latest cloud copy. */
export function mergeAppData(base = {}, local = {}, remote = {}) {
  const records = [...new Set([...(local.records || []), ...(remote.records || [])])].sort()
  const baseFoods = byId(base.customFoods)
  const localFoods = byId(local.customFoods)
  const remoteFoods = byId(remote.customFoods)
  const deleted = new Set([
    ...(base.deletedCustomFoodIds || []),
    ...(local.deletedCustomFoodIds || []),
    ...(remote.deletedCustomFoodIds || []),
  ])
  for (const id of Object.keys(baseFoods)) {
    if (!(id in localFoods) || !(id in remoteFoods)) deleted.add(id)
  }
  const customFoods = Object.values(mergeObject(baseFoods, localFoods, remoteFoods))
    .filter((food) => !deleted.has(food.id))

  const addedRecords = records.filter((date) => !(base.records || []).includes(date)).length
  const totalExp = Math.max(
    base.totalExp || 0,
    local.totalExp || 0,
    remote.totalExp || 0,
    (base.totalExp || 0) + addedRecords * CHECKIN_EXP,
  )

  return {
    ...remote,
    ...local,
    totalExp,
    records,
    streak: calculateStreak(records),
    weights: mergeDated(base.weights, local.weights, remote.weights),
    waists: mergeDated(base.waists, local.waists, remote.waists),
    profile: mergeObject(base.profile, local.profile, remote.profile),
    mealDone: mergeObject(base.mealDone, local.mealDone, remote.mealDone),
    dailyLog: mergeObject(base.dailyLog, local.dailyLog, remote.dailyLog),
    lastShift: pick(base.lastShift, local.lastShift, remote.lastShift) ?? 0,
    welcomed: pick(base.welcomed, local.welcomed, remote.welcomed) ?? false,
    customFoods,
    deletedCustomFoodIds: [...deleted],
  }
}

/** First launch after upgrading an older client: preserve independent records, prefer cloud conflicts. */
export function mergeLegacyAppData(local, remote) {
  return mergeAppData({}, remote, local)
}

/** Keep edits made while a write was pending; rebase on the returned cloud revision. */
export function reconcileWriteResult(base, submitted, current, result) {
  if (result.ok) {
    return { base: submitted, local: current, revision: result.revision }
  }
  return {
    base: result.remote.payload,
    local: mergeAppData(base, current, result.remote.payload),
    revision: result.remote.revision,
  }
}
