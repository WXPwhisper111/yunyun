import { useMemo, useState } from 'react'
import { GI_GROUPS, GI_LEVELS, giToLevel, searchGiGroups } from '../../data/gi'
import BottomSheet from '../ui/BottomSheet'

function GiBadge({ gi }) {
  const level = giToLevel(gi)
  const s = GI_LEVELS[level]
  return (
    <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${s.bg} ${s.color}`}>
      GI {gi} · {s.label}
    </span>
  )
}

function GiGroupCard({ group }) {
  const [open, setOpen] = useState(false)
  const defaultV = group.variants[0]

  return (
    <div className="rounded-2xl bg-white px-4 py-3 ring-1 ring-line/70">
      <button
        type="button"
        className="flex w-full items-start gap-3 text-left"
        onClick={() => setOpen(!open)}
      >
        <span className="text-xl">{group.emoji}</span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-ink">{group.name}</span>
            <GiBadge gi={defaultV.gi} />
          </span>
          <p className="mt-1 text-xs leading-relaxed text-muted">{group.nurseTip}</p>
        </span>
        <span className="text-xs text-brand">{open ? '收起' : '对比'}</span>
      </button>
      {open && (
        <ul className="mt-3 space-y-2 border-t border-line/60 pt-3">
          {group.variants.map((v) => (
            <li key={v.name} className="rounded-xl bg-[#faf8ff] px-3 py-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-medium text-ink">{v.name}</span>
                <GiBadge gi={v.gi} />
              </div>
              <p className="mt-1 text-xs text-muted">{v.tip}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function GiPanel() {
  const [q, setQ] = useState('')
  const list = useMemo(() => searchGiGroups(q), [q])

  return (
    <section className="mb-5">
      <h2 className="mb-2 text-sm font-semibold text-ink">主食 GI 速查</h2>
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="搜米饭、面条、土豆…"
        className="mb-2.5 min-h-11 w-full rounded-xl bg-white px-3 text-sm ring-1 ring-line focus:ring-brand outline-none"
      />
      <div className="space-y-2">
        {list.map((g) => (
          <GiGroupCard key={g.id} group={g} />
        ))}
        {!list.length && (
          <p className="py-4 text-center text-sm text-muted">没找到，换个关键词试试</p>
        )}
      </div>
    </section>
  )
}

export function GiFab({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] left-4 z-30 flex h-12 items-center gap-1 rounded-full bg-white px-3.5 text-xs font-semibold text-brand shadow-md ring-1 ring-line active:scale-95"
      aria-label="GI速查"
    >
      <span>📊</span> GI
    </button>
  )
}

export function GiSheet({ open, onClose }) {
  return (
    <BottomSheet open={open} onClose={onClose} title="主食 GI 速查" tall>
      <GiPanel />
    </BottomSheet>
  )
}
