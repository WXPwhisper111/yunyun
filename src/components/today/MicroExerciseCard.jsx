import { exercisesForShift } from '../../data/exercises'

export default function MicroExerciseCard({ shiftId }) {
  const block = exercisesForShift(shiftId)

  return (
    <section className="mb-5 animate-fade-in">
      <h2 className="mb-2 text-sm font-semibold text-ink">{block.title}</h2>
      <div className="rounded-2xl bg-gradient-to-br from-warm-soft to-white px-4 py-3 ring-1 ring-warm/20">
        <p className="mb-2 text-[11px] text-muted">不用专门去健身房，班间做一点就够</p>
        <ul className="space-y-2">
          {block.items.map((item) => (
            <li key={item.name} className="flex gap-2.5">
              <span className="text-lg">{item.icon}</span>
              <span>
                <span className="block text-sm font-medium text-ink">{item.name}</span>
                <span className="block text-[11px] text-muted">{item.tip}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
