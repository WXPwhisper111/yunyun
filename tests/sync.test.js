import test from 'node:test'
import assert from 'node:assert/strict'
import { calculateStreak, localDate } from '../src/lib/date.js'
import { mergeAppData, reconcileWriteResult, sameData } from '../src/lib/mergeAppData.js'

const seed = () => ({
  totalExp: 20,
  records: ['2026-10-14'],
  streak: 1,
  weights: [],
  waists: [],
  profile: { height: 160 },
  welcomed: false,
  lastShift: 0,
  mealDone: {},
  dailyLog: {},
  customFoods: [],
  deletedCustomFoodIds: [],
})

test('semantic equality ignores JSON object key order', () => {
  assert.equal(sameData({ a: 1, b: { x: 2, y: 3 } }, { b: { y: 3, x: 2 }, a: 1 }), true)
})

test('two devices preserve edits to different fields', () => {
  const base = seed()
  const local = { ...base, profile: { height: 160, targetWeight: 58 } }
  const remote = { ...base, lastShift: 2 }
  const merged = mergeAppData(base, local, remote)
  assert.equal(merged.profile.targetWeight, 58)
  assert.equal(merged.lastShift, 2)
})

test('pending local edit wins when both devices changed the same field', () => {
  const base = seed()
  const local = { ...base, lastShift: 1 }
  const remote = { ...base, lastShift: 2 }
  assert.equal(mergeAppData(base, local, remote).lastShift, 1)
})

test('a deleted food does not reappear from a stale device', () => {
  const food = { id: 'food-1', name: '豆腐', category: 'protein' }
  const base = { ...seed(), customFoods: [food] }
  const local = { ...base, customFoods: [], deletedCustomFoodIds: ['food-1'] }
  const merged = mergeAppData(base, local, base)
  assert.deepEqual(merged.customFoods, [])
  assert.deepEqual(merged.deletedCustomFoodIds, ['food-1'])
  assert.deepEqual(mergeAppData(base, base, merged).customFoods, [])
})

test('two devices checking in on different dates earn both rewards', () => {
  const base = seed()
  const local = { ...base, records: [...base.records, '2026-10-15'], totalExp: 40 }
  const remote = { ...base, records: [...base.records, '2026-10-16'], totalExp: 40 }
  const merged = mergeAppData(base, local, remote)
  assert.deepEqual(merged.records, ['2026-10-14', '2026-10-15', '2026-10-16'])
  assert.equal(merged.totalExp, 60)
})

test('two devices checking in on the same date only earn one reward', () => {
  const base = seed()
  const local = { ...base, records: [...base.records, '2026-10-15'], totalExp: 40 }
  const remote = { ...base, records: [...base.records, '2026-10-15'], totalExp: 40 }
  const merged = mergeAppData(base, local, remote)
  assert.equal(merged.records.length, 2)
  assert.equal(merged.totalExp, 40)
})

test('an edit made while a write is in flight remains pending after success', () => {
  const base = seed()
  const submitted = { ...base, lastShift: 1 }
  const current = { ...submitted, profile: { ...submitted.profile, targetWeight: 58 } }
  const next = reconcileWriteResult(base, submitted, current, { ok: true, revision: 2 })
  assert.equal(next.base.lastShift, 1)
  assert.equal(next.local.profile.targetWeight, 58)
  assert.equal(sameData(next.local, next.base), false)
})

test('stale write rebases a pending local edit on the latest cloud copy', () => {
  const base = seed()
  const submitted = { ...base, lastShift: 1 }
  const current = { ...submitted, profile: { ...submitted.profile, targetWeight: 58 } }
  const remote = { ...base, mealDone: { '2026-10-15_day_lunch': true } }
  const next = reconcileWriteResult(base, submitted, current, {
    ok: false,
    remote: { payload: remote, revision: 2 },
  })
  assert.equal(next.local.lastShift, 1)
  assert.equal(next.local.profile.targetWeight, 58)
  assert.equal(next.local.mealDone['2026-10-15_day_lunch'], true)
})

test('local calendar dates and streaks honor day boundaries and missed days', () => {
  assert.equal(localDate(new Date(2026, 9, 15, 0, 30)), '2026-10-15')
  assert.equal(calculateStreak(['2026-10-13', '2026-10-14'], '2026-10-15'), 2)
  assert.equal(calculateStreak(['2026-10-13'], '2026-10-15'), 0)
  assert.equal(calculateStreak(['2026-10-13', '2026-10-15'], '2026-10-15'), 1)
})
