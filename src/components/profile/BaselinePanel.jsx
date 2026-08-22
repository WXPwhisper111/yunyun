import { useState } from 'react'

export default function BaselinePanel({ profile, onSave }) {
  const [open, setOpen] = useState(false)
  const [height, setHeight] = useState(profile?.height?.toString() || '')
  const [target, setTarget] = useState(profile?.targetWeight?.toString() || '')
  const [start, setStart] = useState(profile?.startWeight?.toString() || '')

  const handleSave = () => {
    onSave({
      height: height ? parseFloat(height) : undefined,
      targetWeight: target ? parseFloat(target) : undefined,
      startWeight: start ? parseFloat(start) : undefined,
    })
    setOpen(false)
  }

  const hasData = profile?.height || profile?.targetWeight || profile?.startWeight

  return (
    <section className="mb-5">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-ink">个人基线</h2>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="min-h-9 rounded-full bg-brand-soft px-3 text-xs font-semibold text-brand"
        >
          {open ? '收起' : hasData ? '编辑' : '设置'}
        </button>
      </div>

      {hasData && !open && (
        <div className="rounded-2xl bg-white px-4 py-3 ring-1 ring-line/70">
          <div className="flex flex-wrap gap-3 text-sm">
            {profile.height && (
              <span>
                <span className="text-muted">身高 </span>
                <span className="font-medium text-ink">{profile.height} cm</span>
              </span>
            )}
            {profile.startWeight && (
              <span>
                <span className="text-muted">起点 </span>
                <span className="font-medium text-ink">{profile.startWeight} kg</span>
              </span>
            )}
            {profile.targetWeight && (
              <span>
                <span className="text-muted">目标 </span>
                <span className="font-medium text-brand">{profile.targetWeight} kg</span>
              </span>
            )}
          </div>
        </div>
      )}

      {open && (
        <div className="rounded-2xl bg-white px-4 py-3 ring-1 ring-line/70">
          <div className="mb-2 grid grid-cols-3 gap-2">
            <label className="text-[11px] text-muted">
              身高 cm
              <input
                type="number"
                inputMode="decimal"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                placeholder="165"
                className="mt-1 w-full min-h-10 rounded-xl bg-gray-50 px-2 text-sm outline-none ring-1 ring-line/50"
              />
            </label>
            <label className="text-[11px] text-muted">
              起点 kg
              <input
                type="number"
                inputMode="decimal"
                value={start}
                onChange={(e) => setStart(e.target.value)}
                placeholder="60"
                className="mt-1 w-full min-h-10 rounded-xl bg-gray-50 px-2 text-sm outline-none ring-1 ring-line/50"
              />
            </label>
            <label className="text-[11px] text-muted">
              目标 kg
              <input
                type="number"
                inputMode="decimal"
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                placeholder="55"
                className="mt-1 w-full min-h-10 rounded-xl bg-gray-50 px-2 text-sm outline-none ring-1 ring-line/50"
              />
            </label>
          </div>
          <p className="mb-2 text-[11px] text-muted">
            起点用于对比趋势，目标会显示在体重图上。
          </p>
          <button
            type="button"
            onClick={handleSave}
            className="flex min-h-10 w-full items-center justify-center rounded-xl bg-brand text-sm font-semibold text-white"
          >
            保存
          </button>
        </div>
      )}

      {!hasData && !open && (
        <p className="rounded-2xl bg-gray-50 px-4 py-3 text-xs text-muted">
          填身高和目标体重，体重图会更有参照。
        </p>
      )}
    </section>
  )
}
