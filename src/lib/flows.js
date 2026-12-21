// Actionflows. Each flow is async: it awaits the agent, then writes to storage. Nothing blocks the UI.
import { runAgent } from '../agents'
import { geocodeCity, fetchWeather } from './weather'
import { daysSince, upsertByDate, dayKey, lastNDays } from './store'
import { priorityFor } from './content'

export async function saveProfile(form) {
  let geo = null
  try {
    geo = await geocodeCity(form.city)
  } catch {
    geo = null
  }
  return {
    latest_infusion_date: form.latest_infusion_date,
    city: geo?.name || form.city.trim(),
    lat: geo?.lat ?? null,
    lon: geo?.lon ?? null,
    patient_name: form.patient_name?.trim() || '',
    notes: form.notes?.trim() || '',
  }
}

// Flow: fetch live weather, run ColdRiskAdvisor, return the risk record.
export async function refreshColdRisk(profile, now = new Date()) {
  const wx = await fetchWeather(profile?.lat, profile?.lon)
  const days = profile?.latest_infusion_date ? daysSince(profile.latest_infusion_date, now) : null
  const { source, output, notice } = await runAgent('ColdRiskAdvisor', {
    current_temp_c: wx.temperature_2m,
    feels_like_c: wx.apparent_temperature,
    days_since_infusion: days ?? 0,
    city: profile?.city || 'Unknown',
  })
  return {
    date: dayKey(now),
    city: profile?.city || null,
    current_temp_c: wx.temperature_2m,
    feels_like_c: wx.apparent_temperature,
    wind_speed_kmh: wx.wind_speed_10m,
    days_since_infusion: days,
    weather_source: wx.source,
    weather_note: wx.source === 'fallback' ? `Live weather unavailable (${wx.reason}). Showing a preset winter scenario.` : null,
    cold_risk_level: output.cold_risk_level,
    tips: output.tips,
    agent_source: source,
    notice,
  }
}

// Flow: note -> SymptomLoggerAgent -> review card. The user confirms (and can edit) before saving.
export async function analyseSymptomNote(note_text) {
  const { source, output, notice } = await runAgent('SymptomLoggerAgent', { note_text })
  return { ...output, agent_source: source, notice }
}

export function commitSymptomLog(symptoms, record) {
  return upsertByDate(symptoms, record)
}

export async function refreshPattern(symptoms, profile) {
  const window = new Set(lastNDays(14))
  const logs = symptoms.filter((s) => window.has(s.date))
  const { source, output, notice } = await runAgent('PatternAdvisor', {
    symptom_logs: logs,
    latest_infusion_date: profile?.latest_infusion_date ?? null,
  })
  return { ...output, log_count: logs.length, generated: dayKey(), agent_source: source, notice }
}

export const checklistPriorities = (level) => priorityFor(level)
