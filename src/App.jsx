import { useCallback, useEffect, useState } from 'react'
import Header from './components/Header'
import Dashboard from './components/Dashboard'
import CalmEpisode from './components/CalmEpisode'
import DoctorSummary from './components/DoctorSummary'
import GlossaryPage from './components/GlossaryPage'
import Footer from './components/Footer'
import { loadState, persist, read, write, KEYS, daysSince } from './lib/store'
import { refreshColdRisk, commitSymptomLog, refreshPattern, saveProfile as buildProfile } from './lib/flows'

const THEME_KEY = 'oxasafe_theme'
import SettingsView from './components/SettingsView'
import { buildSampleJourney } from './lib/sample'

export default function App() {
  const [state, setState] = useState(() => ({ ...loadState(), ready: false }))
  const [lowGlare, setLowGlare] = useState(() => {
    try { return localStorage.getItem(THEME_KEY) === 'low-glare' } catch { return false }
  })
  const [calmOpen, setCalmOpen] = useState(false)
  const [view, setView] = useState('dashboard') // 'dashboard' | 'doctor' | 'learn' | 'settings'
  const [toast, setToast] = useState('')

  const showToast = useCallback((message) => {
    setToast(message)
    window.clearTimeout(showToast.timer)
    showToast.timer = window.setTimeout(() => setToast(''), 2800)
  }, [])

  const loadSample = useCallback(() => {
    const { profile, symptoms } = buildSampleJourney(new Date(), state.profile)
    setState((s) => ({ ...s, profile, symptoms, insight: null }))
    showToast('Sample journey loaded.')
  }, [state.profile, showToast])
  const [busy, setBusy] = useState({ weather: false, pattern: false })

  // Persist every change to the spec's collections.
  useEffect(() => {
    if (state.ready) persist(state)
  }, [state])

  useEffect(() => {
    try { localStorage.setItem(THEME_KEY, lowGlare ? 'low-glare' : 'cream') } catch { /* storage unavailable */ }
    document.documentElement.classList.toggle('low-glare', lowGlare)
  }, [lowGlare])

  const update = useCallback((patch) => setState((s) => ({ ...s, ...patch })), [])

  // Flow: refresh weather + ColdRiskAdvisor. Runs when a profile exists and when the risk record is stale.
  const runWeather = useCallback(async (profile) => {
    if (!profile) return
    setBusy((b) => ({ ...b, weather: true }))
    try {
      const weather = await refreshColdRisk(profile)
      setState((s) => ({ ...s, weather, ready: true }))
    } finally {
      setBusy((b) => ({ ...b, weather: false }))
    }
  }, [])

  // Start-up: mark loaded, and refresh the risk once per visit.
  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const s = loadState()
      setState((prev) => ({ ...prev, ...s, ready: true }))
      if (s.profile) {
        setBusy((b) => ({ ...b, weather: true }))
        try {
          const weather = await refreshColdRisk(s.profile)
          if (!cancelled) setState((prev) => ({ ...prev, weather }))
        } finally {
          if (!cancelled) setBusy((b) => ({ ...b, weather: false }))
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  // Geocodes the city (lat/lon) before storing, then refreshes cold risk for it.
  const saveProfile = useCallback(
    async (form) => {
      const profile = await buildProfile(form)
      update({ profile })
      runWeather(profile)
    },
    [update, runWeather],
  )

  const saveSymptom = useCallback(
    (record) => {
      setState((s) => ({ ...s, symptoms: commitSymptomLog(s.symptoms, record) }))
    },
    [],
  )

  const saveChecklist = useCallback((record) => {
    setState((s) => ({
      ...s,
      checklist: [...s.checklist.filter((c) => c.date !== record.date), record].sort((a, b) => a.date.localeCompare(b.date)),
    }))
  }, [])

  const runPattern = useCallback(async () => {
    setBusy((b) => ({ ...b, pattern: true }))
    try {
      const insight = await refreshPattern(state.symptoms, state.profile)
      update({ insight })
    } finally {
      setBusy((b) => ({ ...b, pattern: false }))
    }
  }, [state.symptoms, state.profile, update])

  const replaceAll = useCallback(
    (data) => {
      setState((s) => ({ ...s, ...data, ready: true }))
    },
    [],
  )

  const openCalm = useCallback(() => setCalmOpen(true), [])
  const closeCalm = useCallback(() => setCalmOpen(false), [])
  const toggleLowGlare = useCallback(() => setLowGlare((on) => !on), [])

  const openDoctor = useCallback(() => setView('doctor'), [])
  const openLearn = useCallback(() => setView('learn'), [])
  const closeDoctor = useCallback(() => setView('dashboard'), [])
  const closeLearn = useCallback(() => setView('dashboard'), [])
  const openSettings = useCallback(() => setView('settings'), [])

  const infusionDays = state.profile?.latest_infusion_date ? daysSince(state.profile.latest_infusion_date) : null

  if (view === 'doctor') {
    return (
      <>
        <DoctorSummary state={state} onBack={closeDoctor} />
        {calmOpen && <CalmEpisode onClose={closeCalm} />}
      </>
    )
  }

  return (
    <div className="min-h-dvh bg-page text-ink">
      <div className="mx-auto flex min-h-dvh w-full max-w-[560px] flex-col px-4 pb-6">
        <Header lowGlare={lowGlare} onToggleLowGlare={toggleLowGlare} view={view} onOpenLearn={openLearn} onOpenDashboard={closeLearn} onLoadSample={loadSample} onOpenSettings={openSettings} />
        <main className="flex-1 pt-2">
          {view === 'learn' ? <GlossaryPage onBack={closeLearn} /> : view === 'settings' ? <SettingsView state={state} onReplaceAll={replaceAll} onBack={closeLearn} onToast={showToast} /> : <Dashboard
            state={state}
            busy={busy}
            infusionDays={infusionDays}
            onOpenCalm={openCalm}
            onOpenDoctor={openDoctor}
            onSaveProfile={saveProfile}
            onSaveSymptom={saveSymptom}
            onSaveChecklist={saveChecklist}
            onRunPattern={runPattern}
            onRefreshWeather={() => runWeather(state.profile)}
            onReplaceAll={replaceAll}
          />}
        </main>
        <Footer />
      </div>
      {calmOpen && <CalmEpisode onClose={closeCalm} />}
      {toast && (
        <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
          <p className="rounded-full bg-charcoal px-5 py-3 text-base font-semibold text-cream shadow-lg">{toast}</p>
        </div>
      )}
    </div>
  )
}
