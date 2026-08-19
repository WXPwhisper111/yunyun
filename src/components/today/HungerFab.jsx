import { HUNGER_AIDS } from '../../data/content'
import BottomSheet from '../ui/BottomSheet'

export function HungerFab({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] right-4 z-30 flex h-14 min-w-14 items-center justify-center gap-1.5 rounded-full bg-warm px-4 text-sm font-semibold text-white shadow-lg shadow-amber-500/30 active:scale-95"
      aria-label="饥饿急救包"
    >
      <span aria-hidden>🚑</span>
      <span className="pr-0.5">急救</span>
    </button>
  )
}

export function HungerSheet({ open, onClose }) {
  return (
    <BottomSheet open={open} onClose={onClose} title="饥饿急救包">
      <p className="mb-3 text-xs text-muted">按饿的程度点一下</p>
      <div className="space-y-2 pb-2">
        {HUNGER_AIDS.map((h) => (
          <details
            key={h.id}
            className="group rounded-2xl bg-brand-soft/60 open:bg-brand-soft"
          >
            <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 px-4 py-3 text-sm font-semibold text-ink [&::-webkit-details-marker]:hidden">
              <span className="text-lg">{h.emoji}</span>
              <span className="flex-1">
                {h.title}
                <span className="ml-2 text-xs font-normal text-muted">{h.sub}</span>
              </span>
              <span className="text-xs text-brand group-open:hidden">展开</span>
            </summary>
            <p className="px-4 pb-3.5 text-sm leading-relaxed text-ink/80">
              {h.result}
            </p>
          </details>
        ))}
      </div>
    </BottomSheet>
  )
}
