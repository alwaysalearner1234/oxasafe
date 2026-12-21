// Agent runner. Every agent call is asynchronous and returns a Promise.
// Flow: optional AI endpoint (user-configured) -> strict JSON validation + guardrail check -> rules fallback.
// The app is fully usable with no AI endpoint: the rules engine is the default path.
import { GUARDRAILS, BLOCKED } from './guardrails'
import { symptomLoggerRules, coldRiskRules, patternRules } from './rules'
import { KEYS, read } from '../lib/store'

const TIMEOUT_MS = 8000

const SPECS = {
  SymptomLoggerAgent: {
    task:
      'Read the patient note and return JSON with: hands_score, feet_score, throat_score, interference_score (integers 1-5), triggers (string[] of cold-related triggers mentioned), duration_minutes (number), escalation_flag (bool: true if symptoms last 7 days or more OR interference_score >= 3), questions (exactly 3 strings: tailored, non-prescriptive questions the patient can bring to the oncologist).',
    validate: validateSymptom,
    rules: symptomLoggerRules,
  },
  ColdRiskAdvisor: {
    task:
      'Return JSON with: cold_risk_level ("Low" | "Moderate" | "High") and tips (exactly 3 practical, non-prescriptive strings grounded in cold-safety guidance such as pre-warming the car, covering mouth and nose with a scarf, and gloves for cold items).',
    validate: validateCold,
    rules: coldRiskRules,
  },
  PatternAdvisor: {
    task:
      'Summarise the patient\'s 14-day symptom logs. Return JSON with: summary (string, educational, no diagnosis), peak_days (string[] up to 2), common_triggers (string[] up to 3), care_tips (exactly 2 strings).',
    validate: validatePattern,
    rules: patternRules,
  },
}

const isScore = (v) => Number.isInteger(v) && v >= 1 && v <= 5
const isStr = (v) => typeof v === 'string' && v.trim().length > 0
const safeStrings = (arr) => arr.every((s) => isStr(s) && !BLOCKED.test(s))

function validateSymptom(o) {
  return (
    o &&
    isScore(o.hands_score) &&
    isScore(o.feet_score) &&
    isScore(o.throat_score) &&
    isScore(o.interference_score) &&
    Array.isArray(o.triggers) &&
    o.triggers.every(isStr) &&
    typeof o.duration_minutes === 'number' &&
    o.duration_minutes >= 0 &&
    typeof o.escalation_flag === 'boolean' &&
    Array.isArray(o.questions) &&
    o.questions.length === 3 &&
    safeStrings(o.questions)
  )
}

const LEVELS = ['Low', 'Moderate', 'High']
function validateCold(o) {
  return o && LEVELS.includes(o.cold_risk_level) && Array.isArray(o.tips) && o.tips.length === 3 && safeStrings(o.tips)
}

function validatePattern(o) {
  return (
    o &&
    isStr(o.summary) &&
    !BLOCKED.test(o.summary) &&
    Array.isArray(o.peak_days) &&
    o.peak_days.length <= 2 &&
    safeStrings(o.peak_days) &&
    Array.isArray(o.common_triggers) &&
    o.common_triggers.length <= 3 &&
    safeStrings(o.common_triggers) &&
    Array.isArray(o.care_tips) &&
    o.care_tips.length === 2 &&
    safeStrings(o.care_tips)
  )
}

function aiSettings() {
  const s = read(KEYS.ai, null)
  return s && typeof s.endpoint === 'string' && /^https?:\/\//.test(s.endpoint) ? s : null
}

async function callEndpoint(endpoint, name, input) {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS)
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ agent: name, system: GUARDRAILS, task: SPECS[name].task, input, response_format: 'json_object' }),
      signal: ctrl.signal,
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const body = await res.json()
    const raw = typeof body === 'string' ? body : body.output ?? body
    return typeof raw === 'string' ? JSON.parse(raw) : raw
  } finally {
    clearTimeout(timer)
  }
}

// Public entry point. Always resolves; never throws. Returns { source, output, notice }.
export async function runAgent(name, input) {
  const spec = SPECS[name]
  if (!spec) throw new Error(`Unknown agent ${name}`)
  const settings = aiSettings()
  if (settings) {
    try {
      const out = await callEndpoint(settings.endpoint, name, input)
      if (spec.validate(out)) return { source: 'ai', output: out, notice: null }
      return { source: 'rules', output: spec.rules(input), notice: 'AI output failed validation, so the built-in rules were used.' }
    } catch (err) {
      const reason = err.name === 'AbortError' ? 'timed out' : 'was unavailable'
      return { source: 'rules', output: spec.rules(input), notice: `The AI service ${reason}, so the built-in rules were used.` }
    }
  }
  return { source: 'rules', output: spec.rules(input), notice: null }
}

export const AGENT_NAMES = Object.keys(SPECS)
