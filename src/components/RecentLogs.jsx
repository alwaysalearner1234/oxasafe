import { Card } from './ui'
import { lastNDays, fmtShort } from '../lib/store'

// 14-day view: one row per day with scores and the escalation flag.
export default function RecentLogs({ symptoms }) {
  const byDate = Object.fromEntries(symptoms.map((s) => [s.date, s]))
  const days = lastNDays(14).reverse()
  const logged = days.filter((d) => byDate[d]).length

  return (
    <div id="print-area"><Card eyebrow="Last 14 days" title="Symptom log">
      {logged === 0 ? (
        <p className="text-base text-muted">No entries yet. Saved entries will appear here.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[320px] text-left text-sm">
            <thead>
              <tr className="border-b border-line text-muted">
                <th className="py-2 pr-2 font-semibold">Date</th>
                <th className="py-2 pr-2 text-center font-semibold">Hands</th>
                <th className="py-2 pr-2 text-center font-semibold">Feet</th>
                <th className="py-2 pr-2 text-center font-semibold">Throat/jaw</th>
                <th className="py-2 pr-2 text-center font-semibold">Interference</th>
                <th className="py-2 text-center font-semibold">Flag</th>
              </tr>
            </thead>
            <tbody>
              {days.map((d) => {
                const r = byDate[d]
                return (
                  <tr key={d} className="border-b border-line/60">
                    <td className="py-2 pr-2 font-medium">{fmtShort(d)}</td>
                    {r ? (
                      <>
                        <td className="py-2 pr-2 text-center">{r.hands_score}</td>
                        <td className="py-2 pr-2 text-center">{r.feet_score}</td>
                        <td className="py-2 pr-2 text-center">{r.throat_score}</td>
                        <td className="py-2 pr-2 text-center">{r.interference_score}</td>
                        <td className="py-2 text-center">
                          {r.escalation_flag ? <span className="font-bold text-alarm">Review</span> : <span className="text-muted">—</span>}
                        </td>
                      </>
                    ) : (
                      <td colSpan={5} className="py-2 text-muted">Not logged</td>
                    )}
                  </tr>
                )
              })}
            </tbody>
          </table>
          <p className="mt-3 text-sm text-muted">“Review” means symptoms have lasted 7 days or more, or daily interference is 3 or higher. Share this with your care team.</p>
        </div>
      )}
      {logged > 0 && (
        <button type="button" onClick={() => window.print()} className="print:hidden mt-4 min-h-12 w-full rounded-xl border border-line px-4 text-base font-semibold">
          Print for my appointment
        </button>
      )}
    </Card></div>
  )
}
