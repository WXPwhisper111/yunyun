export const LEVELS = [
  { lv: 1, exp: 0, title: '初出茅庐', icon: '🌱' },
  { lv: 2, exp: 100, title: '燃脂新手', icon: '🔥' },
  { lv: 3, exp: 300, title: '自律达人', icon: '💪' },
  { lv: 4, exp: 600, title: '钢铁意志', icon: '⚡' },
  { lv: 5, exp: 1000, title: '传奇勇者', icon: '👑' },
  { lv: 6, exp: 1500, title: '超凡入圣', icon: '✨' },
]

export const CHECKIN_EXP = 20
export const STORAGE_KEY = 'yunyun_fatloss_v7'

export function getLevel(exp) {
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (exp >= LEVELS[i].exp) {
      return { cur: LEVELS[i], next: LEVELS[i + 1] || null }
    }
  }
  return { cur: LEVELS[0], next: LEVELS[1] }
}
