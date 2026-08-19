import { CalendarDays, UtensilsCrossed, UserRound } from 'lucide-react'

const TABS = [
  { id: 'today', label: '今日', Icon: CalendarDays },
  { id: 'tools', label: '备粮', Icon: UtensilsCrossed },
  { id: 'profile', label: '档案', Icon: UserRound },
]

export default function BottomNav({ tab, onChange }) {
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-line/80 bg-white/95 backdrop-blur-md"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="mx-auto flex max-w-lg">
        {TABS.map(({ id, label, Icon }) => {
          const active = tab === id
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              className={`flex min-h-[56px] flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                active ? 'text-brand' : 'text-muted'
              }`}
            >
              <Icon size={22} strokeWidth={active ? 2.4 : 1.8} />
              <span>{label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
