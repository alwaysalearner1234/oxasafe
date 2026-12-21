// Pure helpers for the escalation banner and the printable doctor summary.
// Thresholds are educational rules taken from the spec; they do not diagnose.
import { addDays, daysSince, dayKey, lastNDays } from './store'
import { questionsFor } from '../agents/rules'

const PERSISTENT_SCORE = 4 // "scored 4-5"
const PERSISTENT_DAYS = 7 // consecutive days
const INTERFERENCE_DAYS = 3 // days in last week
const WEEK_MINUTES = 10080

const byDate = (symptoms) => Object.fromEntries(symptoms.map((s) => [s.date, s]))
const peakHandFootThroat = (s) => Math.max(s.hands_score, s.feet_score, s.throat_score)

// Counts the run of consecutive days, ending today (or yesterday if today is not logged yet),
// where any of hands / feet / throat scored 4 or 5. The run must be current, so old streaks do not trigger.
export function persistentStreak(symptoms, now = new Date()) {
  const map = byDate(symptoms)
  let day = dayKey(now)
  if (!map[day]) day = addDays(day, -1)
  let run = 0
  while (map[day] && peakHandFootThroat(map[day]) >= PERSISTENT_SCORE) {
    run++
    day = addDays(day, -1)
  }
  return run
}

// Interference 4-5 on how many of the last 7 days (today included).
export function interferenceDaysLastWeek(symptoms, now = new Date()) {
  const week = new Set(lastNDays(7, now))
  return symptoms.filter((s) => week.has(s.date) && s.interference_score >= PERSISTENT_SCORE).length
}

export function escalationStatus(symptoms, now = new Date()) {
  const streak = persistentStreak(symptoms, now)
  const interferenceDays = interferenceDaysLastWeek(symptoms, now)
  return {
    streak,
    interferenceDays,
    show: streak >= PERSISTENT_DAYS || interferenceDays >= INTERFERENCE_DAYS,
  }
}

// ---- Doctor summary ----
export function doctorSummaryData({ profile, symptoms }, patientName, now = new Date()) {
  const days = lastNDays(14, now)
  const map = byDate(symptoms)
  const rows = days.map((d) => {
    const s = map[d]
    return {
      date: d,
      hands: s?.hands_score ?? null,
      feet: s?.feet_score ?? null,
      throat: s?.throat_score ?? null,
      interference: s?.interference_score ?? null,
    }
  })
  const window = symptoms.filter((s) => days.includes(s.date))

  // Triggers: count every trigger noted in the 14-day window, then take the top 3.
  const counts = {}
  window.forEach((s) => (s.triggers || []).forEach((t) => (counts[t] = (counts[t] || 0) + 1)))
  const triggers = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([label, n]) => ({ label, n }))

  const over7Days = window.some((s) => (s.duration_minutes || 0) >= WEEK_MINUTES)
  const interferes = window.some((s) => s.interference_score >= 3)

  // Questions: built from the worst scores in the window, using the same template logic as the agents.
  const worst = { hands_score: 1, feet_score: 1, throat_score: 1, interference_score: 1 }
  window.forEach((s) => Object.keys(worst).forEach((k) => (worst[k] = Math.max(worst[k], s[k] || 1))))
  const questions = questionsFor(worst, triggers.map((t) => t.label))

  return {
    patientName: patientName || '',
    infusionDate: profile?.latest_infusion_date || null,
    infusionDays: profile?.latest_infusion_date ? daysSince(profile.latest_infusion_date, now) : null,
    rows,
    loggedDays: window.length,
    triggers,
    over7Days,
    interferes,
    questions,
    generated: dayKey(now),
  }
}

export const ESCALATION_DISMISS_MS = 24 * 60 * 60 * 1000
