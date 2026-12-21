import { useState } from 'react'
import { CITIES } from '../lib/weather'
import { Card, btn, btnGhost, input } from './ui'
import { dayKey } from '../lib/store'

export default function ProfileCard({ profile, onSave, onCancel }) {
  const [form, setForm] = useState({
    latest_infusion_date: profile?.latest_infusion_date || dayKey(),
    city: profile?.city || '',
    patient_name: profile?.patient_name || '',
    notes: profile?.notes || '',
  })
  const [error, setError] = useState('')
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const submit = (e) => {
    e.preventDefault()
    if (!form.latest_infusion_date) return setError('Please add your most recent infusion date.')
    if (!form.city.trim()) return setError('Please add your city, so cold risk can be checked for your location.')
    if (form.latest_infusion_date > dayKey()) return setError('The infusion date cannot be in the future.')
    setError('')
    onSave(form)
  }

  return (
    <Card eyebrow="Set up" title={profile ? 'Edit infusion profile' : 'Start with your infusion profile'}>
      <p className="mb-4 text-base leading-relaxed text-muted">
        Used only on this device. It sets your post-infusion day and the city for the daily cold-risk check.
      </p>
      <form onSubmit={submit} className="space-y-4">
        <label className="block">
          <span className="mb-1 block text-sm font-semibold">Latest infusion date</span>
          <input type="date" className={input} value={form.latest_infusion_date} max={dayKey()} onChange={set('latest_infusion_date')} required />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-semibold">City</span>
          <input className={input} list="oxa-cities" value={form.city} onChange={set('city')} placeholder="e.g. Calgary, AB" required />
          <datalist id="oxa-cities">
            {CITIES.map((c) => (
              <option key={c.name} value={c.name} />
            ))}
          </datalist>
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-semibold">Name (optional)</span>
          <input className={input} value={form.patient_name} onChange={set('patient_name')} autoComplete="off" />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-semibold">Notes for yourself (optional)</span>
          <textarea className={`${input} min-h-20`} rows={2} value={form.notes} onChange={set('notes')} />
        </label>
        {error && <p role="alert" className="text-sm font-semibold text-alarm">{error}</p>}
        <div className="flex gap-3">
          <button type="submit" className={`${btn} flex-1`}>Save profile</button>
          {onCancel && (
            <button type="button" onClick={onCancel} className={btnGhost}>Cancel</button>
          )}
        </div>
      </form>
    </Card>
  )
}
