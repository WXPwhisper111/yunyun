import { STASH, SWAP_DATA } from '../../data/content'

export default function StashGrid() {
  return (
    <section className="mb-5">
      <h2 className="mb-2 text-sm font-semibold text-ink">护士站抽屉</h2>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {STASH.map((s) => (
          <div
            key={s.name}
            className="rounded-2xl bg-white px-3 py-3 ring-1 ring-line/70"
          >
            <div className="text-xl">{s.icon}</div>
            <p className="mt-1.5 text-sm font-semibold text-ink">{s.name}</p>
            <p className="mt-0.5 text-[11px] leading-snug text-muted">{s.desc}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

export function SwapList() {
  return (
    <section className="mt-5">
      <h2 className="mb-2 text-sm font-semibold text-ink">食材替换</h2>
      <p className="mb-2 text-xs text-muted">常见断货 / 吃腻时的平替清单</p>
      <div className="space-y-2">
        {SWAP_DATA.map((s) => (
          <div
            key={s.q}
            className="rounded-2xl bg-warm-soft px-3.5 py-3"
          >
            <p className="text-sm font-semibold text-amber-900">{s.q}？</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {s.alts.map((a) => (
                <span
                  key={a}
                  className="rounded-full bg-white px-2.5 py-1 text-[11px] text-amber-950/80"
                >
                  {a}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
