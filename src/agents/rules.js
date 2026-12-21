// Deterministic rules behind the three agents. Used when no AI endpoint is connected,
// and as the safety net whenever AI output fails validation. Fixed thresholds live here.
import { daysBetween, fmtShort } from '../lib/store'

const SCORE_PATTERNS = {
  hands_score: /hand|finger|fingertip|palm|thumb/i,
  feet_score: /feet|foot|toe|sole|heel/i,
  throat_score: /throat|jaw|swallow|breath|chest|tightness/i,
  interference_score: /interfer|unable|couldn'?t|can'?t (button|write|type|hold|grip|open|walk|work|sleep|cook)|hard to|difficult to|struggl/i,
}

const TRIGGERS = [
  [/\bice\b|iced|cold (drink|water|food)|fridge|freezer|frozen|ice cream|smoothie/i, 'cold food or drink'],
  [/outside|outdoor|\bwind\b|snow|parking lot|garage|errand/i, 'outdoor air or wind'],
  [/air ?con|a\/c|\bac\b|draft|draught|cold room|\bfan\b/i, 'air conditioning or drafts'],
  [/metal|door ?handle|\bhandles?\b|shopping cart|railing|touch(ed|ing)? (something )?cold/i, 'touching cold objects'],
  [/barefoot|cold floor|tile floor|bare feet/i, 'cold floors'],
  [/shower|dishes|washing (my )?hands|wash(ed)? (my )?hands/i, 'water contact'],
]

// Return the sentence containing index idx (so severity words do not leak across clauses).
function sentenceAround(text, idx) {
  let start = 0
  let end = text.length
  for (const ch of ['.', ';', '!', '?', '\n']) {
    start = Math.max(start, text.lastIndexOf(ch, idx) + 1)
    const e = text.indexOf(ch, idx)
    if (e !== -1 && e < end) end = e
  }
  return text.slice(start, end)
}

function severityAt(text, idx) {
  const before = text.slice(Math.max(0, idx - 25), idx)
  if (/\b(no|none|without|fine|better|gone|not)\b/.test(before)) return 1
  const sentence = sentenceAround(text, idx)
  if (/\b(severe|severely|unbearable|extreme|worst|excruciating|intense)\b/.test(sentence)) return 5
  if (/\b(bad|strong|painful|a lot|significant|really)\b/.test(sentence)) return 4
  if (/\b(moderate|moderately|noticeable|some|quite)\b/.test(sentence)) return 3
  if (/\b(mild|mildly|slight|slightly|little|a bit|faint|minor|barely)\b/.test(sentence)) return 2
  return 3
}

export function parseNote(raw = '') {
  const text = String(raw).toLowerCase()
  const scores = {}
  for (const [key, re] of Object.entries(SCORE_PATTERNS)) {
    const m = re.exec(text)
    scores[key] = m ? severityAt(text, m.index) : 1
  }
  const triggers = TRIGGERS.filter(([re]) => re.test(text)).map(([, label]) => label)
  let minutes = 0
  for (const m of text.matchAll(/(\d+(?:\.\d+)?)\s*(hours?|hrs?|minutes?|mins?|days?)\b/g)) {
    const n = parseFloat(m[1])
    const unit = m[2]
    const mult = unit.startsWith('h') ? 60 : unit.startsWith('m') ? 1 : 1440
    minutes = Math.max(minutes, Math.round(n * mult))
  }
  if (/all day/.test(text)) minutes = Math.max(minutes, 1440)
  if (/all (morning|afternoon|evening)/.test(text)) minutes = Math.max(minutes, 240)
  return { ...scores, triggers, duration_minutes: minutes }
}

const TEMPLATES = {
  hands_score: (trig) =>
    trig
      ? `My finger and hand symptoms seemed stronger after ${trig}. What should I track to share at my next visit?`
      : 'My finger and hand symptoms have been noticeable lately. What should I track to share at my next visit?',
  feet_score: () => 'My foot and toe symptoms have been noticeable. Which changes should I report to you between visits?',
  throat_score: () => "I've had throat or jaw tightness in cold conditions. Which symptoms should prompt me to call the clinic right away?",
  interference_score: () => 'Some everyday tasks have been harder to manage. What adjustments or support would you suggest we discuss?',
}

