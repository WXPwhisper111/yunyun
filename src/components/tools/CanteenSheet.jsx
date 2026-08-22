import { useState } from 'react'
import { CANTEEN_OPTIONS } from '../../data/content'
import { evaluateMeal } from '../../lib/evaluateMeal'
import { SHIFTS } from '../../data/shifts'
import BottomSheet from '../ui/BottomSheet'

function toggleInSet(set, v) {
  const next = new Set(set)
  if (next.has(v)) next.delete(v)
  else next.add(v)
  return next
}

function ChipGroup({ label, options, selected, onToggle }) {
  return (
    <div className="mb-3">
      <p className="mb-1.5 text-xs font-medium text-muted">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = selected.has(o.v)
          return (
            <button
              key={o.v}
              type="button"
              onClick={() => onToggle(o.v)}
              className={`min-h-10 rounded-full px-3.5 text-sm font-medium transition active:scale-95 ${
                on ? 'bg-brand text-white' : 'bg-gray-100 text-ink'
              }`}
            >
              {o.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function hasAny(set, keys) {
  return keys.some((k) => set.has(k))
}

function labelForValue(options, v) {
  return options.find((o) => o.v === v)?.label || v
}

function formatSet(set, options) {
  return [...set].map((v) => labelForValue(options, v)).join(' / ')
}

/** 把自定义食物并入食堂选项 */
export function mergeCanteenOptions(customFoods = []) {
  const base = {
    staple: [...CANTEEN_OPTIONS.staple],
    protein: [...CANTEEN_OPTIONS.protein],
    veggie: [...CANTEEN_OPTIONS.veggie],
    extra: [...CANTEEN_OPTIONS.extra],
  }
  customFoods.forEach((f) => {
    const cat = f.category || 'staple'
    if (!base[cat]) return
    base[cat].push({ v: `custom:${f.id}`, label: f.name, custom: true, gi: f.gi })
  })
  return base
}

export default function CanteenSheet({ open, onClose, shiftIdx, customFoods = [] }) {
  const [staple, setStaple] = useState(() => new Set())
  const [protein, setProtein] = useState(() => new Set())
  const [veggie, setVeggie] = useState(() => new Set())
  const [extra, setExtra] = useState(() => new Set())
  const [result, setResult] = useState(null)

  const shift = SHIFTS[shiftIdx] || SHIFTS[0]
  const options = mergeCanteenOptions(customFoods)

  const build = () => {
    if (!staple.size && !protein.size && !veggie.size && !extra.size) {
      setResult({ empty: true })
      return
    }

    let stapleAmt = '半碗～一碗'
    let proteinAmt = '一掌心'
    let closing = '照份量吃就行，不必精算热量。'
    if (shift.id === 'small_night') {
      stapleAmt = '半碗打底，特饿再加'
      closing = '小夜优先蛋白到位，减少班中靠零食硬撑。'
    } else if (shift.id === 'big_night') {
      stapleAmt = '偏少、选软烂更好'
      proteinAmt = '一掌心，好消化优先'
      closing = '大夜以吃完能睡为准；油大少汁，浓汤浅尝。'
    } else if (shift.id === 'emergency') {
      stapleAmt = '有就吃，别空着'
      closing = '应急日：吃到蛋白就不错，下一顿再回到班次方案。'
    } else {
      stapleAmt = '约 1 拳头'
    }

    if (hasAny(staple, ['红薯', '玉米', '芋头/山药'])) {
      stapleAmt = '约 1 拳头（可当主食替代米饭）'
    }
    if (hasAny(staple, ['面条', '米线/河粉'])) {
      stapleAmt = '一碗的一半到大半，少浇汁'
    }
    if (hasAny(staple, ['馒头', '花卷/包子'])) {
      stapleAmt = '1 个左右，配蛋白和菜'
    }
    if (hasAny(staple, ['粥'])) {
      stapleAmt = '一碗；建议加蛋或豆制品'
    }

    const tips = []
    if (hasAny(staple, ['面条', '米线/河粉', '馒头', '花卷/包子'])) {
      tips.push('面点日：少浇汁/少泡汤，配蛋或肉丝更稳血糖。')
    }
    if (hasAny(staple, ['炒饭/盖饭']) || hasAny(extra, ['炒饭/盖饭'])) {
      tips.push('炒饭/盖饭：先吃肉菜，米饭可剩；少拌浓酱。')
    }
    if (hasAny(protein, ['排骨', '鸭肉', '内脏'])) {
      tips.push('排骨/鸭/内脏：份量略减，肥边可去掉，配足蔬菜。')
    }
    if (hasAny(protein, ['豆干/豆皮', '豆腐']) && !hasAny(protein, ['鸡肉', '鸡腿', '牛肉', '瘦猪肉', '鱼', '虾', '鸡蛋'])) {
      tips.push('植物蛋白可以，最好再加一个蛋或少量肉。')
    }
    if (!protein.size && !hasAny(extra, ['卤味', '饺子/烧麦', '酸奶'])) {
      tips.push('这顿蛋白偏少，能加蛋、豆腐或肉丝会更扛饿。')
    }
    if (protein.size > 1) {
      tips.push('多种蛋白：每种少拿，总量大约一掌心。')
    }
    if (hasAny(veggie, ['浓汤/奶油汤'])) {
      tips.push('浓汤浅尝即可；清汤可以多喝点垫肚子。')
    }
    if (hasAny(veggie, ['茄子'])) {
      tips.push('茄子易吸油：夹起来沥油，或当配菜少汁。')
    }
    if (hasAny(extra, ['炸物'])) {
      tips.push('有炸物：当配菜吃几块就好，主食和蛋白照常拿。')
    }
    if (hasAny(extra, ['卤味'])) {
      tips.push('卤味少蘸酱；当蛋白用时，主食和菜别省。')
    }
    if (hasAny(extra, ['饺子/烧麦'])) {
      tips.push('饺/烧麦：4–6 个当主食+部分蛋白，再配一碟菜。')
    }
    if (hasAny(extra, ['水果', '酸奶'])) {
      tips.push('水果/酸奶适合留到班中加餐，正餐先吃肉菜主食。')
    }

    const evalResult = evaluateMeal({ staple, protein, veggie, extra }, shift, customFoods)

    setResult({
      empty: false,
      staple: staple.size
        ? `${formatSet(staple, options.staple)} · ${stapleAmt}`
        : hasAny(extra, ['饺子/烧麦', '炒饭/盖饭'])
          ? '主食已在加选里，正餐少重复打饭'
          : '没主食也行，肉菜多一点',
      protein: protein.size
        ? `${formatSet(protein, options.protein)} · ${proteinAmt}`
        : '找找蛋、豆腐、肉丝或卤味',
      veggie: veggie.size
        ? `${formatSet(veggie, options.veggie)} · 约两拳头`
        : '有绿叶菜或菌菇就拿，垫肚子',
      extra: extra.size ? formatSet(extra, options.extra) : null,
      tips,
      closing,
      shiftLabel: shift.label,
      evaluation: evalResult,
    })
  }

  const resetOnClose = () => {
    setResult(null)
    onClose()
  }

  return (
    <BottomSheet open={open} onClose={resetOnClose} title="食堂一键搭配" tall>
      <p className="mb-3 text-xs text-muted">
        按当前班次「{shift.label}」给建议 · 点你看得见的菜
      </p>
      <ChipGroup
        label="主食"
        options={options.staple}
        selected={staple}
        onToggle={(v) => setStaple((s) => toggleInSet(s, v))}
      />
      <ChipGroup
        label="蛋白质"
        options={options.protein}
        selected={protein}
        onToggle={(v) => setProtein((s) => toggleInSet(s, v))}
      />
      <ChipGroup
        label="蔬菜 / 汤"
        options={options.veggie}
        selected={veggie}
        onToggle={(v) => setVeggie((s) => toggleInSet(s, v))}
      />
      <ChipGroup
        label="加选（有再点）"
        options={options.extra}
        selected={extra}
        onToggle={(v) => setExtra((s) => toggleInSet(s, v))}
      />

      <button
        type="button"
        onClick={build}
        className="mb-3 flex min-h-12 w-full items-center justify-center rounded-2xl bg-warm text-sm font-semibold text-white active:scale-[0.98]"
      >
        帮我搭一顿
      </button>

      {result && (
        <div className="mb-2 rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          {result.empty ? (
            <p>至少选一样，哪怕只选个鸡蛋。</p>
          ) : (
            <>
              <p className="mb-2 font-semibold">云云 · {result.shiftLabel}</p>
              <p className="mb-2 rounded-xl bg-white/60 px-3 py-2 text-sm font-medium text-emerald-900">
                {result.evaluation.summary}
                {result.evaluation.maxGi && (
                  <span className="ml-2 text-xs font-normal text-emerald-700">
                    主食 GI 约 {result.evaluation.maxGi}
                  </span>
                )}
              </p>
              <p>🍚 {result.staple}</p>
              <p className="mt-1">🥩 {result.protein}</p>
              <p className="mt-1">🥬 {result.veggie}</p>
              {result.extra && (
                <p className="mt-1">➕ {result.extra}</p>
              )}
              {result.tips.map((t) => (
                <p key={t} className="mt-1.5 text-xs text-emerald-800/80">
                  · {t}
                </p>
              ))}
              <p className="mt-2 text-xs text-emerald-800/70">{result.closing}</p>
            </>
          )}
        </div>
      )}
    </BottomSheet>
  )
}

export function CanteenEntry({ onOpen }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex min-h-[72px] w-full items-center gap-3 rounded-2xl bg-white px-4 text-left ring-1 ring-line/70 active:scale-[0.99]"
    >
      <span className="text-2xl">🍚</span>
      <span className="flex-1">
        <span className="block text-sm font-semibold text-ink">食堂搭配器</span>
        <span className="block text-xs text-muted">选菜 → 一键出份量建议</span>
      </span>
      <span className="text-xs font-semibold text-brand">打开</span>
    </button>
  )
}
