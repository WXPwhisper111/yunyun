/**
 * @param {import('../hooks/useAppData').AppData} data
 * @param {{ rate: number | null }} weekly
 */
export function computeAchievements(data, weekly) {
  const records = data.records?.length || 0
  const streak = data.streak || 0
  const weights = data.weights?.length || 0
  const waists = data.waists?.length || 0
  const foods = data.customFoods?.length || 0
  const level = data.totalExp || 0
  const proteinDays = Object.values(data.dailyLog || {}).filter(
    (e) => e.items?.protein,
  ).length
  const mealCount = Object.keys(data.mealDone || {}).length

  const defs = [
    {
      id: 'first_checkin',
      icon: '🌱',
      title: '迈出第一步',
      desc: '完成第一次打卡',
      done: records >= 1,
    },
    {
      id: 'streak_3',
      icon: '🔥',
      title: '三天不断',
      desc: '连续打卡 3 天',
      done: streak >= 3,
    },
    {
      id: 'streak_7',
      icon: '⚡',
      title: '一周战士',
      desc: '连续打卡 7 天',
      done: streak >= 7,
    },
    {
      id: 'protein_5',
      icon: '🥚',
      title: '蛋白到位',
      desc: '累计 5 天吃到蛋/肉/豆',
      done: proteinDays >= 5,
    },
    {
      id: 'exec_80',
      icon: '🎯',
      title: '执行标兵',
      desc: '本周执行率 ≥ 80%',
      done: weekly.rate !== null && weekly.rate >= 80,
    },
    {
      id: 'weight_5',
      icon: '⚖️',
      title: '数据党',
      desc: '记录体重 5 次',
      done: weights >= 5,
    },
    {
      id: 'waist_3',
      icon: '📏',
      title: '围度追踪',
      desc: '记录腰围 3 次',
      done: waists >= 3,
    },
    {
      id: 'foods_3',
      icon: '🍱',
      title: '食堂地图',
      desc: '添加 3 个自定义食物',
      done: foods >= 3,
    },
    {
      id: 'meal_10',
      icon: '✅',
      title: '餐餐打卡',
      desc: '累计完成 10 餐打卡',
      done: mealCount >= 10,
    },
    {
      id: 'lv3',
      icon: '💪',
      title: '自律达人',
      desc: '升到 Lv.3',
      done: level >= 300,
    },
  ]

  const unlocked = defs.filter((d) => d.done).length
  return { defs, unlocked, total: defs.length }
}
