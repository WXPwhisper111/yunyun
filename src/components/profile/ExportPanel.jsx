import { useState } from 'react'
import { exportAppData } from '../../lib/exportData'

export default function ExportPanel({ data }) {
  const [copied, setCopied] = useState(false)

  const handleExport = () => {
    exportAppData(data)
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(data, null, 2))
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      /* ignore */
    }
  }

  return (
    <section className="mb-5">
      <h2 className="mb-2 text-sm font-semibold text-ink">数据备份</h2>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={handleExport}
          className="min-h-11 flex-1 rounded-xl bg-white text-sm font-semibold text-ink ring-1 ring-line/70 active:scale-[0.98]"
        >
          下载 JSON
        </button>
        <button
          type="button"
          onClick={handleCopy}
          className="min-h-11 flex-1 rounded-xl bg-brand-soft text-sm font-semibold text-brand active:scale-[0.98]"
        >
          {copied ? '已复制' : '复制数据'}
        </button>
      </div>
      <p className="mt-2 text-[11px] text-muted">
        换手机或清缓存前可以先备份一份。
      </p>
    </section>
  )
}
