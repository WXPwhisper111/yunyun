import { useState } from 'react'
import { SUMMARY_ITEMS, SUMMARY_QUOTES } from '../../data/content'
import { DIET_STATUS_OPTIONS } from '../../lib/executionRate'
import BottomSheet from '../ui/BottomSheet'

export default function CheckinSheet({ open, onClose, onConfirm, dayLabel }) {
  const [status, setStatus] = useState(null)
  const [checked, setChecked] = useState({})
  const quote = SUMMARY_QUOTES[dayLabel.length % SUMMARY_QUOTES.length]

  const toggle = (key) => {
    setChecked((c) => {
      const next = { ...c }
      if (next[key]) delete next[key]
      else next[key] = true
      return next
    })
  }

  const handleConfirm = () => {
    if (!status) return
    onConfirm({ status, items: checked })
    setStatus(null)
    setChecked({})
  }

  const handleClose = () => {
    setStatus(null)
    setChecked({})
    onClose()
  }

  return (
    <BottomSheet open={open} onClose={handleClose} title="今日完成">
      <p className="mb-3 text-xs text-muted">{dayLabel}</p>

      <p className="mb-2 text-xs font-medium text-ink">今天饮食怎么样？</p>
      <ul className="mb-4 space-y-1.5">
        {DIET_STATUS_OPTIONS.map((opt) => {
          const on = status === opt.value
          return (
            <li key={opt.value}>
              <button
                type="button"
                onClick={() => setStatus(opt.value)}
                className={`flex min-h-14 w-full items-center gap-3 rounded-xl px-3 text-left transition ${
                  on ? 'bg-brand/10 ring-1 ring-brand/30' : 'bg-gray-50'
                }`}
              >
                <span className="text-lg">{opt.icon}</span>
                <span>
                  <span className="block text-sm font-medium text-ink">{opt.label}</span>
                  <span className="block text-[11px] text-muted">{opt.sub}</span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>

      <p className="mb-2 text-xs font-medium text-muted">今天做到了哪些（可选）</p>
      <ul className="mb-4 space-y-1">
        {SUMMARY_ITEMS.map((item) => {
          const on = !!checked[item.key]
          return (
            <li key={item.key}>
              <button
                type="button"
                onClick={() => toggle(item.key)}
                className={`flex min-h-12 w-full items-center gap-3 rounded-xl px-3 text-left text-sm transition ${
                  on ? 'bg-ok/10 text-ok' : 'bg-gray-50 text-ink'
                }`}
              >
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-md text-xs ${
                    on ? 'bg-ok text-white' : 'ring-1 ring-line'
                  }`}
                >
                  {on ? '✓' : ''}
                </span>
                <span>
                  {item.icon} {item.label}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      <p className="mb-4 text-center text-sm font-medium text-brand">{quote}</p>
      <button
        type="button"
        onClick={handleConfirm}
        disabled={!status}
        className="mb-1 flex min-h-12 w-full items-center justify-center rounded-2xl bg-brand text-sm font-semibold text-white active:scale-[0.98] disabled:opacity-40"
      >
        确认完成
      </button>
    </BottomSheet>
  )
}
