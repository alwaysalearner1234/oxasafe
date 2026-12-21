// Browser-only storage. No accounts, no backend: everything lives in this browser's localStorage.

export const KEYS = {
  profile: 'oxasafe.infusion_profile', // { latest_infusion_date, city, lat, lon, patient_name, notes }
  symptoms: 'oxasafe.symptom_log', // [{ date, hands_score, feet_score, throat_score, interference_score, triggers, duration_minutes, note_text, escalation_flag }]
  checklist: 'oxasafe.daily_checklist', // [{ date, completed_items: [], priority_items: [] }]
  weather: 'oxasafe.weather_risk', // latest cold-risk record
  insight: 'oxasafe.pattern_insight', // latest PatternAdvisor output
  ai: 'oxasafe.ai_settings', // optional { endpoint, key, model }
  lowGlare: 'oxasafe.lowGlare',
  escalationDismissedUntil: 'oxasafe.escalation_dismissed_until', // epoch ms; banner hidden until then
  migrated: 'oxasafe.schema_v2_migrated',
  legacyEntries: 'oxasafe.entries', // prototype shape, migrated once
  legacyChecklist: 'oxasafe.checklist', // prototype shape, migrated once
}

export function read(key, fallback = null) {
  try {
    const raw = window.localStorage.getItem(key)
    return raw === null ? fallback : JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function write(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage full or disabled (private mode): the app keeps working in memory.
  }
}

const arr = (key) => {
  const v = read(key, [])
  return Array.isArray(v) ? v : []
}

// ---- Dates: local calendar days as YYYY-MM-DD ----
export function dayKey(d = new Date()) {
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

export function parseDayKey(key) {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function addDays(key, n) {
  const d = parseDayKey(key)
  d.setDate(d.getDate() + n)
  return dayKey(d)
}

export function daysBetween(fromKey, toKey) {
  return Math.round((parseDayKey(toKey) - parseDayKey(fromKey)) / 864e5)
}

export function daysSince(infusionKey, now = new Date()) {
  if (!infusionKey) return null
  return daysBetween(infusionKey, dayKey(now))
}

export function lastNDays(n, now = new Date()) {
  const today = dayKey(now)
  return Array.from({ length: n }, (_, i) => addDays(today, i - (n - 1)))
}

export const fmtShort = (key) => parseDayKey(key).toLocaleDateString('en-CA', { month: 'short', day: 'numeric' })
export const fmtLong = (key) => parseDayKey(key).toLocaleDateString('en-CA', { month: 'short', day: 'numeric', year: 'numeric' })
export const fmtTime = (iso) => new Date(iso).toLocaleTimeString('en-CA', { hour: 'numeric', minute: '2-digit' })
export const daysAgoText = (n) => (n === 0 ? 'today' : n === 1 ? '1 day ago' : `${n} days ago`)

export function upsertByDate(list, record) {
  return [...list.filter((r) => r.date !== record.date), record].sort((a, b) => a.date.localeCompare(b.date))
}

const clamp5 = (v) => Math.min(5, Math.max(1, Math.round(Number(v) || 1)))

// ---- State ----
export function loadState() {
  migrate()
  return {
    profile: read(KEYS.profile),
    symptoms: arr(KEYS.symptoms),
    checklist: arr(KEYS.checklist),
    weather: read(KEYS.weather),
    insight: read(KEYS.insight),
  }
}

export function persist(state) {
  write(KEYS.profile, state.profile)
  write(KEYS.symptoms, state.symptoms)
  write(KEYS.checklist, state.checklist)
  write(KEYS.weather, state.weather)
  write(KEYS.insight, state.insight)
}

// Prototype data (entries / checklist) is converted once into the spec's collections. Legacy keys are kept.
function migrate() {
  if (read(KEYS.migrated)) return
  const legacy = read(KEYS.legacyEntries, [])
  if (Array.isArray(legacy) && legacy.length && !arr(KEYS.symptoms).length) {
    const rows = legacy.reduce(
      (acc, e) =>
        e && e.date
          ? upsertByDate(acc, {
              date: e.date,
              hands_score: clamp5(e.handScore),
              feet_score: clamp5(e.footScore),
              throat_score: clamp5(e.throatScore),
              interference_score: clamp5(e.interferenceScore),
              triggers: [],
              duration_minutes: 0,
              note_text: typeof e.note === 'string' ? e.note : '',
              escalation_flag: Number(e.interferenceScore) >= 3,
            })
          : acc,
      [],
    )
    write(KEYS.symptoms, rows)
  }
  const legacyChecklist = read(KEYS.legacyChecklist, null)
  if (legacyChecklist && typeof legacyChecklist === 'object' && !arr(KEYS.checklist).length) {
    const rename = { noCold: 'warmDrinks' }
    write(
      KEYS.checklist,
      Object.entries(legacyChecklist)
        .map(([date, items]) => ({
          date,
          completed_items: Object.entries(items || {})
            .filter(([, v]) => v === true)
            .map(([k]) => rename[k] || k),
          priority_items: [],
        }))
        .sort((a, b) => a.date.localeCompare(b.date)),
    )
  }
  write(KEYS.migrated, true)
}

// ---- Export / import ----
export function buildExport(state) {
  return {
    app: 'OxaliSafe',
    schema_version: 2,
    exported_at: new Date().toISOString(),
    disclaimer: 'OxaliSafe is an educational daily companion. It does not provide medical diagnoses or replace your care team.',
    infusion_profile: state.profile,
    symptom_log: state.symptoms,
    daily_checklist: state.checklist,
    weather_risk: state.weather,
    pattern_insight: state.insight,
  }
}

export function parseImport(text) {
  const d = JSON.parse(text)
  if (!d || d.app !== 'OxaliSafe') throw new Error('This file is not an OxaliSafe export.')
  return {
    profile: d.infusion_profile ?? null,
    symptoms: Array.isArray(d.symptom_log) ? d.symptom_log : [],
    checklist: Array.isArray(d.daily_checklist) ? d.daily_checklist : [],
    weather: d.weather_risk ?? null,
    insight: d.pattern_insight ?? null,
  }
}

export function clearAll() {
  ;[KEYS.profile, KEYS.symptoms, KEYS.checklist, KEYS.weather, KEYS.insight, KEYS.ai, KEYS.legacyEntries, KEYS.legacyChecklist].forEach((k) => {
    try {
      window.localStorage.removeItem(k)
    } catch {}
  })
}
