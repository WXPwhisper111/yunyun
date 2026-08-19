import { greetingText } from '../../data/content'
import { CHECKIN_EXP } from '../../data/levels'

export default function TodayHeader({
  level,
  totalExp,
  streak,
  checkedIn,
  onCheckin,
}) {
  const { cur, next } = level
  const progress = next
    ? Math.min(100, ((totalExp - cur.exp) / (next.exp - cur.exp)) * 100)
    : 100

  return (
    <header className="mb-4">
      <div className="flex items-start gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand text-xl text-white">
          {cur.icon}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-bold text-brand">
              Lv.{cur.lv}
            </span>
            <span className="text-sm font-semibold text-ink">云云</span>
          </div>
          <p className="mt-0.5 truncate text-xs text-muted">
            {cur.title} · 🔥 {streak} 天
          </p>
          <p className="mt-1.5 text-[13px] leading-snug text-ink/80">
            {greetingText()}
          </p>
        </div>
      </div>

      <div className="mt-3">
        <div className="mb-1 flex justify-between text-[11px] text-muted">
          <span>EXP</span>
          <span>{next ? `${totalExp} / ${next.exp}` : `${totalExp} MAX`}</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-brand-soft">
          <div
            className="h-full rounded-full bg-brand transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <button
        type="button"
        disabled={checkedIn}
        onClick={onCheckin}
        className={`mt-3 flex min-h-11 w-full items-center justify-center rounded-2xl text-sm font-semibold transition active:scale-[0.98] ${
          checkedIn
            ? 'bg-ok/15 text-ok'
            : 'bg-brand text-white'
        }`}
      >
        {checkedIn ? '今日已打卡' : `今日打卡 · +${CHECKIN_EXP} EXP`}
      </button>
    </header>
  )
}
