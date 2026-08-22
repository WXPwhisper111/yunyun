/** GI 等级 */
export const GI_LEVELS = {
  low: { label: '低', color: 'text-emerald-600', bg: 'bg-emerald-50' },
  mid: { label: '中', color: 'text-amber-600', bg: 'bg-amber-50' },
  high: { label: '高', color: 'text-rose-600', bg: 'bg-rose-50' },
}

/** @param {number} gi */
export function giToLevel(gi) {
  if (gi <= 55) return 'low'
  if (gi <= 69) return 'mid'
  return 'high'
}

/**
 * 主食 GI 速查（公共参考值，同食物不同做法）
 * 来源：常见食物 GI 表（中国食物成分表 / 国际 GI 数据库取整）
 */
export const GI_GROUPS = [
  {
    id: 'rice',
    name: '米饭',
    emoji: '🍚',
    category: 'staple',
    nurseTip: '小夜上班前那顿，糙米饭或冷藏再加热的白米饭，比刚出锅白米饭更稳。',
    variants: [
      { name: '白米饭（热）', gi: 83, tip: '搭配一掌心肉 + 蔬菜，别空着吃' },
      { name: '糙米饭', gi: 55, tip: '夜班前优选，饱腹感更久' },
      { name: '杂粮饭', gi: 58, tip: '和白饭比更耐饿，食堂有就选' },
      { name: '冷藏再加热米饭', gi: 53, tip: '抗性淀粉增加，升糖更慢（隔夜饭也行）' },
    ],
  },
  {
    id: 'noodle',
    name: '面条',
    emoji: '🍜',
    category: 'staple',
    nurseTip: '面可以吃，关键是少浇汁、多加蛋和菜。',
    variants: [
      { name: '白面条（热汤）', gi: 81, tip: '汤少喝浓的，面吃大半碗即可' },
      { name: '全麦面', gi: 59, tip: '比白面稳，配肉丝更扛饿' },
      { name: '荞麦面', gi: 54, tip: '凉拌少油版更适合夏天班' },
      { name: '凉拌面（少酱）', gi: 46, tip: '酱减半，加黄瓜丝和蛋' },
    ],
  },
  {
    id: 'potato',
    name: '土豆',
    emoji: '🥔',
    category: 'staple',
    nurseTip: '土豆当主食时，做法比品种更影响升糖。',
    variants: [
      { name: '土豆泥', gi: 87, tip: '升糖快，小份即可，配肉' },
      { name: '烤土豆', gi: 78, tip: '比泥好一点，别蘸太多酱' },
      { name: '水煮/蒸土豆块', gi: 65, tip: '当主食替换半碗饭' },
      { name: '冷土豆沙拉', gi: 56, tip: '冷却后抗性淀粉多，更友好' },
    ],
  },
  {
    id: 'bread',
    name: '面包 / 馒头',
    emoji: '🥖',
    category: 'staple',
    nurseTip: '白馒头不是不能吃，配蛋和菜，别单啃。',
    variants: [
      { name: '白馒头', gi: 88, tip: '半个 + 蛋/豆腐，别配甜豆浆' },
      { name: '全麦吐司', gi: 69, tip: '比白面包稳，夹鸡胸很好' },
      { name: '法棍/白面包', gi: 95, tip: '快升糖，班中加餐不推荐' },
      { name: '燕麦面包', gi: 55, tip: '早餐或下班轻食可选' },
    ],
  },
  {
    id: 'sweet_potato',
    name: '红薯 / 紫薯',
    emoji: '🍠',
    category: 'staple',
    nurseTip: '粗粮优选，小夜前一餐扎实吃很合适。',
    variants: [
      { name: '蒸红薯', gi: 77, tip: '一个拳头大小，配蛋白' },
      { name: '烤红薯', gi: 82, tip: '比蒸略高，别超大个' },
      { name: '紫薯', gi: 63, tip: '比红薯略低，饱腹感好' },
      { name: '红薯干（少量）', gi: 70, tip: '加工品糖分集中，少量当加餐' },
    ],
  },
  {
    id: 'corn',
    name: '玉米',
    emoji: '🌽',
    category: 'staple',
    nurseTip: '抽屉常备，比饼干扛饿，夜班友好。',
    variants: [
      { name: '甜玉米（煮）', gi: 55, tip: '一根当半份主食' },
      { name: '糯玉米', gi: 70, tip: '比甜玉米升糖快一点' },
      { name: '玉米碴粥', gi: 52, tip: '软烂好消化，大夜下班可吃' },
    ],
  },
  {
    id: 'oat',
    name: '燕麦',
    emoji: '🥣',
    category: 'staple',
    nurseTip: '即食燕麦干嚼也行，护士站没热水时的备选。',
    variants: [
      { name: '即食燕麦片', gi: 83, tip: '配奶或酸奶，别加糖' },
      { name: '钢切燕麦（煮）', gi: 55, tip: '更耐饿，在家吃优选' },
      { name: '隔夜燕麦', gi: 48, tip: '冷藏过夜，升糖更慢' },
    ],
  },
  {
    id: 'porridge',
    name: '粥',
    emoji: '🥣',
    category: 'staple',
    nurseTip: '大夜下班后温粥好睡，记得加蛋。',
    variants: [
      { name: '白米粥', gi: 69, tip: '稀粥升糖快，加蛋或肉松' },
      { name: '杂粮粥', gi: 52, tip: '比白粥稳，配咸菜少盐' },
      { name: '肉粥', gi: 61, tip: '有蛋白更好，别超大碗' },
    ],
  },
  {
    id: 'pasta_rice',
    name: '米粉 / 河粉',
    emoji: '🍝',
    category: 'staple',
    nurseTip: '汤粉少喝汤，干拌少酱。',
    variants: [
      { name: '汤河粉', gi: 76, tip: '汤喝一半，加青菜' },
      { name: '干炒粉（少油）', gi: 68, tip: '油大就沥一下' },
      { name: '凉皮（少辣油）', gi: 50, tip: '夏天食堂清爽选' },
    ],
  },
]

export const GI_CATEGORIES = [
  { id: 'all', label: '全部' },
  { id: 'staple', label: '主食' },
]

/** @param {string} query */
export function searchGiGroups(query) {
  const q = query.trim().toLowerCase()
  if (!q) return GI_GROUPS
  return GI_GROUPS.filter(
    (g) =>
      g.name.includes(q) ||
      g.variants.some((v) => v.name.includes(q)),
  )
}
