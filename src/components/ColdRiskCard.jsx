import { Card, AgentBadge, LEVEL_STYLE, btnGhost, Notice } from './ui'

export default function ColdRiskCard({ risk, busy, onRefresh }) {
  if (busy && !risk) {
    return (
      <Card eyebrow="Today" title="Checking cold risk…">
        <p className="text-base text-muted">Fetching local conditions. This takes up to 5 seconds.</p>
      </Card>
    )
  }
  if (!risk) return null

  const feels = Math.round(risk.feels_like_c)
  const temp = Math.round(risk.current_temp_c)

  return (
    <Card
      eyebrow={`Today · ${risk.city || ''}`}
      title="Cold risk"
      action={
        <button type="button" onClick={onRefresh} disabled={busy} className={btnGhost}>
          {busy ? 'Checking…' : 'Refresh'}
        </button>
      }
    >
      <div className="flex flex-wrap items-center gap-3">
        <span className={`rounded-full px-4 py-1.5 text-lg font-extrabold ${LEVEL_STYLE[risk.cold_risk_level]}`}>{risk.cold_risk_level}</span>
        <span className="text-base text-muted">
          Feels like {feels}°C (air {temp}°C)
          {risk.days_since_infusion != null && risk.days_since_infusion >= 0 ? ` · day ${risk.days_since_infusion} after infusion` : ''}
        </span>
      </div>
      <ul className="mt-4 space-y-3">
        {risk.tips.map((t, i) => (
          <li key={i} className="flex gap-3 text-base leading-relaxed">
            <span aria-hidden="true" className="mt-2 h-2 w-2 shrink-0 rounded-full bg-orange" />
            <span>{t}</span>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <AgentBadge source={risk.agent_source} />
        {risk.weather_source === 'fallback' && <span className="text-sm text-muted">Preset scenario shown</span>}
      </div>
      <Notice>{risk.weather_note}</Notice>
      <Notice>{risk.notice}</Notice>
    </Card>
  )
}
