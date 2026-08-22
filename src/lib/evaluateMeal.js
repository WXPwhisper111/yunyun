import { GI_GROUPS, giToLevel } from '../data/gi'

/** @typedef {'day'|'small_night'|'big_night'|'emergency'} ShiftId */

const STAPLE_GI = {
  米饭: 83,
  '糙米/杂粮饭': 55,
  面条: 81,
  '米线/河粉': 76,
  粥: 69,
  馒头: 88,
  '花卷/包子': 85,
  红薯: 77,
  玉米: 55,
  土豆: 65,
  '芋头/山药': 54,
}

const PROTEIN_SCORE = {
  鸡肉: 3,
  鸡腿: 2,
  鸭肉: 2,
  牛肉: 3,
  瘦猪肉: 2,
  排骨: 1,
  鸡蛋: 3,
  豆腐: 2,
  '豆干/豆皮': 2,
  鱼: 3,
  虾: 3,
  内脏: 1,
}

/**
 * @param {{ staple: Set<string>, protein: Set<string>, veggie: Set<string>, extra: Set<string> }} sel
 * @param {{ id: ShiftId }} shift
 * @param {import('../hooks/useAppData').CustomFood[]} [customFoods]
 */
export function evaluateMeal(sel, shift, customFoods = []) {
  const customMap = new Map((customFoods || []).map((f) => [`custom:${f.id}`, f]))
  const resolveGi = (key) => {
    if (STAPLE_GI[key]) return STAPLE_GI[key]
    const custom = customMap.get(key)
    if (custom?.gi) return custom.gi
    if (custom?.name) {
      const found = findGiForFood(custom.name)
      if (found) return found.gi
    }
    return null
  }
  const resolveProteinScore = (key) => {
    if (PROTEIN_SCORE[key]) return PROTEIN_SCORE[key]
    const custom = customMap.get(key)
    if (custom?.category === 'protein') return 2
    return null
  }

  const tips = []
  let proteinScore = 0
  let maxGi = 0
  let hasStaple = sel.staple.size > 0
  let hasVeggie = sel.veggie.size > 0

  sel.protein.forEach((p) => {
    proteinScore += resolveProteinScore(p) || PROTEIN_SCORE[p] || 1
  })
  sel.staple.forEach((s) => {
    const gi = resolveGi(s)
    if (gi && gi > maxGi) maxGi = gi
  })
  if (sel.extra.has('炒饭/盖饭')) maxGi = Math.max(maxGi, 75)
  if (sel.extra.has('饺子/烧麦')) proteinScore += 1

  const protein =
    proteinScore === 0 ? 'low' : proteinScore >= 3 ? 'ok' : proteinScore >= 2 ? 'mid' : 'low'

  const giLevel = maxGi === 0 ? 'neutral' : giToLevel(maxGi)
  const gi =
    giLevel === 'low'
      ? 'friendly'
      : giLevel === 'mid'
        ? 'neutral'
        : 'spike_risk'

  if (protein === 'low') {
    tips.push('蛋白偏少，能加个蛋或豆腐，下午/班中更稳。')
  }
  if (protein === 'ok' && hasVeggie) {
    tips.push('蛋白和菜都到位，这顿结构不错。')
  }
  if (!hasVeggie) {
    tips.push('缺蔬菜，能补一份绿叶菜更好。')
  }
  if (gi === 'spike_risk' && shift.id === 'small_night') {
    tips.push('主食升糖偏快，小夜上班前可减半碗或换粗粮。')
  }
  if (gi === 'spike_risk' && shift.id === 'big_night') {
    tips.push('这顿偏重，大夜尽量别吃撑，留给睡前轻食。')
  }
  if (shift.id === 'emergency') {
    tips.push('应急日：吃到蛋白就不错，下一顿回到班次方案。')
  }
  if (sel.extra.has('炸物')) {
    tips.push('炸物当配菜吃几块，主食和蛋白照常拿。')
  }

  const summaries = {
    ok_friendly: '扎实均衡，按这个节奏吃。',
    ok_neutral: '整体可以，注意主食份量。',
    ok_spike: '蛋白够，主食偏快升糖，可搭配蔬菜或减量。',
    low_friendly: '清淡但蛋白少，加个蛋更扛饿。',
    low_neutral: '结构偏松，补蛋白优先。',
    low_spike: '蛋白少 + 主食快升糖，优先加蛋/肉，主食减半。',
    mid_friendly: '还行，再加一点蛋白更完美。',
    mid_neutral: '基本合格，班中留意别空太久。',
    mid_spike: '蛋白中等，主食换粗粮或减量更稳。',
  }

  const key = `${protein}_${gi === 'friendly' ? 'friendly' : gi === 'neutral' ? 'neutral' : 'spike'}`
  const summary = summaries[key] || '按拳头份量吃，不用算卡。'

  return { protein, gi, giLevel: maxGi ? giToLevel(maxGi) : null, maxGi: maxGi || null, tips, summary }
}

/** 根据食物名查 GI 组（自定义食物扩展用） */
export function findGiForFood(name) {
  const g = GI_GROUPS.find((x) => name.includes(x.name) || x.name.includes(name))
  if (!g) return null
  const def = g.variants[0]
  return { gi: def.gi, level: giToLevel(def.gi), group: g.name }
}
