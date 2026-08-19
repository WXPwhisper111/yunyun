export default function ShiftPicker({ shifts, current, onChange }) {
  return (
    <section className="mb-4">
      <p className="mb-2 text-xs font-medium text-muted">今日班次</p>
      <div className="grid grid-cols-4 gap-2">
        {shifts.map((s, i) => {
          const active = i === current
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => onChange(i)}
              className={`flex min-h-14 flex-col items-center justify-center rounded-2xl text-center transition active:scale-[0.97] ${
                active
                  ? 'bg-brand text-white'
                  : 'bg-white text-muted ring-1 ring-line'
              }`}
            >
              <span className="text-base leading-none">{s.emoji}</span>
              <span className="mt-1 text-[11px] font-semibold">{s.label}</span>
            </button>
          )
        })}
      </div>
      <p className="mt-2 text-center text-xs text-brand">
        {shifts[current].focus}
      </p>
    </section>
  )
}
