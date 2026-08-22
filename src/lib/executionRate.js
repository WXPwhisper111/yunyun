/** @typedef {'ok' | 'adjust' | 'slip'} DietStatus */

const STATUS_SCORE = { ok: 1, adjust: 0.5, slip: 0 }

/**
 * @param {Record<string, { status: DietStatus }>} dailyLog
 * @param {string} [anchorDate] YYYY-MM-DD
 */
export function calcWeeklyExecution(dailyLog, anchorDate) {
  const anchor = anchorDate ? new Date(anchorDate + 'T12:00:00') : new Date()
  const days = []

  for (let i = 6; i >= 0; i--) {
    const d = new Date(anchor)
    d.setDate(d.getDate() - i)
    days.push(d.toISOString().slice(0, 10))
  }

  const logged = days.filter((d) => dailyLog?.[d]?.status)
  if (!logged.length) {
    return { rate: null, loggedDays: 0, totalDays: 7, hint: '本周还没饮食打卡，完成今日打卡后这里会显示执行率。' }
  }

  const score = logged.reduce((sum, d) => sum + (STATUS_SCORE[dailyLog[d].status] ?? 0), 0)
  const rate = Math.round((score / logged.length) * 100)

  let hint
  if (rate >= 80) hint = '节奏不错，按班次吃稳就行。'
  else if (rate >= 50) hint = '有起伏很正常，下一餐回到方案就好。'
  else hint = '这周偏难，先稳住一餐结构，别跟自己较劲。'

  const okCount = logged.filter((d) => dailyLog[d].status === 'ok').length
  const adjustCount = logged.filter((d) => dailyLog[d].status === 'adjust').length
  const slipCount = logged.filter((d) => dailyLog[d].status === 'slip').length

  return { rate, loggedDays: logged.length, totalDays: 7, hint, okCount, adjustCount, slipCount }
}

export const DIET_STATUS_OPTIONS = [
  { value: 'ok', icon: '✅', label: '按建议吃了', sub: '大体跟着班次方案走' },
  { value: 'adjust', icon: '🔧', label: '有调整但还行', sub: '换菜、少吃或多吃了点' },
  { value: 'slip', icon: '🍰', label: '没控制住', sub: '外卖、零食或吃撑了' },
]
