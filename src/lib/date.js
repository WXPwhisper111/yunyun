/** Local calendar date in YYYY-MM-DD format. */
export function localDate(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function shiftDate(dateString, days) {
  const date = new Date(`${dateString}T12:00:00`)
  date.setDate(date.getDate() + days)
  return localDate(date)
}

export function calculateStreak(records, anchorDate = localDate()) {
  const dates = new Set(records || [])
  let cursor = dates.has(anchorDate) ? anchorDate : shiftDate(anchorDate, -1)
  if (!dates.has(cursor)) return 0

  let streak = 0
  while (dates.has(cursor)) {
    streak += 1
    cursor = shiftDate(cursor, -1)
  }
  return streak
}
