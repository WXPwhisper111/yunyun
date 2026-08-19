import { X } from 'lucide-react'
import { useEffect } from 'react'

/** Mobile bottom sheet — locks body scroll while open. */
export default function BottomSheet({ open, onClose, title, children, tall }) {
  useEffect(() => {
    if (!open) return undefined
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [open])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <button
        type="button"
        aria-label="关闭"
        className="absolute inset-0 bg-black/40"
        onClick={onClose}
      />
      <div
        className={`relative z-10 flex w-full max-w-lg flex-col rounded-t-3xl bg-white ${
          tall ? 'max-h-[88vh]' : 'max-h-[78vh]'
        }`}
        role="dialog"
        aria-modal="true"
      >
        <div className="flex justify-center pt-2.5">
          <div className="h-1 w-10 rounded-full bg-gray-200" />
        </div>
        <div className="flex shrink-0 items-center justify-between px-4 pb-1 pt-2">
          <h2 className="pl-2 text-base font-semibold text-ink">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center rounded-full text-muted active:bg-gray-100"
            aria-label="关闭弹层"
          >
            <X size={20} />
          </button>
        </div>
        <div className="overflow-y-auto overscroll-contain px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          {children}
        </div>
      </div>
    </div>
  )
}
