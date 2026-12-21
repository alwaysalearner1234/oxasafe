import { btnGhost } from './ui'

export const LEARN_TERMS = [
  {
    term: 'Cold dysesthesia',
    body: 'A painful tingling, burning or aching sensation triggered by cold, such as cold drinks, cold air or touching cold objects. It is common with oxaliplatin. It is usually temporary and tends to ease between cycles.',
  },
  {
    term: 'Acute cold sensitivity',
    body: 'Cold-triggered nerve symptoms that are most noticeable in the first few days after an infusion, usually peaking around days 1 to 4. They typically improve by about day 7 to 10.',
  },
  {
    term: 'Cumulative peripheral neuropathy',
    body: 'Longer-term nerve changes in the hands and feet that build up over repeated cycles of oxaliplatin. They may not fully resolve between cycles. Report new or worsening numbness, tingling or weakness to your oncologist.',
  },
  {
    term: 'Febrile neutropenia',
    body: 'A fever of 38°C or higher during chemotherapy, when white blood cell counts are low and infection is harder to fight. It is a medical emergency: contact your care team right away or go to the nearest emergency department.',
  },
  {
    term: 'Wind chill',
    body: 'How cold the air feels on exposed skin once wind is factored in. Wind can make it feel much colder than the thermometer reading, so cover your hands, face and throat on windy days.',
  },
]

export default function GlossaryPage({ onBack }) {
  return (
    <section aria-labelledby="learn-title" className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-base font-semibold uppercase tracking-wider text-muted">Learn</p>
          <h2 id="learn-title" className="text-2xl font-extrabold tracking-tight">Key terms</h2>
        </div>
        <button type="button" onClick={onBack} className={btnGhost}>Back</button>
      </div>

      <ul className="space-y-4">
        {LEARN_TERMS.map((t) => (
          <li key={t.term} className="rounded-2xl border border-line bg-surface p-4">
            <h3 className="text-lg font-bold">{t.term}</h3>
            <p className="mt-2 text-base leading-relaxed">{t.body}</p>
            <p className="mt-3 border-t border-line pt-2 text-base text-muted">Source: BC Cancer / CURE Today</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
