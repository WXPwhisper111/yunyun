import BottomNav from './BottomNav'

export default function AppShell({ tab, onTabChange, children }) {
  return (
    <div className="mx-auto flex min-h-full max-w-lg flex-col bg-[#faf8ff]">
      <main className="flex-1 px-4 pb-28 pt-[max(0.75rem,env(safe-area-inset-top))]">
        {children}
      </main>
      <BottomNav tab={tab} onChange={onTabChange} />
    </div>
  )
}

