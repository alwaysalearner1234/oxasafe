export default function Header({ lowGlare, onToggleLowGlare, view = 'dashboard', onOpenLearn, onOpenDashboard, onLoadSample, onOpenSettings }) {
  const onLearn = view === 'learn'
  const onSettings = view === 'settings'
  return (
    <header className="pt-5 pb-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span aria-hidden="true" className="h-3 w-3 shrink-0 rounded-full bg-orange" />
            <h1 className="text-2xl font-extrabold tracking-tight">OxaliSafe</h1>
          </div>
          <p className="mt-0.5 text-base text-muted">Daily cold-safety companion for oxaliplatin</p>
        </div>
        <button
          type="button"
          onClick={onLearn ? onOpenDashboard : onOpenLearn}
          aria-current={onLearn ? 'page' : undefined}
          className="min-h-12 min-w-12 shrink-0 rounded-full border border-line bg-surface px-4 text-base font-semibold"
        >
          {onLearn ? 'Home' : 'Learn'}
        </button>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          onClick={onLoadSample}
          className="min-h-12 rounded-full border-2 border-orange bg-transparent px-4 text-base font-semibold text-orange transition active:scale-[0.98] active:bg-orange/10"
        >
          Load Sample Data
        </button>
        <button
          type="button"
          role="switch"
          aria-checked={lowGlare}
          onClick={onToggleLowGlare}
          className="flex min-h-12 items-center gap-3 rounded-full border border-line bg-surface px-4 text-base font-semibold"
        >
          <span>Low Glare</span>
          <span aria-hidden="true" className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors ${lowGlare ? 'bg-orange' : 'bg-line'}`}>
            <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${lowGlare ? 'left-[22px]' : 'left-0.5'}`} />
          </span>
        </button>
        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="Settings"
          aria-current={onSettings ? 'page' : undefined}
          className="flex min-h-12 min-w-12 items-center justify-center rounded-full border border-line bg-surface text-xl transition active:rotate-45 active:scale-95"
        >
          <span aria-hidden="true">⚙</span>
        </button>
      </div>
    </header>
  )
}
