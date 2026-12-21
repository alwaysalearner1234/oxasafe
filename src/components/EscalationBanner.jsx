import { useState } from 'react'
import { read, write, KEYS } from '../lib/store'
import { escalationStatus, ESCALATION_DISMISS_MS } from '../lib/escalation'

// Amber banner shown when symptoms look persistent. Dismiss hides it for 24 hours.
export default function EscalationBanner({ symptoms }) {
  const [dismissedUntil, setDismissedUntil] = useState(() => read(KEYS.escalationDismissedUntil, 0) || 0)
  const { show } = escalationStatus(symptoms)
  if (!show || Date.now() < dismissedUntil) return null

  const dismiss = () => {
    const until = Date.now() + ESCALATION_DISMISS_MS
    write(KEYS.escalationDismissedUntil, until)
    setDismissedUntil(until)
  }

  return (
    <section role="alert" className="rounded-2xl border-2 border-amber-500 bg-amber-100 p-4 text-amber-950 low-glare:bg-amber-900/40 low-glare:text-amber-100">
      <p className="font-semibold leading-relaxed">
        Your symptoms have been persistent. BC Cancer recommends contacting your oncologist if cold sensitivity continues for more than one week or interferes with everyday hand tasks.
      </p>
      <button
        type="button"
        onClick={dismiss}
        className="mt-3 min-h-12 rounded-xl border border-amber-700 bg-surface px-4 text-sm font-bold text-amber-950 transition active:scale-[0.98] low-glare:text-amber-100"
      >
        Got it, hide for 24 hours
      </button>
    </section>
  )
}
