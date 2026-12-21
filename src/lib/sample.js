// Sample 14-day journey for demos and walkthroughs. Labelled as sample data in the UI.
import { addDays, dayKey } from './store'

// Day 1 is 13 days ago, day 14 is today. The infusion was 14 days ago (day 0).
const JOURNEY = [
  // Days 1-4: high (scores 4-5), fridge and outdoor triggers
  { hands: 5, feet: 4, throat: 4, interference: 4, triggers: ['fridge', 'cold drinks'], minutes: 90, note: 'Hands burned when I reached into the fridge for milk. Cold tap water was unbearable.' },
  { hands: 5, feet: 5, throat: 4, interference: 5, triggers: ['outdoor air', 'fridge'], minutes: 180, note: 'Walked outside to get the mail and my feet and fingers stung for an hour. Could not hold a mug.' },
  { hands: 4, feet: 4, throat: 3, interference: 4, triggers: ['outdoor air', 'cold drinks'], minutes: 120, note: 'Throat tight after walking to car.' },
  { hands: 4, feet: 5, throat: 4, interference: 4, triggers: ['fridge', 'outdoor air'], minutes: 150, note: 'Fridge door opened and the cold air hit my hands. Cold wind outside made the tingling worse.' },
  // Days 5-8: medium (scores 2-3)
  { hands: 3, feet: 3, throat: 2, interference: 2, triggers: ['cold drinks'], minutes: 60, note: 'Avoided cold drinks, used room temperature water. Mild tingling in fingertips.' },
  { hands: 3, feet: 2, throat: 2, interference: 2, triggers: ['outdoor air'], minutes: 45, note: 'Wore gloves outside. Feet still tingled a little at night.' },
  { hands: 2, feet: 3, throat: 2, interference: 3, triggers: ['fridge'], minutes: 60, note: 'Buttoning shirt was fiddly in the morning. Fridge handle still caught me off guard.' },
  { hands: 2, feet: 2, throat: 2, interference: 2, triggers: [], minutes: 30, note: 'Quieter day. Some tingling after a cold shower.' },
  // Days 9-14: low (scores 1-2), improving
  { hands: 2, feet: 2, throat: 1, interference: 1, triggers: ['cold drinks'], minutes: 20, note: 'Cold drink caused a brief sting, then faded quickly.' },
  { hands: 2, feet: 2, throat: 1, interference: 1, triggers: [], minutes: 15, note: 'Good day. Typing and cooking felt normal.' },
  { hands: 2, feet: 1, throat: 1, interference: 1, triggers: ['outdoor air'], minutes: 10, note: 'Short walk in the cold, slight tingle in toes only.' },
  { hands: 1, feet: 2, throat: 1, interference: 1, triggers: [], minutes: 10, note: 'Almost no symptoms today.' },
  { hands: 1, feet: 1, throat: 1, interference: 1, triggers: [], minutes: 5, note: 'Symptoms settling. Only mild awareness of cold.' },
  { hands: 1, feet: 2, throat: 1, interference: 1, triggers: [], minutes: 5, note: 'Improving steadily. No interference with daily tasks.' },
]

export function buildSampleJourney(now = new Date(), existingProfile = null) {
  const today = dayKey(now)
  const symptoms = JOURNEY.map((d, i) => {
    const date = addDays(today, i - 13)
    return {
      date,
      hands_score: d.hands,
      feet_score: d.feet,
      throat_score: d.throat,
      interference_score: d.interference,
      triggers: d.triggers,
      duration_minutes: d.minutes,
      note_text: d.note,
      escalation_flag: d.interference >= 3,
    }
  })
  const profile = {
    latest_infusion_date: addDays(today, -14),
    city: existingProfile?.city || 'Vancouver, Canada',
    lat: existingProfile?.lat ?? 49.2827,
    lon: existingProfile?.lon ?? -123.1207,
    patient_name: existingProfile?.patient_name || 'Sample patient',
    notes: existingProfile?.notes || '',
  }
  return { profile, symptoms }
}