const GENERIC_QUESTIONS = [
  'Which cold-safety measures matter most for me during this treatment cycle?',
  'Which symptoms should prompt a call to the clinic before my next scheduled visit?',
  'Would you like me to keep a daily log, and which details are most useful to bring?',
]

export function questionsFor(s, triggers = []) {
  const trig = triggers[0] || null
  const ranked = ['hands_score', 'feet_score', 'throat_score', 'interference_score'].sort((a, b) => s[b] - s[a])
  const qs = []
  for (const k of ranked) {
    if (s[k] >= 3 && qs.length < 3) qs.push(TEMPLATES[k](trig))
  }
  for (const g of GENERIC_QUESTIONS) {
    if (qs.length >= 3) break
    if (!qs.includes(g)) qs.push(g)
  }
  return qs.slice(0, 3)
}

// ---- SymptomLoggerAgent ----
export function symptomLoggerRules({ note_text = '' }) {
  const p = parseNote(note_text)
  return {
    hands_score: p.hands_score,
    feet_score: p.feet_score,
    throat_score: p.throat_score,
    interference_score: p.interference_score,
    triggers: p.triggers,
    duration_minutes: p.duration_minutes,
    escalation_flag: p.duration_minutes >= 10080 || p.interference_score >= 3,
    questions: questionsFor(p, p.triggers),
  }
}

// ---- ColdRiskAdvisor ----
export function coldRiskLevel(feelsLikeC, daysSinceInfusion) {
  let level = feelsLikeC <= -6 ? 2 : feelsLikeC <= -2 ? 1 : 0
  if (daysSinceInfusion != null && daysSinceInfusion >= 0 && daysSinceInfusion < 3) level = Math.min(2, level + 1)
  return ['Low', 'Moderate', 'High'][level]
}

const TIPS = {
  Low: [
    'Keep a pair of gloves beside the fridge and freezer so you can reach cold items without touching them bare-handed.',
    'Choose room-temperature or warm drinks and skip ice in beverages.',
    'Check the forecast before going out, and keep a scarf in your bag in case the air feels colder than expected.',
  ],
  Moderate: [
    'Pre-warm your car for a few minutes before getting in, rather than sitting in a cold vehicle.',
    'For outdoor trips, cover your mouth and nose with a scarf or high collar to warm the air you breathe in.',
    'Put on gloves before touching cold metal, such as door handles, shopping carts or railings.',
  ],
  High: [
    'Limit time outdoors where you can, and ask someone to fetch cold items from the freezer or car for you.',
    'Wear warm socks or indoor footwear, and avoid walking barefoot on cold floors.',
    'Keep the house comfortably warm, set air conditioning lower, and wear long sleeves indoors.',
  ],
}
const EARLY_TIP =
  'You are within 3 days of your infusion. The first few days can feel more sensitive for some people, so extra precautions may be sensible. Ask your oncologist what to expect.'

export function coldRiskRules({ feels_like_c, days_since_infusion }) {
  const level = coldRiskLevel(feels_like_c, days_since_infusion)
  const base = TIPS[level]
  const early = days_since_infusion != null && days_since_infusion >= 0 && days_since_infusion < 3
  return { cold_risk_level: level, tips: early ? [base[0], base[1], EARLY_TIP] : base }
}

// ---- PatternAdvisor ----
const avg = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0)
const f1 = (n) => (Math.round(n * 10) / 10).toFixed(1)

const POST_BINS = [
  { label: 'days 0–1', test: (p) => p >= 0 && p <= 1 },
  { label: 'days 2–4', test: (p) => p >= 2 && p <= 4 },
  { label: 'days 5–7', test: (p) => p >= 5 && p <= 7 },
  { label: 'day 8 onward', test: (p) => p >= 8 },
]

