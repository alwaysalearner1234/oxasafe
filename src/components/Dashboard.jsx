import { useState } from 'react'
import ProfileCard from './ProfileCard'
import ColdRiskCard from './ColdRiskCard'
import SymptomLogCard from './SymptomLogCard'
import ChecklistCard from './ChecklistCard'
import RecentLogs from './RecentLogs'
import PatternCard from './PatternCard'
import LearnCard from './LearnCard'
import EscalationBanner from './EscalationBanner'
import { dayKey } from '../lib/store'

export default function Dashboard({ state, busy, infusionDays, onOpenCalm, onOpenDoctor, onSaveProfile, onSaveSymptom, onSaveChecklist, onRunPattern, onRefreshWeather, onReplaceAll }) {
  const [editingProfile, setEditingProfile] = useState(false)
  const today = dayKey()
  const todayChecklist = state.checklist.find((c) => c.date === today) || null
  const todaySymptom = state.symptoms.find((s) => s.date === today) || null
  const hasProfile = !!state.profile

  return (
    <div className="space-y-5">
      <button
        type="button"
        onClick={onOpenCalm}
        className="min-h-14 w-full rounded-2xl border-2 border-alarm bg-surface px-4 py-4 text-lg font-bold leading-snug text-alarm transition active:bg-alarm/10 low-glare:border-red-400 low-glare:text-red-300"
      >
        Feeling throat or jaw tightness right now?
      </button>

      <EscalationBanner symptoms={state.symptoms} />

      <button
        type="button"
        onClick={onOpenDoctor}
        className="min-h-12 w-full rounded-2xl border border-line bg-surface px-4 py-3 text-base font-semibold transition active:scale-[0.99] active:bg-orange/20"
      >
        Doctor Summary · print for your oncologist
      </button>

      {!hasProfile || editingProfile ? (
        <ProfileCard profile={state.profile} onSave={(p) => { onSaveProfile(p); setEditingProfile(false) }} onCancel={hasProfile ? () => setEditingProfile(false) : null} />
      ) : (
        <>
          <section className="rounded-2xl border border-line bg-surface p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm text-muted">Infusion profile</p>
                <p className="mt-0.5 font-semibold">
                  {state.profile.city}
                  {state.profile.patient_name ? ` · ${state.profile.patient_name}` : ''}
                </p>
                <p className="text-sm text-muted">
                  Last infusion {state.profile.latest_infusion_date}
                  {infusionDays != null && infusionDays >= 0 ? ` (day ${infusionDays})` : ''}
                </p>
              </div>
              <button type="button" onClick={() => setEditingProfile(true)} className="min-h-12 rounded-full border border-line px-4 text-sm font-semibold">
                Edit
              </button>
            </div>
          </section>

          <ColdRiskCard risk={state.weather} busy={busy.weather} onRefresh={onRefreshWeather} />
          <ChecklistCard today={today} record={todayChecklist} priorities={state.weather?.cold_risk_level} onSave={onSaveChecklist} />
          <SymptomLogCard today={today} existing={todaySymptom} onSave={onSaveSymptom} />
          <RecentLogs symptoms={state.symptoms} />
          <PatternCard insight={state.insight} busy={busy.pattern} onRun={onRunPattern} logCount={state.symptoms.length} />
        </>
      )}

      <LearnCard state={state} onReplaceAll={onReplaceAll} />
    </div>
  )
}
