// Shared presentation helpers.
export function Card({ title, eyebrow, action, children, className = '' }) {
  return (
    <section className={`rounded-2xl border border-line bg-surface p-5 ${className}`}>
      {(title || action) && (
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            {eyebrow && <p className="text-xs font-semibold uppercase tracking-wider text-muted">{eyebrow}</p>}
            {title && <h2 className="text-xl font-bold leading-snug">{title}</h2>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  )
}

export const btn = 'min-h-12 rounded-xl bg-orange px-4 text-base font-bold text-charcoal transition active:scale-[0.99] disabled:opacity-50'
export const btnGhost = 'min-h-12 rounded-xl border border-line px-4 text-base font-semibold transition disabled:opacity-50'
export const input = 'min-h-12 w-full rounded-xl border border-line bg-page px-3 py-2 text-base text-ink'

export const LEVEL_STYLE = {
  Low: 'bg-emerald-100 text-emerald-900 low-glare:bg-emerald-900/40 low-glare:text-emerald-100',
  Moderate: 'bg-amber-100 text-amber-900 low-glare:bg-amber-900/40 low-glare:text-amber-100',
  High: 'bg-red-100 text-red-900 low-glare:bg-red-900/40 low-glare:text-red-100',
}

export function AgentBadge({ source }) {
  return (
    <span className="rounded-full border border-line px-2 py-0.5 text-xs font-semibold text-muted">
      {source === 'ai' ? 'AI agent' : 'Built-in rules'}
    </span>
  )
}

export function Notice({ children }) {
  if (!children) return null
  return <p role="status" className="mt-3 rounded-xl bg-page px-3 py-2 text-sm text-muted">{children}</p>
}