export function patternRules({ symptom_logs = [], latest_infusion_date = null }) {
  const logs = [...symptom_logs].sort((a, b) => a.date.localeCompare(b.date))
  if (!logs.length) {
    return {
      summary:
        'There are no symptom logs in the last 14 days yet, so no pattern can be shown. Logging a few days of scores will make this section useful. Patterns are educational and are not a diagnosis.',
      peak_days: [],
      common_triggers: [],
      care_tips: [
        'Log your scores once a day, including low-score days, so changes are easier to see.',
        'Bring your log to your next visit so your oncologist can review it with you.',
      ],
    }
  }

  const total = (l) => l.hands_score + l.feet_score + l.throat_score + l.interference_score
  const postDay = (date) => (latest_infusion_date ? daysBetween(latest_infusion_date, date) : null)

  const avgH = f1(avg(logs.map((l) => l.hands_score)))
  const avgF = f1(avg(logs.map((l) => l.feet_score)))
  const avgT = f1(avg(logs.map((l) => l.throat_score)))
  const avgI = f1(avg(logs.map((l) => l.interference_score)))

  // Timing pattern: average of hand/foot scores per post-infusion window (needs 2+ logs per window).
  let pattern = null
  if (latest_infusion_date) {
    const scored = logs.map((l) => ({ p: postDay(l.date), s: (l.hands_score + l.feet_score) / 2 })).filter((x) => x.p >= 0)
    const stats = POST_BINS.map((b) => ({ label: b.label, n: scored.filter((x) => b.test(x.p)).length, avg: avg(scored.filter((x) => b.test(x.p)).map((x) => x.s)) })).filter((b) => b.n >= 2)
    if (stats.length >= 2) {
      const hi = stats.reduce((a, b) => (b.avg > a.avg ? b : a))
      const lo = stats.reduce((a, b) => (b.avg < a.avg ? b : a))
      if (hi.avg - lo.avg >= 1) pattern = hi
    }
  }

  const s1 = `Across ${logs.length} logged day${logs.length === 1 ? '' : 's'}, the average hands score was ${avgH}/5 and feet ${avgF}/5, with throat/jaw at ${avgT}/5 and daily interference at ${avgI}/5.`
  const s2 = pattern
    ? `Hand and foot scores were highest on ${pattern.label} after infusion (average ${f1(pattern.avg)}/5), which is worth discussing with your care team rather than treating as a conclusion.`
    : 'No clear timing pattern relative to infusion has emerged in these logs yet.'

  const counts = {}
  logs.forEach((l) => (l.triggers || []).forEach((t) => (counts[t] = (counts[t] || 0) + 1)))
  const common = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 3)
  const s3 = common.length ? `The most often noted trigger was ${common[0][0]}.` : 'No specific triggers were noted in these logs.'

  const peaks = [...logs]
    .sort((a, b) => total(b) - total(a) || a.date.localeCompare(b.date))
    .slice(0, 2)
    .sort((a, b) => a.date.localeCompare(b.date))
  const peak_days = peaks.map((l) => {
    const p = postDay(l.date)
    const when = p != null && p >= 0 ? `${fmtShort(l.date)}, day ${p} after infusion` : fmtShort(l.date)
    return `${when}: hands ${l.hands_score}, feet ${l.feet_score}, throat/jaw ${l.throat_score}, interference ${l.interference_score}`
  })

  return {
    summary: `${s1} ${s2} ${s3}`,
    peak_days,
    common_triggers: common.map(([t, n]) => `${t} (noted on ${n} of ${logs.length} days)`),
    care_tips: [
      common.length
        ? 'When symptoms rise, jot down what you touched, ate or went outside to, so you can share the details with your care team.'
        : 'Keep logging daily, including low-score days, so changes are easier to spot.',
      'Bring this summary to your oncologist and ask what the pattern means for your care.',
    ],
  }
}
