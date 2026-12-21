import { useEffect, useState } from 'react'
import { Card, AgentBadge, btn, btnGhost, input, Notice } from './ui'
import { SYMPTOM_ROWS, ESCALATION_TEXT } from '../lib/content'
import { analyseSymptomNote } from '../lib/flows'

const SCORE_OPTIONS = [1, 2, 3, 4, 5]

// Note -> SymptomLoggerAgent -> editable review -> save. Nothing is stored until the user confirms.
export default function SymptomLogCard({ today, existing, onSave }) {
  const [date, setDate] = useState(today)
  const [note, setNote] = useState(existing?.note_text || '')
  const [review, setReview] = useState(null)
  const [analysing, setAnalysing] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    setDate(today)
  }, [today])

  const analyse = async () => {
    if (!note.trim()) return setError('Write a few words about today first, for example: "Hands tingled after the fridge, about 2 hours."')
    setError('')
    setSaved(false)
    setAnalysing(true)
    try {
      const out = await analyseSymptomNote(note)
      setReview({ ...out, date })
    } finally {
      setAnalysing(false)
    }
  }

  const setScore = (key) => (e) => setReview((r) => ({ ...r, [key]: Number(e.target.value) }))

  const confirm = () => {
    onSave({
      date: review.date,
      hands_score: review.hands_score,
      feet_score: review.feet_score,
      throat_score: review.throat_score,
      interference_score: review.interference_score,
      triggers: review.triggers,
      duration_minutes: review.duration_minutes,
      note_text: note.trim(),
      escalation_flag: review.escalation_flag,
    })
    setSaved(true)
  }

  return (
    <Card eyebrow="Symptom log" title="How were your symptoms today?">
      <div className="space-y-3">
        <label className="block">
          <span className="mb-1 block text-sm font-semibold">Date</span>
          <input type="date" className={input} value={date} max={today} onChange={(e) => setDate(e.target.value)} />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-semibold">Describe in your own words</span>
          <textarea
            className={`${input} min-h-28`}
            rows={4}
            value={note}
            onChange={(e) => {
              setNote(e.target.value)
              setReview(null)
              setSaved(false)
            }}
            placeholder="e.g. Fingers tingled and felt stiff after touching the freezer. Throat felt tight outside for about 2 hours. Couldn't hold my coffee cup easily."
          />
        </label>
        {error && <p role="alert" className="text-sm font-semibold text-alarm">{error}</p>}
        <button type="button" onClick={analyse} disabled={analysing} className={`${btn} w-full`}>
          {analysing ? 'Reading your note…' : 'Review note'}
        </button>
      </div>

      {review && (
        <div className="mt-5 space-y-4 rounded-2xl border border-line bg-page p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="font-bold">Suggested scores (1 = none, 5 = severe)</p>
            <AgentBadge source={review.agent_source} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            {SYMPTOM_ROWS.map((row) => (
              <label key={row.key} className="block">
                <span className="mb-1 block text-sm font-semibold">{row.label}</span>
                <select className={input} value={review[row.key]} onChange={setScore(row.key)}>
                  {SCORE_OPTIONS.map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          <p className="text-sm leading-relaxed text-muted">
            Triggers: {review.triggers.length ? review.triggers.join('; ') : 'none noted'}
            <br />
            Duration: {review.duration_minutes ? `about ${Math.round((review.duration_minutes / 60) * 10) / 10} hour(s)` : 'not stated'}
          </p>

          {review.escalation_flag && (
            <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm font-semibold text-alarm low-glare:bg-red-950/40">
              {ESCALATION_TEXT}
            </p>
          )}

          <div>
            <p className="mb-2 font-bold">Questions for your oncologist</p>
            <ol className="list-decimal space-y-2 pl-5 text-base leading-relaxed">
              {review.questions.map((q, i) => (
                <li key={i}>{q}</li>
              ))}
            </ol>
          </div>

          <div className="flex gap-3">
            <button type="button" onClick={confirm} className={`${btn} flex-1`}>
              {existing ? 'Replace today’s entry' : 'Save entry'}
            </button>
            <button type="button" onClick={() => setReview(null)} className={btnGhost}>Discard</button>
          </div>
          <Notice>{review.notice}</Notice>
        </div>
      )}

      {saved && <Notice>Saved for {date}. Your 14-day log below is updated.</Notice>}
    </Card>
  )
}
