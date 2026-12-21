import { useEffect, useRef } from 'react'
import { CALM_STEPS, SAFETY_TEXT } from '../lib/content'

// Full-screen calm view. Escape or "I feel better" closes it.
export default function CalmEpisode({ onClose }) {
  const headingRef = useRef(null)

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    headingRef.current?.focus()
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="calm-title" className="fixed inset-0 z-50 flex flex-col bg-page text-ink">
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-[560px] px-5 pt-10 pb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-muted">Calm episode</p>
          <h2 id="calm-title" ref={headingRef} tabIndex={-1} className="mt-2 text-3xl font-bold leading-tight outline-none">
            Slow down. Let&apos;s warm up.
          </h2>
          <p className="mt-3 text-xl leading-snug text-muted">Work through these steps in order, at your own pace.</p>

          <ol className="mt-8 space-y-4">
            {CALM_STEPS.map((step, i) => (
              <li key={step} className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-5">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-orange text-xl font-bold text-charcoal">{i + 1}</span>
                <span className="text-xl font-semibold leading-snug">{step}</span>
              </li>
            ))}
          </ol>

          <button type="button" onClick={onClose} className="mt-10 min-h-16 w-full rounded-2xl bg-orange px-4 py-4 text-xl font-bold text-charcoal transition active:scale-[0.99]">
            I feel better
          </button>
        </div>
      </div>
      <div role="alert" className="shrink-0 bg-alarm px-5 py-4 text-center text-base font-semibold leading-snug text-white">
        <p className="mx-auto max-w-[560px]">{SAFETY_TEXT}</p>
      </div>
    </div>
  )
}
