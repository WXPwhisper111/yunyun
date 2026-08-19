import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { TIPS } from '../../data/content'
import BottomSheet from '../ui/BottomSheet'

export default function RulesPanel() {
  const [open, setOpen] = useState(false)
  const [expanded, setExpanded] = useState(null)

  return (
    <section>
      <h2 className="mb-2 text-sm font-semibold text-ink">执行说明书</h2>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex min-h-14 w-full items-center justify-between rounded-2xl bg-white px-4 text-left ring-1 ring-line/70 active:scale-[0.99]"
      >
        <span>
          <span className="block text-sm font-semibold text-ink">写给云云的短指南</span>
          <span className="block text-xs text-muted">默认收起 · 需要时再看</span>
        </span>
        <ChevronDown size={18} className="text-muted" />
      </button>

      <BottomSheet open={open} onClose={() => setOpen(false)} title="执行说明书" tall>
        <div className="space-y-1.5 pb-2">
          {TIPS.map((t, i) => {
            const on = expanded === i
            return (
              <button
                key={t.title}
                type="button"
                onClick={() => setExpanded(on ? null : i)}
                className="block w-full rounded-2xl bg-gray-50 px-3.5 py-3 text-left"
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <span>{t.icon}</span>
                  <span className="flex-1">{t.title}</span>
                  <ChevronDown
                    size={16}
                    className={`text-muted transition ${on ? 'rotate-180' : ''}`}
                  />
                </div>
                {on && (
                  <p className="mt-2 text-sm leading-relaxed text-muted">{t.text}</p>
                )}
              </button>
            )
          })}
        </div>
      </BottomSheet>
    </section>
  )
}
