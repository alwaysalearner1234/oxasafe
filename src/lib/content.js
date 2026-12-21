// Copy and option lists used across the app.

export const SYMPTOM_ROWS = [
  { key: 'hands_score', label: 'Hands', hint: 'Fingers and hands' },
  { key: 'feet_score', label: 'Feet', hint: 'Toes and soles' },
  { key: 'throat_score', label: 'Throat/Jaw', hint: 'Throat, jaw or chest tightness' },
  { key: 'interference_score', label: 'Daily interference', hint: '1 = none · 5 = unable to do daily tasks' },
]

export const CHECKLIST_ITEMS = [
  { id: 'gloves', label: 'Gloves beside refrigerator/freezer' },
  { id: 'warmCar', label: 'Car pre-warmed before entering' },
  { id: 'scarf', label: 'Scarf/high-neck for outdoor trips' },
  { id: 'warmDrinks', label: 'Warm/room-temp drinks only (no ice)' },
  { id: 'barefoot', label: 'No barefoot on cold floors' },
  { id: 'moisturizer', label: 'Hypoallergenic moisturizer applied' },
  { id: 'acLayers', label: 'House AC set lower + long sleeves on' },
]

// Checklist items to highlight, by today's cold-risk level.
export function priorityFor(level) {
  if (level === 'High') return CHECKLIST_ITEMS.map((i) => i.id)
  if (level === 'Moderate') return ['gloves', 'warmCar', 'scarf', 'warmDrinks', 'barefoot']
  if (level === 'Low') return ['gloves', 'warmDrinks']
  return []
}

export const CALM_STEPS = [
  'Move to a warm space now',
  'Take slow, shallow breaths',
  'Sip room-temperature or warm liquid',
  'Run warm water over cold hands',
]

export const SAFETY_TEXT =
  'Seek immediate medical attention if breathing or swallowing difficulty persists, especially with chest pain.'

export const ESCALATION_TEXT =
  'These symptoms may warrant contacting your care team. Consider reaching out if they continue beyond one week.'

export const FOOTER_TEXT =
  'OxaliSafe is an educational daily companion. It does not provide medical diagnoses or replace your care team. Always consult your oncologist.'

export const GLOSSARY = [
  {
    term: 'Oxaliplatin',
    def: 'A platinum-based chemotherapy medicine given by intravenous (IV) infusion, often as part of treatment for colorectal cancer. Cold sensitivity and nerve-related symptoms are known possible effects that your oncologist can discuss with you.',
  },
  {
    term: 'Cold dysesthesia',
    def: 'An uncomfortable or unpleasant sensation, such as tingling, burning or pain, that happens when skin or the throat/jaw area is touched by or exposed to cold air, drinks or objects.',
  },
  {
    term: 'Acute cold sensitivity',
    def: 'A short-term reaction to cold that often appears soon after an infusion and can come and go from day to day.',
  },
  {
    term: 'Cumulative peripheral neuropathy',
    def: 'Nerve-related changes in the hands and feet that can build up over several treatment cycles. Your care team monitors this. OxaliSafe logs are for discussion with them, not for assessment.',
  },
]
